#!/usr/bin/env node
/**
 * Publishes spruced-up GitHub Release notes and patches ONLY the `notes` field
 * of Tauri's `latest.json` updater manifest (preserving version, pub_date, and
 * every platform signature/URL verbatim).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TAG_RE = /^v\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/;
const REPO_RE = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const POISON_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function parseArgs(argv) {
  const opts = {
    tag: "",
    repo: "SenjuSama2012/pitbook",
    title: "",
    notesFile: "",
    updaterNotesFile: "",
    latestJsonFile: "",
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      opts.dryRun = true;
      continue;
    }
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      throw new Error(`Missing value for ${arg}`);
    }
    switch (arg) {
      case "--tag":
        opts.tag = next;
        i += 1;
        break;
      case "--repo":
        opts.repo = next;
        i += 1;
        break;
      case "--title":
        opts.title = next;
        i += 1;
        break;
      case "--notes-file":
        opts.notesFile = next;
        i += 1;
        break;
      case "--updater-notes-file":
        opts.updaterNotesFile = next;
        i += 1;
        break;
      case "--latest-json-file":
        opts.latestJsonFile = next;
        i += 1;
        break;
      default:
        throw new Error(`Unknown flag: ${arg}`);
    }
  }
  return opts;
}

function assertRegularFile(filePath, label) {
  if (!filePath) throw new Error(`${label} is required`);
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error(`${label} does not exist: ${resolved}`);
  }
  if (!stat.isFile()) {
    throw new Error(`${label} must be a regular file: ${resolved}`);
  }
  return resolved;
}

function safeJsonParse(raw) {
  return JSON.parse(raw, (key, value) => (POISON_KEYS.has(key) ? undefined : value));
}

function validateLatestManifest(manifest, expectedVersion) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new Error("latest.json must be a JSON object");
  }
  if (manifest.version !== expectedVersion) {
    throw new Error(`latest.json version mismatch: expected ${expectedVersion}, got ${String(manifest.version)}`);
  }
  const platforms = manifest.platforms;
  if (!platforms || typeof platforms !== "object" || Array.isArray(platforms)) {
    throw new Error("latest.json platforms must be a non-empty object");
  }
  const entries = Object.entries(platforms);
  if (entries.length === 0) {
    throw new Error("latest.json platforms must not be empty");
  }
  for (const [target, entry] of entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error(`Invalid platform entry for ${target}`);
    }
    if (typeof entry.signature !== "string" || entry.signature.trim().length === 0) {
      throw new Error(`Missing signature for platform ${target}`);
    }
    if (typeof entry.url !== "string") {
      throw new Error(`Missing url for platform ${target}`);
    }
    let parsedUrl;
    try {
      parsedUrl = new URL(entry.url);
    } catch {
      throw new Error(`Invalid URL for platform ${target}`);
    }
    if (parsedUrl.protocol !== "https:") {
      throw new Error(`Non-HTTPS URL for platform ${target}`);
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!TAG_RE.test(opts.tag)) {
    throw new Error(`Invalid --tag format: ${opts.tag}`);
  }
  if (!REPO_RE.test(opts.repo)) {
    throw new Error(`Invalid --repo format: ${opts.repo}`);
  }
  if (!opts.title || opts.title.trim().length === 0 || opts.title.startsWith("-")) {
    throw new Error("Invalid --title: must be non-empty and not start with '-'");
  }
  if (opts.latestJsonFile && !opts.dryRun) {
    throw new Error("--latest-json-file is only allowed with --dry-run");
  }

  const notesPath = assertRegularFile(opts.notesFile, "--notes-file");
  const updaterNotesPath = assertRegularFile(opts.updaterNotesFile, "--updater-notes-file");
  const updaterNotes = fs.readFileSync(updaterNotesPath, "utf8").trim();
  if (!updaterNotes) {
    throw new Error("--updater-notes-file must not be empty");
  }

  const expectedVersion = opts.tag.replace(/^v/, "");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pitbook-release-"));

  try {
    const latestPath = opts.latestJsonFile
      ? assertRegularFile(opts.latestJsonFile, "--latest-json-file")
      : path.join(tmpDir, "latest.json");

    if (!opts.latestJsonFile) {
      execFileSync(
        "gh",
        [
          "release",
          "download",
          opts.tag,
          `--repo=${opts.repo}`,
          "--pattern=latest.json",
          `--output=${latestPath}`,
        ],
        { stdio: "inherit" },
      );
    }

    const beforeRaw = fs.readFileSync(latestPath, "utf8");
    const manifest = safeJsonParse(beforeRaw);
    validateLatestManifest(manifest, expectedVersion);

    const beforeSnapshot = JSON.stringify({
      version: manifest.version,
      pub_date: manifest.pub_date,
      platforms: manifest.platforms,
    });

    const patched = { ...manifest, notes: updaterNotes };
    const afterSnapshot = JSON.stringify({
      version: patched.version,
      pub_date: patched.pub_date,
      platforms: patched.platforms,
    });
    if (beforeSnapshot !== afterSnapshot) {
      throw new Error("Integrity check failed: immutable manifest fields changed");
    }

    const outLatestPath = path.join(tmpDir, "latest.json");
    fs.writeFileSync(outLatestPath, JSON.stringify(patched, null, 2) + "\n", "utf8");

    const editArgs = [
      "release",
      "edit",
      opts.tag,
      `--repo=${opts.repo}`,
      `--title=${opts.title}`,
      `--notes-file=${notesPath}`,
    ];
    const uploadArgs = [
      "release",
      "upload",
      opts.tag,
      outLatestPath,
      `--repo=${opts.repo}`,
      "--clobber",
    ];

    if (opts.dryRun) {
      console.log(
        JSON.stringify(
          {
            dryRun: true,
            tag: opts.tag,
            repo: opts.repo,
            platforms: Object.keys(patched.platforms),
            notesLength: patched.notes.length,
            commands: [
              ["gh", ...editArgs],
              ["gh", ...uploadArgs],
            ],
          },
          null,
          2,
        ),
      );
      return;
    }

    execFileSync("gh", editArgs, { stdio: "inherit" });
    execFileSync("gh", uploadArgs, { stdio: "inherit" });
    console.log(`Published release showcase for ${opts.tag} on ${opts.repo}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
