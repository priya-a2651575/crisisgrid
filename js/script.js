/**
 * CrisisGrid — incident reporting (prompt-based, used on Incidents page)
 */
(function () {
    "use strict";

    let incidentCount = 4;

    window.reportIncident = function () {
        const name = prompt("Enter incident name:");
        if (name === null || name.trim() === "") {
            alert("Incident name is required!");
            return;
        }

        const location = prompt("Enter incident location:");
        if (location === null || location.trim() === "") {
            alert("Location is required!");
            return;
        }

        const priority = prompt("Enter priority (High / Medium / Low):");
        if (priority === null || priority.trim() === "") {
            alert("Priority is required!");
            return;
        }

        const list = document.getElementById("incidentList");
        if (!list) {
            alert("Incident list not found on this page.");
            return;
        }

        const priorityLower = priority.trim().toLowerCase();
        const priorityClass =
            priorityLower === "high" ? "high" :
            priorityLower === "medium" ? "medium" : "low";

        const item = document.createElement("div");
        item.className = "item";
        item.innerHTML =
            "<h3>" + escapeHtml(name.trim()) + "</h3>" +
            "<p>Location: " + escapeHtml(location.trim()) + "</p>" +
            "<p class=\"" + priorityClass + "\">Priority: " + escapeHtml(priority.trim()) + "</p>" +
            "<p>Status: Active</p>";

        list.appendChild(item);

        incidentCount++;
        const countEl = document.getElementById("incidentCount");
        if (countEl) {
            countEl.textContent = String(incidentCount).padStart(2, "0");
        }

        alert("Incident reported successfully!");
    };

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
})();
