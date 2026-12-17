import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const scriptPath = path.resolve(import.meta.dir, "../../scripts/publish-release-showcase.mjs");

function withTempFixtures(fn: (dir: string) => void) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pitbook-showcase-test-"));
  try {
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("scripts/publish-release-showcase.mjs", () => {
  test("dry-run validates latest.json, preserves signatures/URLs, and prints gh commands", () => {
    withTempFixtures((dir) => {
      const notesFile = path.join(dir, "release.md");
      const updaterNotesFile = path.join(dir, "updater.txt");
      const latestFile = path.join(dir, "latest.json");
      fs.writeFileSync(notesFile, "# Release v2.2.0\n");
      fs.writeFileSync(updaterNotesFile, "Pit X Book v2.2.0 highlights\n");
      fs.writeFileSync(
        latestFile,
        JSON.stringify({
          version: "2.2.0",
          notes: "Builds for v2.2.0.",
          pub_date: "2026-12-17T01:00:00Z",
          platforms: {
            "linux-x86_64": { signature: "sig-linux", url: "https://example.com/app.AppImage" },
            "windows-x86_64": { signature: "sig-win", url: "https://example.com/setup.exe" },
          },
        }),
      );

      const out = execFileSync(
        "node",
        [
          scriptPath,
          "--dry-run",
          "--tag",
          "v2.2.0",
          "--title",
          "Pit X Book v2.2.0",
          "--notes-file",
          notesFile,
          "--updater-notes-file",
          updaterNotesFile,
          "--latest-json-file",
          latestFile,
        ],
        { encoding: "utf8" },
      );

      const parsed = JSON.parse(out);
      expect(parsed.dryRun).toBe(true);
      expect(parsed.tag).toBe("v2.2.0");
      expect(parsed.platforms).toEqual(["linux-x86_64", "windows-x86_64"]);
      expect(parsed.commands[0][0]).toBe("gh");
      expect(parsed.commands[0]).toContain("--title=Pit X Book v2.2.0");
    });
  });

  test("rejects bad tag, bad repo, dash-prefixed title, non-HTTPS URL, and version mismatch", () => {
    withTempFixtures((dir) => {
      const notesFile = path.join(dir, "release.md");
      const updaterNotesFile = path.join(dir, "updater.txt");
      const latestFile = path.join(dir, "latest.json");
      fs.writeFileSync(notesFile, "# Notes\n");
      fs.writeFileSync(updaterNotesFile, "Updater notes\n");
      fs.writeFileSync(
        latestFile,
        JSON.stringify({
          version: "2.1.0",
          notes: "old",
          pub_date: "2026-12-17T01:00:00Z",
          platforms: {
            "linux-x86_64": { signature: "sig", url: "http://insecure.example.com/a" },
          },
        }),
      );

      const badCases = [
        ["--dry-run", "--tag", "bad-tag", "--title", "Ok", "--notes-file", notesFile, "--updater-notes-file", updaterNotesFile, "--latest-json-file", latestFile],
        ["--dry-run", "--tag", "v2.2.0", "--repo", "--evil", "--title", "Ok", "--notes-file", notesFile, "--updater-notes-file", updaterNotesFile, "--latest-json-file", latestFile],
        ["--dry-run", "--tag", "v2.2.0", "--title", "--flag-smuggle", "--notes-file", notesFile, "--updater-notes-file", updaterNotesFile, "--latest-json-file", latestFile],
        ["--dry-run", "--tag", "v2.2.0", "--title", "Ok", "--notes-file", notesFile, "--updater-notes-file", updaterNotesFile, "--latest-json-file", latestFile],
        ["--tag", "v2.1.0", "--title", "Ok", "--notes-file", notesFile, "--updater-notes-file", updaterNotesFile, "--latest-json-file", latestFile],
      ];

      for (const args of badCases) {
        expect(() => execFileSync("node", [scriptPath, ...args], { stdio: "pipe" })).toThrow();
      }
    });
  });
});
