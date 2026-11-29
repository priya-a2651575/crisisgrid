/**
 * CrisisGrid — Shelters map (Leaflet + OpenStreetMap) and add-shelter flow
 * Free tiles: OpenStreetMap | Free search: Nominatim
 */
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const STORAGE_KEY = "crisisGridShelters";
    const mapEl = document.getElementById("shelterMap");
    if (!mapEl || typeof L === "undefined") return;

    const searchInput = document.getElementById("mapSearchInput");
    const searchBtn = document.getElementById("mapSearchBtn");
    const searchResults = document.getElementById("mapSearchResults");
    const addBtn = document.getElementById("addShelterBtn");
    const form = document.getElementById("shelterForm");
    const cancelBtn = document.getElementById("cancelShelterBtn");
    const listEl = document.getElementById("shelterList");
    const locationStatus = document.getElementById("locationStatus");

    // Default center: Gujarat, India
    const DEFAULT_CENTER = [22.5, 72.5];
    const DEFAULT_ZOOM = 7;

    const map = L.map("shelterMap").setView(DEFAULT_CENTER, DEFAULT_ZOOM);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    let pickMarker = null;
    const shelterMarkers = L.layerGroup().addTo(map);

    function loadSaved() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }

    let savedShelters = loadSaved();

    function setPickedLocation(lat, lng, label) {
        const latNum = Number(lat);
        const lngNum = Number(lng);
        if (isNaN(latNum) || isNaN(lngNum)) return;

        document.getElementById("shelterLat").value = latNum.toFixed(6);
        document.getElementById("shelterLng").value = lngNum.toFixed(6);
        document.getElementById("shelterAddress").value = label || (latNum.toFixed(5) + ", " + lngNum.toFixed(5));

        if (pickMarker) {
            pickMarker.setLatLng([latNum, lngNum]);
        } else {
            pickMarker = L.marker([latNum, lngNum], { draggable: true }).addTo(map);
            pickMarker.bindPopup("Selected shelter location (drag to adjust)").openPopup();
            pickMarker.on("dragend", function () {
                const pos = pickMarker.getLatLng();
                reverseGeocode(pos.lat, pos.lng);
            });
        }

        map.setView([latNum, lngNum], Math.max(map.getZoom(), 14));

        if (locationStatus) {
            locationStatus.textContent = "Location selected. You can drag the marker to fine-tune.";
            locationStatus.classList.remove("map-hint-warn");
            locationStatus.classList.add("map-hint-ok");
        }
    }

    // Click map to pick location
    map.on("click", function (e) {
        reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    function reverseGeocode(lat, lng) {
        setPickedLocation(lat, lng, lat.toFixed(5) + ", " + lng.toFixed(5));

        fetch(
            "https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=" +
                encodeURIComponent(lat) +
                "&lon=" +
                encodeURIComponent(lng),
            { headers: { Accept: "application/json" } }
        )
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                const name =
                    (data && (data.display_name || (data.name && data.name))) ||
                    lat.toFixed(5) + ", " + lng.toFixed(5);
                document.getElementById("shelterAddress").value = name;
                if (pickMarker) {
                    pickMarker.bindPopup(name).openPopup();
                }
            })
            .catch(function () {
                /* keep coordinates as label */
            });
    }

    function runSearch() {
        const q = (searchInput.value || "").trim();
        if (!q) {
            alert("Type a place name to search.");
            return;
        }

        searchResults.classList.remove("hidden");
        searchResults.innerHTML = "<p class=\"map-search-loading\">Searching…</p>";

        fetch(
            "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=" +
                encodeURIComponent(q),
            { headers: { Accept: "application/json" } }
        )
            .then(function (res) {
                return res.json();
            })
            .then(function (results) {
                if (!results || !results.length) {
                    searchResults.innerHTML = "<p class=\"map-search-empty\">No places found. Try another name.</p>";
                    return;
                }

                searchResults.innerHTML = "";
                results.forEach(function (item) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "map-search-item";
                    btn.textContent = item.display_name;
                    btn.addEventListener("click", function () {
                        setPickedLocation(item.lat, item.lon, item.display_name);
                        searchResults.classList.add("hidden");
                        searchResults.innerHTML = "";
                        // Open form if closed so user can save
                        if (form.classList.contains("hidden")) {
                            form.classList.remove("hidden");
                            addBtn.classList.add("hidden");
                        }
                    });
                    searchResults.appendChild(btn);
                });
            })
            .catch(function () {
                searchResults.innerHTML =
                    "<p class=\"map-search-empty\">Search failed. Check your internet connection.</p>";
            });
    }

    if (searchBtn) searchBtn.addEventListener("click", runSearch);
    if (searchInput) {
        searchInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                runSearch();
            }
        });
    }

    // Add form toggle
    if (addBtn && form) {
        addBtn.addEventListener("click", function () {
            form.classList.remove("hidden");
            addBtn.classList.add("hidden");
            document.getElementById("shelterName").focus();
            setTimeout(function () {
                map.invalidateSize();
            }, 100);
        });
    }

    if (cancelBtn && form && addBtn) {
        cancelBtn.addEventListener("click", function () {
            form.reset();
            form.classList.add("hidden");
            addBtn.classList.remove("hidden");
            document.getElementById("shelterLat").value = "";
            document.getElementById("shelterLng").value = "";
            if (locationStatus) {
                locationStatus.textContent = "No location selected yet. Search or click the map above.";
                locationStatus.classList.remove("map-hint-ok");
            }
        });
    }

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const name = document.getElementById("shelterName").value.trim();
            const capacity = parseInt(document.getElementById("shelterCapacity").value, 10);
            const beds = parseInt(document.getElementById("shelterBeds").value, 10);
            const status = document.getElementById("shelterStatus").value;
            const address = document.getElementById("shelterAddress").value.trim();
            const lat = document.getElementById("shelterLat").value;
            const lng = document.getElementById("shelterLng").value;

            if (!name || isNaN(capacity) || isNaN(beds) || !address) {
                alert("Please fill in all fields.");
                return;
            }
            if (!lat || !lng) {
                alert("Please choose a location on the map (search or click the map).");
                return;
            }

            const shelter = {
                id: Date.now().toString(),
                name: name,
                capacity: capacity,
                beds: beds,
                status: status,
                address: address,
                lat: parseFloat(lat),
                lng: parseFloat(lng)
            };

            savedShelters.push(shelter);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedShelters));

            appendShelterCard(shelter);
            addShelterMarker(shelter);
            updateStats();

            form.reset();
            document.getElementById("shelterLat").value = "";
            document.getElementById("shelterLng").value = "";
            form.classList.add("hidden");
            addBtn.classList.remove("hidden");
            if (locationStatus) {
                locationStatus.textContent = "No location selected yet. Search or click the map above.";
                locationStatus.classList.remove("map-hint-ok");
            }

            alert("Shelter added successfully!");
        });
    }

    function statusClass(status) {
        if (status === "Open") return "high";
        if (status === "Full") return "medium";
        return "";
    }

    function appendShelterCard(shelter) {
        const item = document.createElement("div");
        item.className = "item";
        item.dataset.id = shelter.id;
        item.dataset.lat = shelter.lat;
        item.dataset.lng = shelter.lng;

        item.innerHTML =
            "<h3>" +
            escapeHtml(shelter.name) +
            "</h3>" +
            "<p>Location: " +
            escapeHtml(shelter.address) +
            "</p>" +
            "<p>Capacity: " +
            shelter.capacity +
            " People</p>" +
            "<p>Available Beds: " +
            shelter.beds +
            "</p>" +
            "<p class=\"" +
            statusClass(shelter.status) +
            "\">Status: " +
            escapeHtml(shelter.status) +
            "</p>" +
            "<p class=\"coords\">Coords: " +
            shelter.lat.toFixed(5) +
            ", " +
            shelter.lng.toFixed(5) +
            "</p>" +
            "<button type=\"button\" class=\"delete-volunteer-btn delete-shelter-btn\">Delete</button>";

        item.querySelector(".delete-shelter-btn").addEventListener("click", function () {
            if (!confirm("Delete this shelter?")) return;
            savedShelters = savedShelters.filter(function (s) {
                return s.id !== shelter.id;
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedShelters));
            item.remove();
            refreshMarkers();
            updateStats();
        });

        // Click card to focus map
        item.addEventListener("click", function (ev) {
            if (ev.target.closest("button")) return;
            map.setView([shelter.lat, shelter.lng], 15);
        });

        listEl.appendChild(item);
    }

    function escapeHtml(text) {
        const d = document.createElement("div");
        d.textContent = text;
        return d.innerHTML;
    }

    function addShelterMarker(shelter) {
        const m = L.marker([shelter.lat, shelter.lng]).addTo(shelterMarkers);
        m.bindPopup(
            "<strong>" +
                escapeHtml(shelter.name) +
                "</strong><br>" +
                escapeHtml(shelter.address) +
                "<br>Status: " +
                escapeHtml(shelter.status)
        );
    }

    function refreshMarkers() {
        shelterMarkers.clearLayers();

        // Default sample shelters on the page
        listEl.querySelectorAll(".item[data-default='1']").forEach(function (el) {
            const lat = parseFloat(el.dataset.lat);
            const lng = parseFloat(el.dataset.lng);
            const title = el.querySelector("h3");
            if (!isNaN(lat) && !isNaN(lng)) {
                const m = L.marker([lat, lng]).addTo(shelterMarkers);
                m.bindPopup(title ? title.textContent : "Shelter");
            }
        });

        savedShelters.forEach(addShelterMarker);
    }

    function updateStats() {
        const defaults = listEl.querySelectorAll(".item[data-default='1']");
        const total = defaults.length + savedShelters.length;

        let open = 0;
        let capacity = 0;
        let beds = 0;

        defaults.forEach(function (el) {
            const text = el.innerText;
            if (text.indexOf("Status: Open") !== -1) open++;
            const capMatch = text.match(/Capacity:\s*(\d+)/);
            const bedMatch = text.match(/Available Beds:\s*(\d+)/);
            if (capMatch) capacity += parseInt(capMatch[1], 10);
            if (bedMatch) beds += parseInt(bedMatch[1], 10);
        });

        savedShelters.forEach(function (s) {
            if (s.status === "Open") open++;
            capacity += Number(s.capacity) || 0;
            beds += Number(s.beds) || 0;
        });

        setText("statTotalShelters", String(total).padStart(2, "0"));
        setText("statOpenShelters", String(open).padStart(2, "0"));
        setText("statTotalCapacity", capacity);
        setText("statAvailableBeds", beds);
    }

    function setText(id, val) {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    }

    // Render saved shelters from previous visits
    savedShelters.forEach(function (s) {
        appendShelterCard(s);
    });
    refreshMarkers();
    updateStats();

    // Fix map size after layout
    setTimeout(function () {
        map.invalidateSize();
    }, 200);
});
