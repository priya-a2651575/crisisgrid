/**
 * CrisisGrid — shared header, navigation, and footer
 */
(function () {
    "use strict";

    const PAGES = [
        { href: "index.html", label: "Home", match: ["index.html", ""] },
        { href: "dashboard.html", label: "Dashboard", match: ["dashboard.html"] },
        { href: "incidents.html", label: "Incidents", match: ["incidents.html"] },
        { href: "volunteers.html", label: "Volunteers", match: ["volunteers.html"] },
        { href: "resources.html", label: "Resources", match: ["resources.html"] },
        { href: "shelters.html", label: "Shelters", match: ["shelters.html"] },
        { href: "notifications.html", label: "Notifications", match: ["notifications.html"] },
        { href: "report.html", label: "Report", match: ["report.html"] }
    ];

    function currentFile() {
        const path = window.location.pathname;
        const name = path.substring(path.lastIndexOf("/") + 1);
        return name.toLowerCase();
    }

    function isActive(page) {
        const file = currentFile();
        return page.match.some(function (m) {
            return m === file || (m === "" && (file === "" || file === "index.html"));
        });
    }

    function buildHeader() {
        return (
            '<header class="header">' +
            "  <div class=\"header-inner\">" +
            "    <h1><a href=\"index.html\" class=\"logo\">CrisisGrid</a></h1>" +
            "    <p>Emergency Management &amp; Response System</p>" +
            "  </div>" +
            "</header>"
        );
    }

    function buildNav() {
        const links = PAGES.map(function (page) {
            const active = isActive(page) ? ' class="active"' : "";
            return '<a href="' + page.href + '"' + active + ">" + page.label + "</a>";
        }).join("\n");

        return "<nav class=\"main-nav\" aria-label=\"Main navigation\">" + links + "</nav>";
    }

    function buildFooter() {
        return (
            '<footer class="footer">' +
            "  <p>&copy; 2026 CrisisGrid | Emergency Management System</p>" +
            "  <p class=\"footer-tagline\">Stay Safe. Stay Prepared.</p>" +
            "</footer>"
        );
    }

    function inject() {
        const headerEl = document.getElementById("site-header");
        const footerEl = document.getElementById("site-footer");

        if (headerEl) {
            headerEl.innerHTML = buildHeader() + buildNav();
        }
        if (footerEl) {
            footerEl.innerHTML = buildFooter();
        }

        // Highlight current page title in document if needed
        document.body.classList.add("loaded");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", inject);
    } else {
        inject();
    }
})();
