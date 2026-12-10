#!/usr/bin/env python3
"""Serve Pit X Book on localhost and apply a release when Settings asks."""

from __future__ import annotations

import argparse
import hmac
import json
import os
import secrets
import tarfile
import tempfile
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import urlparse

MAX_BYTES = 80 * 1024 * 1024
SLUG = r"^[A-Za-z0-9][A-Za-z0-9._-]*$"
GITHUB_HOSTS = {
    "api.github.com",
    "github.com",
    "codeload.github.com",
    "objects.githubusercontent.com",
}


def slug(value: str) -> str:
    import re

    if not re.fullmatch(SLUG, value or ""):
        raise ValueError("bad repository name")
    return value


def origin_of(url: str) -> tuple[str, str, int]:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or parsed.username or parsed.password:
        raise ValueError("bad url")
    host = (parsed.hostname or "").rstrip(".").lower()
    if not host or ".." in host:
        raise ValueError("bad host")
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    return parsed.scheme, host, port


def allowed(url: str, origins: set[tuple[str, str, int]]) -> bool:
    try:
        scheme, host, port = origin_of(url)
    except ValueError:
        return False
    return (scheme, host, port) in origins


def github_origins() -> set[tuple[str, str, int]]:
    return {("https", host, 443) for host in GITHUB_HOSTS}


def forgejo_origins(base: str) -> set[tuple[str, str, int]]:
    return {origin_of(base)}


class GuardRedirect(urllib.request.HTTPRedirectHandler):
    def __init__(self, origins: set[tuple[str, str, int]]):
        super().__init__()
        self.origins = origins

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl, self.origins):
            raise urllib.error.URLError("redirect refused")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def forgejo_token(base: str) -> str:
    import subprocess
    parsed = urlparse(base)
    prompt = f"protocol={parsed.scheme}\nhost={parsed.netloc}\n\n"
    result = subprocess.run(["git", "credential", "fill"], input=prompt, text=True, capture_output=True, check=False)
    for line in result.stdout.splitlines():
        if line.startswith("password="):
            return line.split("=", 1)[1]
    return ""


def fetch(url: str, origins: set[tuple[str, str, int]], headers: dict | None = None) -> bytes:
    if not allowed(url, origins):
        raise ValueError("url refused")
    opener = urllib.request.build_opener(GuardRedirect(origins))
    request_headers = {"User-Agent": "pitbook-update", "Accept": "application/json"}
    if headers:
        request_headers.update(headers)
    request = urllib.request.Request(url, headers=request_headers)
    with opener.open(request, timeout=20) as response:
        chunks = []
        total = 0
        while True:
            block = response.read(64 * 1024)
            if not block:
                break
            total += len(block)
            if total > MAX_BYTES:
                raise ValueError("release is too large")
            chunks.append(block)
        return b"".join(chunks)


def read_public(root: Path) -> dict:
    return json.loads((root / "update.json").read_text())


def choose_remote(root: Path) -> tuple[str, dict, set[tuple[str, str, int]]]:
    public = read_public(root)
    local_path = root / "update.local.json"
    if local_path.is_file():
        local = json.loads(local_path.read_text())
        base = str(local.get("forgejo") or "").rstrip("/")
        if base:
            owner = slug(str(local.get("owner") or public["forgejo"]["owner"]))
            repo = slug(str(local.get("repo") or public["forgejo"]["repo"]))
            return "forgejo", {"base": base, "owner": owner, "repo": repo}, forgejo_origins(base)
    host_file = Path.home() / ".config" / "forgejo" / "host"
    if host_file.is_file():
        base = host_file.read_text().splitlines()[0].strip().rstrip("/")
        if base:
            owner = slug(public["forgejo"]["owner"])
            repo = slug(public["forgejo"]["repo"])
            return "forgejo", {"base": base, "owner": owner, "repo": repo}, forgejo_origins(base)
    owner = slug(public["github"]["owner"])
    repo = slug(public["github"]["repo"])
    return "github", {"owner": owner, "repo": repo}, github_origins()


def local_version(root: Path) -> str:
    path = root / "VERSION"
    if not path.is_file():
        return ""
    return path.read_text().strip().lstrip("v")


def same_version(local: str, tag: str) -> bool:
    return local.strip().lstrip("v") == tag.strip().lstrip("v") and bool(local.strip())


def release_endpoint(kind: str, cfg: dict) -> tuple[str, str, dict | None]:
    if kind == "forgejo":
        url = f"{cfg['base']}/api/v1/repos/{cfg['owner']}/{cfg['repo']}/releases/latest"
        token = forgejo_token(cfg["base"])
        headers = {"Authorization": "token " + token} if token else None
        auth = "forgejo-token" if token else "none"
        return url, auth, headers
    url = f"https://api.github.com/repos/{cfg['owner']}/{cfg['repo']}/releases/latest"
    return url, "none", None


def excerpt(raw: bytes) -> str:
    text = raw[:240].decode("utf-8", errors="replace")
    return text.replace("\n", " ").strip()


def probe_release(kind: str, cfg: dict, origins: set[tuple[str, str, int]]) -> dict:
    url, auth, headers = release_endpoint(kind, cfg)
    result = {
        "endpoint": url,
        "auth": auth,
        "upstream_status": 0,
        "excerpt": "",
        "tag": "",
        "tarball": "",
        "download_headers": headers,
    }
    try:
        raw = fetch(url, origins, headers)
    except urllib.error.HTTPError as exc:
        result["upstream_status"] = exc.code
        result["excerpt"] = excerpt(exc.read())
        return result
    except Exception as exc:
        result["excerpt"] = str(exc)[:240]
        return result
    result["upstream_status"] = 200
    result["excerpt"] = excerpt(raw)
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        return result
    result["tag"] = str(payload.get("tag_name") or "")
    result["tarball"] = str(payload.get("tarball_url") or "")
    return result


def safe_relative(name: str) -> Path | None:
    parts = PurePosixPath(name).parts
    if len(parts) < 2:
        return None
    rest = parts[1:]
    if any(part in ("", ".", "..") for part in parts):
        return None
    return Path(*rest)


def apply_archive(archive: Path, dest: Path) -> int:
    dest = dest.resolve()
    written = 0
    with tarfile.open(archive, "r:gz") as tar:
        for member in tar.getmembers():
            if member.issym() or member.islnk() or not (member.isfile() or member.isdir()):
                continue
            rel = safe_relative(member.name)
            if rel is None:
                continue
            if rel.parts[0] == ".git" or rel.name == "update.local.json":
                continue
            target = (dest / rel).resolve()
            if os.path.commonpath([dest, target]) != str(dest):
                raise ValueError("archive path escapes the book")
            if target.is_symlink():
                continue
            if member.isdir():
                target.mkdir(parents=True, exist_ok=True)
                continue
            source = tar.extractfile(member)
            if source is None:
                continue
            data = source.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise ValueError("file is too large")
            target.parent.mkdir(parents=True, exist_ok=True)
            handle, tmp_name = tempfile.mkstemp(dir=target.parent)
            try:
                with os.fdopen(handle, "wb") as tmp:
                    tmp.write(data)
                os.replace(tmp_name, target)
            except Exception:
                os.unlink(tmp_name)
                raise
            written += 1
    return written


class BookHandler(SimpleHTTPRequestHandler):
    server_version = "Pitbook"

    def __init__(self, *args, directory=None, **kwargs):
        super().__init__(*args, directory=directory, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if urlparse(self.path).path == "/api/update":
            self.handle_status()
            return
        super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path != "/api/update":
            self.send_error(404)
            return
        self.handle_update()

    def handle_status(self):
        book = self.server.book  # type: ignore[attr-defined]
        found = self.lookup(book)
        found.pop("origins", None)
        found.pop("tarball", None)
        found.pop("download_headers", None)
        self.send_json(200, found)

    def lookup(self, book) -> dict:
        version = local_version(book.root)
        try:
            kind, cfg, origins = choose_remote(book.root)
            probe = probe_release(kind, cfg, origins)
        except Exception as exc:
            return {
                "version": version,
                "remote": "github",
                "latest": None,
                "same": False,
                "error": True,
                "token": book.token,
                "detail": "Could not reach the release.",
                "endpoint": "",
                "auth": "none",
                "upstream_status": 0,
                "excerpt": str(exc)[:240],
            }
        tag = probe["tag"]
        status = probe["upstream_status"]
        same = bool(tag) and same_version(version, tag)
        error = status == 0 or (status >= 400 and status != 404)
        if status == 404:
            detail = "No release published yet."
        elif error:
            detail = "Could not reach the release."
        elif same:
            detail = "You're on the latest."
        elif tag:
            detail = "Update available."
        else:
            detail = "Could not reach the release."
            error = True
        return {
            "version": version,
            "remote": kind,
            "latest": tag or None,
            "same": same,
            "error": error,
            "token": book.token,
            "detail": detail,
            "endpoint": probe["endpoint"],
            "auth": probe["auth"],
            "upstream_status": probe["upstream_status"],
            "excerpt": probe["excerpt"],
            "tarball": probe["tarball"],
            "download_headers": probe.get("download_headers"),
            "origins": origins,
        }

    def handle_update(self):
        book = self.server.book  # type: ignore[attr-defined]
        if not self.same_origin() or not self.token_ok(book.token):
            self.send_json(403, {"ok": False, "detail": "Update refused.", "upstream_status": 403, "excerpt": "Missing or wrong update token, or the page origin did not match."})
            return
        found = self.lookup(book)
        public = {k: found[k] for k in ("endpoint", "auth", "upstream_status", "excerpt", "detail", "latest", "error") if k in found}
        if found.get("error"):
            public.update({"ok": False, "changed": False, "detail": found.get("detail") or "Could not reach the release."})
            self.send_json(200, public)
            return
        if not found.get("latest") or not found.get("tarball"):
            public.update({"ok": True, "changed": False, "detail": found.get("detail") or "No release published yet."})
            self.send_json(200, public)
            return
        if found.get("same"):
            public.update({"ok": True, "changed": False, "detail": "You're on the latest."})
            self.send_json(200, public)
            return
        try:
            origins = found["origins"]
            blob = fetch(found["tarball"], origins, found.get("download_headers"))
            with tempfile.TemporaryDirectory() as tmp:
                archive = Path(tmp) / "release.tar.gz"
                archive.write_bytes(blob)
                apply_archive(archive, book.root)
            public.update({"ok": True, "changed": True, "detail": "Success.", "version": str(found["latest"]).lstrip("v")})
            self.send_json(200, public)
        except Exception as exc:
            public.update({"ok": False, "changed": False, "detail": "Installing failed.", "excerpt": str(exc)[:240]})
            self.send_json(200, public)

    def same_origin(self) -> bool:
        book = self.server.book  # type: ignore[attr-defined]
        origin = self.headers.get("Origin")
        host = self.headers.get("Host")
        return origin == book.origin and host == book.host

    def token_ok(self, expected: str) -> bool:
        got = self.headers.get("X-Pitbook-Token") or ""
        return hmac.compare_digest(got, expected)

    def send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args) -> None:
        return


class BookServer(ThreadingHTTPServer):
    def __init__(self, address, root: Path, token: str):
        self.book = self
        self.root = root
        self.token = token
        super().__init__(address, lambda *args, **kwargs: BookHandler(*args, directory=str(root), **kwargs))
        host, port = self.server_address
        self.host = f"{host}:{port}"
        self.origin = f"http://{self.host}"


def serve(root: Path, port: int, url_file: Path | None) -> None:
    token = secrets.token_hex(32)
    httpd = BookServer(("127.0.0.1", port), root, token)
    if url_file:
        url_file.write_text(httpd.book.origin + "\n")
    print(httpd.book.origin, flush=True)
    httpd.serve_forever()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("--url-file", type=Path)
    args = parser.parse_args()
    serve(args.root.resolve(), args.port, args.url_file)


if __name__ == "__main__":
    main()
