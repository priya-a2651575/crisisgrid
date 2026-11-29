/**
 * CrisisGrid — full incident report form handler
 */
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("reportForm");
    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("incidentName").value.trim();
        const type = document.getElementById("incidentType").value;
        const location = document.getElementById("location").value.trim();
        const priority = document.getElementById("priority").value;
        const description = document.getElementById("description").value.trim();
        const reporter = document.getElementById("reportedBy").value.trim();

        if (!name || !type || !location || !priority || !description || !reporter) {
            alert("Please fill in all fields.");
            return;
        }

        // Persist simple report log in localStorage
        try {
            const key = "crisisGridReports";
            const existing = JSON.parse(localStorage.getItem(key) || "[]");
            existing.push({
                id: Date.now().toString(),
                name: name,
                type: type,
                location: location,
                priority: priority,
                description: description,
                reportedBy: reporter,
                createdAt: new Date().toISOString()
            });
            localStorage.setItem(key, JSON.stringify(existing));
        } catch (e) {
            // ignore storage errors
        }

        alert(
            "Incident Report Submitted Successfully!\n\n" +
            "Name: " + name + "\n" +
            "Type: " + type + "\n" +
            "Location: " + location + "\n" +
            "Priority: " + priority + "\n" +
            "Description: " + description + "\n" +
            "Reported By: " + reporter
        );

        form.reset();
    });
});
