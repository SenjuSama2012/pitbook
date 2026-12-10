import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "update.js");
const context = {
  URL,
  document: { getElementById: () => null },
  location: { protocol: "http:", href: "http://127.0.0.1/" },
  fetch: () => Promise.reject(new Error("unused")),
};
context.globalThis = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(file, "utf8"), context);

const statusCode = 503;
const endpoint = "http://forgejo.example:3000/api/v1/repos/senjusama2012/pitbook/releases/latest";
const bodyExcerpt = "service unavailable excerpt";
const url = new URL(context.pitbookReportIssueUrl(statusCode, endpoint, bodyExcerpt));

if (url.origin + url.pathname !== "https://github.com/SenjuSama2012/pitbook/issues/new") {
  throw new Error("wrong issue url " + url.href);
}
if (url.searchParams.get("title") !== "update check failed") {
  throw new Error("title was not filled");
}
const body = url.searchParams.get("body") || "";
for (const part of [String(statusCode), endpoint, bodyExcerpt]) {
  if (!body.includes(part)) throw new Error("report link is missing " + part);
}
console.log("report link ok");

const raw = JSON.stringify({
  message: "The target couldn't be found.",
  url: "http://forgejo.example:3000/api/swagger",
  errors: [],
});
const lines = context.pitbookDetailLines(404, endpoint, raw);
if (lines.status !== "Status: 404 Not Found") throw new Error("status line " + lines.status);
if (!lines.endpoint.includes(endpoint)) throw new Error("endpoint line " + lines.endpoint);
if (lines.reason !== "Reason: The target couldn't be found.") throw new Error("reason line " + lines.reason);
if (lines.reason.includes("{") || lines.reason.includes("swagger") || lines.reason.includes('"message"')) {
  throw new Error("reason still contains raw JSON");
}
const plain = context.pitbookDetailLines(0, "", "<urlopen error Connection refused>");
if (plain.status !== "Status: 0 Could not connect") throw new Error("connect status " + plain.status);
if (!plain.reason.includes("Connection refused")) throw new Error("plain reason " + plain.reason);
if (plain.reason.includes("{")) throw new Error("plain reason looks like JSON");
const truncated = '{"tag_name":"v1.7","body":"Builds for v1.7."';
for (const latestEndpoint of [
  "http://forgejo.example:3000/api/v1/repos/senjusama2012/pitbook/releases/latest",
  "https://api.github.com/repos/SenjuSama2012/pitbook/releases/latest",
]) {
  const latest = context.pitbookDetailLines(200, latestEndpoint, truncated, "You're on the latest.");
  if (latest.reason !== "Reason: You're on the latest.") throw new Error("latest reason " + latest.reason);
  if (latest.reason.includes("{") || latest.reason.includes("tag_name")) {
    throw new Error("latest reason still contains raw JSON");
  }
}
console.log("detail lines ok");
