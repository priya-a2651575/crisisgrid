/**
 * CrisisGrid — volunteer management
 */
document.addEventListener("DOMContentLoaded", function () {
    const addButton = document.getElementById("addVolunteerBtn");
    const form = document.getElementById("volunteerForm");
    const cancelButton = document.getElementById("cancelVolunteerBtn");
    const list = document.getElementById("volunteerList");

    if (!addButton || !form || !cancelButton || !list) {
        return;
    }

    const STORAGE_KEY = "crisisGridVolunteers";

    function loadVolunteers() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    let volunteers = loadVolunteers();

    addButton.addEventListener("click", function () {
        form.classList.remove("hidden");
        addButton.classList.add("hidden");
        const nameInput = document.getElementById("volName");
        if (nameInput) nameInput.focus();
    });

    cancelButton.addEventListener("click", function () {
        form.reset();
        form.classList.add("hidden");
        addButton.classList.remove("hidden");
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const volunteer = {
            id: Date.now().toString(),
            name: document.getElementById("volName").value.trim(),
            role: document.getElementById("volRole").value.trim(),
            location: document.getElementById("volLocation").value.trim(),
            status: document.getElementById("volStatus").value
        };

        if (!volunteer.name || !volunteer.role || !volunteer.location) {
            alert("Please fill in all fields.");
            return;
        }

        volunteers.push(volunteer);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(volunteers));
        createVolunteerCard(volunteer);
        updateStatistics();

        form.reset();
        form.classList.add("hidden");
        addButton.classList.remove("hidden");
        alert("Volunteer added successfully!");
    });

    function createVolunteerCard(volunteer) {
        const card = document.createElement("div");
        card.className = "card volunteer-card";
        card.dataset.id = volunteer.id;

        const name = document.createElement("h3");
        name.textContent = volunteer.name;

        const role = document.createElement("p");
        role.textContent = "Role: " + volunteer.role;

        const location = document.createElement("p");
        location.textContent = "Location: " + volunteer.location;

        const statusLine = document.createElement("p");
        statusLine.textContent = "Status: ";

        const statusBadge = document.createElement("span");
        statusBadge.textContent = volunteer.status;
        statusBadge.className = getStatusClass(volunteer.status);
        statusLine.appendChild(statusBadge);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-volunteer-btn";

        deleteButton.addEventListener("click", function () {
            if (!confirm("Delete this volunteer?")) return;

            volunteers = volunteers.filter(function (item) {
                return item.id !== volunteer.id;
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(volunteers));
            card.remove();
            updateStatistics();
        });

        card.append(name, role, location, statusLine, deleteButton);
        list.appendChild(card);
    }

    function getStatusClass(status) {
        if (status === "Available") return "status-available";
        if (status === "On-Field") return "status-onfield";
        return "status-inactive";
    }

    function updateStatistics() {
        const existingCards = list.querySelectorAll(".volunteer-card:not([data-id])");
        const existingCount = existingCards.length;
        const total = existingCount + volunteers.length;

        const available =
            Array.from(existingCards).filter(function (card) {
                return card.innerText.includes("Available");
            }).length +
            volunteers.filter(function (v) {
                return v.status === "Available";
            }).length;

        const onField =
            Array.from(existingCards).filter(function (card) {
                return card.innerText.includes("On-Field");
            }).length +
            volunteers.filter(function (v) {
                return v.status === "On-Field";
            }).length;

        const inactive =
            Array.from(existingCards).filter(function (card) {
                return card.innerText.includes("Inactive");
            }).length +
            volunteers.filter(function (v) {
                return v.status === "Inactive";
            }).length;

        setText("totalVolunteers", total);
        setText("availableVolunteers", available);
        setText("onFieldVolunteers", onField);
        setText("inactiveVolunteers", inactive);
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    volunteers.forEach(createVolunteerCard);
    updateStatistics();
});
