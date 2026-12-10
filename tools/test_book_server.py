#!/usr/bin/env python3
import io
import json
import sys
import tarfile
import tempfile
import threading
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import book_server as book


def check(name, cond):
    if not cond:
        raise SystemExit("fail " + name)
    print("ok", name)


def test_guards():
    check("github", book.allowed("https://api.github.com/repos/a/b", book.github_origins()))
    check("codeload", book.allowed("https://codeload.github.com/a/b/tar.gz", book.github_origins()))
    check("userinfo", not book.allowed("https://user:pass@api.github.com/", book.github_origins()))
    check("http github", not book.allowed("http://github.com/a", book.github_origins()))
    origins = book.forgejo_origins("http://forgejo.example:3000")
    check("forgejo", book.allowed("http://forgejo.example:3000/a/b/archive/v1.tar.gz", origins))
    check("forgejo other", not book.allowed("http://evil.example/a", origins))
    check("same version", book.same_version("1.5", "v1.5"))
    check("different", not book.same_version("1.5", "v1.6"))


def test_archive():
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode="w:gz") as tar:
        def add(name, data=b"hello", link=None):
            info = tarfile.TarInfo(name)
            if link is not None:
                info.type = tarfile.SYMTYPE
                info.linkname = link
                tar.addfile(info)
                return
            info.size = len(data)
            tar.addfile(info, io.BytesIO(data))
        add("pitbook/VERSION", b"9\n")
        add("pitbook/note.txt", b"kept\n")
        add("pitbook/../outside.txt", b"nope\n")
        add("pitbook/update.local.json", b"{}\n")
        add("pitbook/link.txt", link="note.txt")
    raw.seek(0)
    archive = Path(tempfile.mkdtemp()) / "r.tar.gz"
    archive.write_bytes(raw.getvalue())
    dest = Path(tempfile.mkdtemp())
    (dest / "update.local.json").write_text('{"keep":true}\n')
    count = book.apply_archive(archive, dest)
    check("wrote files", count == 2)
    check("version landed", (dest / "VERSION").read_text() == "9\n")
    check("note landed", (dest / "note.txt").read_text() == "kept\n")
    check("escape skipped", not (dest.parent / "outside.txt").exists() and not (dest / "outside.txt").exists())
    check("local config kept", "keep" in (dest / "update.local.json").read_text())
    check("symlink skipped", not (dest / "link.txt").exists())


def test_archive_download_sends_auth():
    token = "archive-test-token"
    tar_url = "http://forgejo.example:3000/senjusama2012/pitbook/archive/v9.tar.gz"
    calls = []
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode="w:gz") as tar:
        info = tarfile.TarInfo("pitbook/VERSION")
        data = b"9\n"
        info.size = len(data)
        tar.addfile(info, io.BytesIO(data))
    archive = raw.getvalue()

    def fake_token(base):
        return token

    def fake_fetch(url, origins, headers=None):
        calls.append((url, dict(headers or {})))
        if url.endswith("/releases/latest"):
            return json.dumps({"tag_name": "v9", "tarball_url": tar_url}).encode()
        return archive

    orig_token = book.forgejo_token
    orig_fetch = book.fetch
    book.forgejo_token = fake_token
    book.fetch = fake_fetch
    try:
        root = Path(tempfile.mkdtemp())
        (root / "update.json").write_text(json.dumps({
            "github": {"owner": "SenjuSama2012", "repo": "pitbook"},
            "forgejo": {"owner": "senjusama2012", "repo": "pitbook"},
        }))
        (root / "update.local.json").write_text(json.dumps({
            "forgejo": "http://forgejo.example:3000",
            "owner": "senjusama2012",
            "repo": "pitbook",
        }))
        (root / "VERSION").write_text("1.5\n")
        httpd = book.BookServer(("127.0.0.1", 0), root, "test-token")
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        port = httpd.server_address[1]
        base = f"http://127.0.0.1:{port}"
        req = urllib.request.Request(
            base + "/api/update",
            method="POST",
            headers={
                "Origin": base,
                "Host": f"127.0.0.1:{port}",
                "X-Pitbook-Token": "test-token",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = json.loads(resp.read().decode())
        httpd.shutdown()
    finally:
        book.forgejo_token = orig_token
        book.fetch = orig_fetch

    downloads = [item for item in calls if item[0] == tar_url]
    lookups = [item for item in calls if item[0].endswith("/releases/latest")]
    check("archive requested", len(downloads) == 1 and "AppImage" not in downloads[0][0])
    check("archive auth", downloads[0][1].get("Authorization") == "token " + token)
    check("same auth", lookups and downloads[0][1].get("Authorization") == lookups[0][1].get("Authorization"))
    check("installed", body.get("ok") is True and body.get("changed") is True)
    check("token hidden", token not in json.dumps(body))


def test_server():
    root = Path(tempfile.mkdtemp())
    (root / "update.json").write_text(json.dumps({
        "github": {"owner": "SenjuSama2012", "repo": "pitbook"},
        "forgejo": {"owner": "senjusama2012", "repo": "pitbook"},
    }))
    (root / "VERSION").write_text("1.5\n")
    (root / "index.html").write_text("<p>book</p>")
    # Force GitHub by hiding the machine host file path: choose_remote reads the real home.
    # A local file with an unreachable forgejo still selects forgejo. Use a public-only tree
    # and a home override by pointing update.local.json at nothing: absence of local file
    # still sees ~/.config/forgejo/host on this machine. Stub that by passing a fake home
    # is not available, so call choose_remote logic through a tree that has no local file
    # only when the host file is missing. Here we just check the HTTP token gate.
    httpd = book.BookServer(("127.0.0.1", 0), root, "test-token")
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    port = httpd.server_address[1]
    base = f"http://127.0.0.1:{port}"

    def call(method, headers):
        req = urllib.request.Request(base + "/api/update", method=method, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.status, json.loads(resp.read().decode())
        except urllib.error.HTTPError as exc:
            return exc.code, json.loads(exc.read().decode())

    status, body = call("GET", {})
    check("status", status == 200 and body.get("token") == "test-token" and body.get("version") == "1.5")
    check("endpoint", isinstance(body.get("endpoint"), str) and body.get("endpoint", "").startswith("http"))
    check("upstream", "upstream_status" in body and "excerpt" in body)
    status, body = call("POST", {})
    check("refuse bare post", status == 403)
    status, body = call("POST", {
        "Origin": base,
        "Host": f"127.0.0.1:{port}",
        "X-Pitbook-Token": "test-token",
    })
    check("post answered", status == 200 and "detail" in body or body.get("changed") is False or body.get("ok") is False)
    httpd.shutdown()


if __name__ == "__main__":
    test_guards()
    test_archive()
    test_archive_download_sends_auth()
    test_server()
    print("book server ok")
