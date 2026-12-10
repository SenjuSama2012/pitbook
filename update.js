(function () {
  const button = document.getElementById("update-now");
  const status = document.getElementById("update-status");
  const version = document.getElementById("update-version");
  if (!button || !status || !version) return;

  let token = "";

  function say(text) {
    status.textContent = text;
  }

  async function load() {
    if (location.protocol === "file:") {
      say("Open Pitbook from the launcher to update.");
      button.disabled = true;
      return;
    }
    try {
      const res = await fetch("/api/update", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("no updater");
      const body = await res.json();
      token = body.token || "";
      const remote = body.remote === "forgejo" ? "Forgejo" : "GitHub";
      version.textContent = "This copy is " + (body.version || "unknown") + ". Updates come from " + remote + ".";
      if (!body.latest) say(body.detail || "No release yet.");
      else if (body.same) say("Already the latest (" + body.latest + ").");
      else say("Latest release is " + body.latest + ".");
      button.disabled = !token;
    } catch (err) {
      say("Open Pitbook from the launcher to update.");
      button.disabled = true;
    }
  }

  button.addEventListener("click", async () => {
    if (!token) return;
    button.disabled = true;
    say("Updating…");
    try {
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "X-Pitbook-Token": token, Accept: "application/json" },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.ok === false) {
        say(body.detail || "Update failed.");
        button.disabled = false;
        return;
      }
      if (body.changed) {
        say("Updated. Reloading.");
        location.reload();
        return;
      }
      say(body.detail || "Already the latest.");
      button.disabled = false;
    } catch (err) {
      say("Update failed.");
      button.disabled = false;
    }
  });

  load();
})();
