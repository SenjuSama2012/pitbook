function pitbookStatusText(code) {
  const names = {
    0: "Could not connect",
    200: "OK",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    408: "Request Timeout",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };
  const n = Number(code);
  if (!Number.isFinite(n)) return "No status";
  const name = Object.prototype.hasOwnProperty.call(names, n) ? names[n] : "Response";
  return n + " " + name;
}

function pitbookUpdateReason(excerpt, detail) {
  const text = String(excerpt == null ? "" : excerpt).trim();
  const plainDetail = String(detail == null ? "" : detail).trim();
  if (!text || text === "(empty response)") return plainDetail || "No details were returned.";
  try {
    const payload = JSON.parse(text);
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
      if (typeof payload.message === "string" && payload.message.trim()) return payload.message.trim();
      if (plainDetail) return plainDetail;
    }
  } catch (err) {
    if (text.startsWith("{") || text.startsWith("[")) {
      return plainDetail || "The release details were not a short message.";
    }
  }
  return text;
}

function pitbookDetailLines(statusCode, endpoint, excerpt, detail) {
  return {
    status: "Status: " + pitbookStatusText(statusCode),
    endpoint: "Endpoint: " + (endpoint || "(none)"),
    reason: "Reason: " + pitbookUpdateReason(excerpt, detail),
  };
}

function pitbookReportIssueUrl(statusCode, endpoint, bodyExcerpt) {
  const title = "update check failed";
  const body = [
    "Status code: " + (statusCode == null ? "" : statusCode),
    "Endpoint: " + (endpoint || ""),
    "Excerpt: " + (bodyExcerpt || ""),
  ].join("\n\n");
  const url = new URL("https://github.com/SenjuSama2012/pitbook/issues/new");
  url.searchParams.set("title", title);
  url.searchParams.set("body", body);
  return url.href;
}
globalThis.pitbookStatusText = pitbookStatusText;
globalThis.pitbookUpdateReason = pitbookUpdateReason;
globalThis.pitbookDetailLines = pitbookDetailLines;
globalThis.pitbookReportIssueUrl = pitbookReportIssueUrl;

(function () {
  const button = document.getElementById("update-now");
  const status = document.getElementById("update-status");
  const version = document.getElementById("update-version");
  const endpoint = document.getElementById("update-endpoint");
  const code = document.getElementById("update-code");
  const reason = document.getElementById("update-reason");
  const report = document.getElementById("update-report");
  const reportLink = document.getElementById("update-report-link");
  if (!button || !status || !version) return;

  let token = "";

  function say(text) {
    status.textContent = text;
  }

  function showDetails(body, httpStatus) {
    const endpointUrl = body.endpoint || "";
    const statusCode = body.upstream_status === 0 || body.upstream_status ? body.upstream_status : (httpStatus || "none");
    const bodyExcerpt = body.excerpt || "";
    const lines = pitbookDetailLines(statusCode, endpointUrl, bodyExcerpt, body.detail);
    const spokenReason = pitbookUpdateReason(bodyExcerpt, body.detail);
    if (code) code.textContent = lines.status;
    if (endpoint) endpoint.textContent = lines.endpoint;
    if (reason) reason.textContent = lines.reason;
    const http = Number(httpStatus || 0);
    const upstream = Number(body.upstream_status || 0);
    const failed = body.ok === false || body.error === true || http >= 400 || (upstream >= 400 && upstream !== 404);
    if (report && reportLink) {
      if (failed) {
        report.hidden = false;
        reportLink.href = pitbookReportIssueUrl(statusCode, endpointUrl || "(none)", spokenReason);
      } else {
        report.hidden = true;
        reportLink.removeAttribute("href");
      }
    }
  }

  async function load() {
    say("Checking for an update…");
    if (location.protocol === "file:") {
      say("Open Pitbook from the launcher to update.");
      showDetails({ endpoint: location.href, auth: "none", excerpt: "This page is a file, so it cannot call the updater." }, 0);
      button.disabled = true;
      return;
    }
    let res;
    try {
      res = await fetch("/api/update", { headers: { Accept: "application/json" } });
    } catch (err) {
      token = "";
      say("Could not reach the updater.");
      showDetails({ endpoint: new URL("/api/update", location.href).href, auth: "none", excerpt: String(err) }, 0);
      button.disabled = false;
      return;
    }
    const raw = await res.text();
    let body = {};
    try {
      body = JSON.parse(raw);
    } catch (err) {
      body = { excerpt: raw.slice(0, 240) };
    }
    if (!body.excerpt) body.excerpt = raw.slice(0, 240);
    showDetails(body, res.status);
    if (!res.ok) {
      token = "";
      say("Could not check for an update.");
      button.disabled = false;
      return;
    }
    token = body.token || "";
    const remote = body.remote === "forgejo" ? "Forgejo" : "GitHub";
    version.textContent = "This copy is " + (body.version || "unknown") + ". Updates come from " + remote + ".";
    if (body.same) say("You're on the latest.");
    else if (body.latest) say("Update available.");
    else say(body.detail || "No release published yet.");
    button.disabled = false;
  }

  button.addEventListener("click", async () => {
    let restarting = false;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    say("Checking…");
    try {
      if (!token) await load();
      if (!token) {
        say("Could not start the update.");
        return;
      }
      say("Downloading…");
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "X-Pitbook-Token": token, Accept: "application/json" },
      });
      say("Installing…");
      const raw = await res.text();
      let body = {};
      try {
        body = JSON.parse(raw);
      } catch (err) {
        body = { excerpt: raw.slice(0, 240), detail: "Update failed." };
      }
      if (!body.excerpt) body.excerpt = raw.slice(0, 240);
      showDetails(body, res.status);
      if (!res.ok || body.ok === false) {
        say(body.detail || "Update failed.");
        return;
      }
      if (body.changed) {
        restarting = true;
        say("Update finished. Restarting…");
        await new Promise((resolve) => setTimeout(resolve, 1400));
        location.reload();
        return;
      }
      say(body.detail || "You're on the latest.");
    } catch (err) {
      say("Update failed.");
      showDetails({ endpoint: new URL("/api/update", location.href).href, auth: "none", excerpt: String(err) }, 0);
    } finally {
      if (!restarting) {
        button.removeAttribute("aria-busy");
        button.disabled = false;
      }
    }
  });

  load();
})();
