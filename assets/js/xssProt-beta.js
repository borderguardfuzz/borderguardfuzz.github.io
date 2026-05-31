/* =========================================
   XSSprot
   Version: beta / release candidate
   ========================================= */

(function () {
    "use strict";

    const XSSprot = {};

    /* =========================================
       HTML Escaping
       ========================================= */

    XSSprot.escapeHTML = function (str) {
        return String(str).replace(/[&<>"'`=\/]/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
            "`": "&#96;",
            "=": "&#61;",
            "/": "&#47;"
        }[char]));
    };

    /* =========================================
       Safe Text Insertion
       ========================================= */

    XSSprot.safeText = function (el, text) {
        if (!(el instanceof Element)) return false;

        el.textContent = text ?? "";
        return true;
    };

    /* =========================================
       Advanced HTML Sanitizer
       ========================================= */

    XSSprot.sanitizeHTML = function (dirtyHTML) {
        const template = document.createElement("template");
        template.innerHTML = dirtyHTML;

        const blockedTags = new Set([
            "script",
            "iframe",
            "object",
            "embed",
            "link",
            "meta",
            "base",
            "style"
        ]);

        const blockedProtocols = [
            "javascript:",
            "vbscript:",
            "data:text/html",
            "file:"
        ];

        const sanitizeNode = (node) => {
            [...node.children].forEach((child) => {
                const tag = child.tagName.toLowerCase();

                if (blockedTags.has(tag)) {
                    child.remove();
                    return;
                }

                [...child.attributes].forEach((attr) => {
                    const name = attr.name.toLowerCase();
                    const value = attr.value.trim().toLowerCase();

                    if (name.startsWith("on")) {
                        child.removeAttribute(attr.name);
                        return;
                    }

                    if (
                        ["src", "href", "xlink:href", "formaction"].includes(name)
                    ) {
                        for (const protocol of blockedProtocols) {
                            if (value.startsWith(protocol)) {
                                child.removeAttribute(attr.name);
                            }
                        }
                    }

                    if (name === "style") {
                        if (
                            value.includes("expression(") ||
                            value.includes("javascript:")
                        ) {
                            child.removeAttribute(attr.name);
                        }
                    }
                });

                sanitizeNode(child);
            });
        };

        sanitizeNode(template.content);

        return template.innerHTML;
    };

    /* =========================================
       Safe HTML Insertion
       ========================================= */

    XSSprot.safeHTML = function (el, html) {
        if (!(el instanceof Element)) return false;

        el.innerHTML = XSSprot.sanitizeHTML(html);
        return true;
    };

    /* =========================================
       URL Sanitization
       ========================================= */

    XSSprot.safeURL = function (url) {
        try {
            const parsed = new URL(url, location.origin);

            if (!["http:", "https:"].includes(parsed.protocol)) {
                return "about:blank";
            }

            return parsed.href;
        } catch {
            return "about:blank";
        }
    };

    /* =========================================
       Safe Attribute Setter
       ========================================= */

    XSSprot.safeAttr = function (el, attr, value) {
        if (!(el instanceof Element)) return false;

        const attrName = String(attr).toLowerCase();

        if (attrName.startsWith("on")) {
            return false;
        }

        if (
            ["src", "href", "action", "formaction"].includes(attrName)
        ) {
            value = XSSprot.safeURL(value);
        }

        el.setAttribute(attr, value);
        return true;
    };

    /* =========================================
       Safe Link Creator
       ========================================= */

    XSSprot.createSafeLink = function (url, text) {
        const a = document.createElement("a");

        a.href = XSSprot.safeURL(url);
        a.textContent = text ?? a.href;

        a.rel = "noopener noreferrer";
        a.target = "_blank";

        return a;
    };

    /* =========================================
       Safe JSON Parsing
       ========================================= */

    XSSprot.safeJSONParse = function (json, fallback = null) {
        try {
            return JSON.parse(json);
        } catch {
            return fallback;
        }
    };

    /* =========================================
       Strip HTML Completely
       ========================================= */

    XSSprot.stripHTML = function (html) {
        const div = document.createElement("div");
        div.innerHTML = html;
        return div.textContent || div.innerText || "";
    };

    /* =========================================
       Safe CSS Class Add
       ========================================= */

    XSSprot.safeClassAdd = function (el, className) {
        if (!(el instanceof Element)) return false;

        if (!/^[a-zA-Z0-9_-]+$/.test(className)) {
            return false;
        }

        el.classList.add(className);
        return true;
    };

    /* =========================================
       Freeze API
       ========================================= */

    Object.freeze(XSSprot);

    /* =========================================
       Document.write blocker
       ========================================= */

    XSSprot.disableDocumentWrite = function () {
        document.write = function () {
            console.warn(
                "[XSSprot] document.write blocked."
            );
        };
    };

    /* =========================================
       Global Export
       ========================================= */

    window.XSSprot = XSSprot;

    console.info("[XSSprot] Loaded successfully.");

})();