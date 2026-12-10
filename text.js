(function (root) {
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  // Catalog art is a relative file under images/ or characters/, plus an optional cache query.
  function safeSrc(src) {
    const value = String(src ?? "");
    if (!value || value.length > 240) return "";
    if (value.includes("..") || value.includes("\\") || value.includes("//")) return "";
    if (!/^[A-Za-z0-9_./?=&-]+$/.test(value)) return "";
    if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) return "";
    if (!/^(images|characters)\//.test(value)) return "";
    return value;
  }

  root.PitText = { escapeHTML, safeSrc };
})(globalThis);
