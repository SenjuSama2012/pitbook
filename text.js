"use strict";
(function (root) {
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (ch) => {
            if (ch === "&")
                return "&amp;";
            if (ch === "<")
                return "&lt;";
            if (ch === ">")
                return "&gt;";
            if (ch === '"')
                return "&quot;";
            return "&#39;";
        });
    }
    function safeSrc(src) {
        const value = String(src ?? "");
        if (!value || value.length > 240)
            return "";
        if (value.includes("..") || value.includes("\\") || value.includes("//"))
            return "";
        if (!/^[A-Za-z0-9_./?=&-]+$/.test(value))
            return "";
        if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value))
            return "";
        if (!/^(images|characters)\//.test(value))
            return "";
        return value;
    }
    root.PitText = { escapeHTML, safeSrc };
})(globalThis);
