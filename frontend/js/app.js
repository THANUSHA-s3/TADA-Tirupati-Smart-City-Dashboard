
document.addEventListener("DOMContentLoaded", function () {

    console.log("TADA Smart City started");

    const API_BASE = "http://localhost:5000/api";

    // Safely display text in the dashboard
    function addText(parent, label, value) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ": ";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(
            value === null || value === undefined || value === ""
                ? "Not available"
                : String(value)
        ));

        parent.appendChild(p);
    }

    function formatDate(value) {
        return value
            ? new Date(value).toLocaleString("en-IN")
            : "Not updated";
    }

    function showMessage(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) element.textContent = message;
    }

    // Supports both { success: true, data: ... } and direct data responses
    function getData(result) {
        return result && result.data !== undefined
            ? result.data
            : result;
    }

    async function fetchAPI(endpoint) {
        const response = await fetch(`${API_BASE}/${endpoint}`);

        if (!response.ok) {
            throw new Error(`${endpoint} API failed (${response.status})`);
        }

        const result = await response.json();

        if (result.success === false) {
            throw new Error(result.message || "Unable to load information");
        }

        return getData(result);
    }

    // ================================
    // 1. DARSHAN INFORMATION
    // ================================

    async function loadDarshanData() {
        const display = document.getElementById("darshan-live-data");
        if (!display) return;

        try {
            const data = await fetchAPI("darshan");

            display.replaceChildren();

            if (!data || typeof data !== "object") {
                display.textContent = "No Darshan information available.";
                return;
            }

            addText(display, "Temple", data.temple);
            addText(display, "Status", data.status);
            addText(
                display,
                "Waiting Time",
                data.waitingTime != null
                    ? `${data.waitingTime} minutes`
                    : "Not available"
            );
            addText(display, "Queue Status", data.queueStatus);
            addText(display, "Source", data.source);
            addText(display, "Last Updated", formatDate(data.lastUpdated));

            console.log("Darshan information refreshed.");

        } catch (error) {
            console.error("Darshan API Error:", error);
            display.textContent = "Unable to load Darshan information.";
        }
    }

    // ================================
    // 2. TRAFFIC INFORMATION
    // ================================

    async function loadTrafficData() {
        const display = document.getElementById("traffic-live-data");
        if (!display) return;

        try {
            const data = await fetchAPI("traffic");

            display.replaceChildren();

            if (!data || typeof data !== "object") {
                display.textContent = "No traffic information available.";
                return;
            }

            addText(display, "Route", data.route);
            addText(display, "Traffic Status", data.trafficStatus);
            addText(
                display,
                "Travel Time",
                data.travelTime != null
                    ? `${data.travelTime} minutes`
                    : "Not available"
            );
            addText(display, "Source", data.source);
            addText(display, "Last Updated", formatDate(data.lastUpdated));

            console.log("Traffic information refreshed.");

        } catch (error) {
            console.error("Traffic API Error:", error);
            display.textContent = "Unable to load traffic information.";
        }
    }

    // ================================
    // 3. BUS INFORMATION
    // ================================

    async function loadBusData() {
        const display = document.getElementById("bus-live-data");
        if (!display) return;

        try {
            const data = await fetchAPI("bus");

            display.replaceChildren();

            if (!data || typeof data !== "object") {
                display.textContent = "No bus information available.";
                return;
            }

            addText(display, "Route", data.route);
            addText(display, "Bus Status", data.busStatus);
            addText(display, "Next Bus", data.nextBus);
            addText(display, "Source", data.source);
            addText(display, "Last Updated", formatDate(data.lastUpdated));

            console.log("Bus information refreshed.");

        } catch (error) {
            console.error("Bus API Error:", error);
            display.textContent = "Unable to load bus information.";
        }
    }

    // ================================
    // 4. HOSPITAL INFORMATION
    // ================================

    async function loadHospitalData() {
        const display = document.getElementById("hospital-live-data");
        if (!display) return;

        try {
            const data = await fetchAPI("hospitals");

            display.replaceChildren();

            // Supports the existing { hospitals: [...] } response
            // and a direct array response.
            const hospitals = Array.isArray(data)
                ? data
                : data && Array.isArray(data.hospitals)
                    ? data.hospitals
                    : [];

            if (hospitals.length === 0) {
                display.textContent = "No hospital information available.";
                return;
            }

            hospitals.forEach(hospital => {
                const section = document.createElement("div");
                section.className = "hospital-item";

                const heading = document.createElement("h4");
                heading.textContent = hospital.name || "Hospital";
                section.appendChild(heading);

                addText(section, "Location", hospital.location);
                addText(section, "Type", hospital.type);
                addText(
                    section,
                    "Emergency Number",
                    hospital.emergencyNumber || "108"
                );
                addText(section, "Source", hospital.source);
                addText(
                    section,
                    "Last Updated",
                    formatDate(hospital.lastUpdated)
                );

                display.appendChild(section);
            });

            console.log("Hospital information refreshed.");

        } catch (error) {
            console.error("Hospital API Error:", error);
            display.textContent = "Unable to load hospital information.";
        }
    }

    // ================================
    // 5. INTERACTIVE MAP
    // ================================

    const map = L.map("map").setView([13.6288, 79.4192], 11);

   

L.tileLayer(
    "https://a.tile.openstreetmap.de/{z}/{x}/{y}.png",
    {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }
).addTo(map);



    let markers = [];

    function getMarkerColor(category) {
        const colors = {
            Tourism: "green",
            Transport: "blue",
            Healthcare: "red",
            Infrastructure: "orange"
        };

        return colors[category] || "gray";
    }

    function showLocationDetails(place, marker) {
        const details = document.getElementById("location-details");
        if (!details) return;

        details.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = place.name;
        details.appendChild(heading);

        addText(details, "Category", place.category);
        addText(details, "Description", place.description);
        addText(details, "Latitude", place.lat);
        addText(details, "Longitude", place.lng);

        const link = document.createElement("a");
        link.href = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Get Directions";

        details.appendChild(link);

        marker.openPopup();
    }

    async function loadMapLocations() {
        try {
           const response = await fetch(`${API_BASE}/locations`);

if (!response.ok) {
    throw new Error("Unable to fetch MongoDB locations");
}

const result = await response.json();

const locationsData = result.data ?? result;
const locationsArray = Array.isArray(locationsData)
    ? locationsData
    : locationsData.data;

if (!Array.isArray(locationsArray)) {
    throw new Error("Invalid locations data");
}

const locations = locationsArray.map(place => ({
                name: place.name,
                category: place.category,
                description: place.description,
                lat: Number(place.latitude),
                lng: Number(place.longitude)
            }));

            console.log("MongoDB locations loaded:", locations.length);

            markers = [];

            locations.forEach(place => {
                if (
                    !Number.isFinite(place.lat) ||
                    !Number.isFinite(place.lng)
                ) {
                    console.warn("Invalid coordinates:", place.name);
                    return;
                }

                const navigationURL =
                    `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;

                const color = getMarkerColor(place.category);

                const marker = L.circleMarker(
                    [place.lat, place.lng],
                    {
                        radius: 9,
                        color: color,
                        fillColor: color,
                        fillOpacity: 0.85,
                        weight: 2
                    }
                ).addTo(map);

                const popup = document.createElement("div");
                popup.className = "location-popup";

                const title = document.createElement("h3");
                title.textContent = place.name;

                const category = document.createElement("p");
                category.textContent = `Category: ${place.category}`;

                const description = document.createElement("p");
                description.textContent = place.description || "";

                const link = document.createElement("a");
                link.href = navigationURL;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Get Directions";

                popup.append(title, category, description, link);
                marker.bindPopup(popup);

                marker.on("click", function () {
                    showLocationDetails(place, marker);
                });

                markers.push({ place, marker });
            });

            if (markers.length > 0) {
                const bounds = L.latLngBounds(
                    markers.map(item => [
                        item.place.lat,
                        item.place.lng
                    ])
                );

                map.fitBounds(bounds, { padding: [30, 30] });
            }

            console.log("MongoDB map markers added.");

            // Category filters
            const filterButtons =
                document.querySelectorAll(".filter-btn");

            filterButtons.forEach(button => {
                button.addEventListener("click", function () {
                    const selectedCategory = this.dataset.category;

                    filterButtons.forEach(btn =>
                        btn.classList.remove("active")
                    );

                    this.classList.add("active");

                    const visibleMarkers = [];

                    markers.forEach(item => {
                        const show =
                            selectedCategory === "All" ||
                            item.place.category === selectedCategory;

                        if (show) {
                            item.marker.addTo(map);
                            visibleMarkers.push(item.marker);
                        } else {
                            map.removeLayer(item.marker);
                        }
                    });

                    if (visibleMarkers.length > 0) {
                        map.fitBounds(
                            L.featureGroup(visibleMarkers).getBounds(),
                            { padding: [40, 40] }
                        );
                    }

                    showMessage(
                        "search-message",
                        selectedCategory === "All"
                            ? "Showing all locations."
                            : `Showing ${selectedCategory} locations.`
                    );
                });
            });

            // Location search
            const searchInput =
                document.getElementById("location-search");

            const searchButton =
                document.getElementById("search-location");

            const searchMessage =
                document.getElementById("search-message");

            function searchMapLocation() {
                const query = searchInput.value.trim().toLowerCase();

                if (!query) {
                    searchMessage.textContent =
                        "Please enter a location name.";
                    return;
                }

                const item = markers.find(entry =>
                    entry.place.name.toLowerCase().includes(query)
                );

                if (!item) {
                    searchMessage.textContent =
                        "Location not found. Try another name.";
                    return;
                }

                filterButtons.forEach(btn =>
                    btn.classList.remove("active")
                );

                const allButton =
                    document.querySelector('[data-category="All"]');

                if (allButton) allButton.classList.add("active");

                markers.forEach(entry => entry.marker.addTo(map));

                map.setView(
                    [item.place.lat, item.place.lng],
                    15
                );

                item.marker.openPopup();

                showLocationDetails(item.place, item.marker);

                searchMessage.textContent =
                    `Found: ${item.place.name}`;
            }

            if (searchButton && searchInput && searchMessage) {
                searchButton.addEventListener(
                    "click",
                    searchMapLocation
                );

                searchInput.addEventListener("keydown", event => {
                    if (event.key === "Enter") {
                        searchMapLocation();
                    }
                });
            }

        } catch (error) {
            console.error("MongoDB Locations Error:", error);
            showMessage(
                "search-message",
                "Unable to load locations. Please check the backend."
            );
        }
    }

    // ================================
    // 6. LIVE DATE AND TIME
    // ================================

    function updateDashboardClock() {
        const now = new Date();

        const timeElement =
            document.getElementById("current-time");

        const dateElement =
            document.getElementById("current-date");

        if (timeElement) {
            timeElement.textContent = now.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
                timeZone: "Asia/Kolkata"
            });
        }

        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "Asia/Kolkata"
            });
        }
    }

    // ================================
    // 7. BACKEND HEALTH CHECK
    // ================================

    async function checkBackend() {
        try {
            const response = await fetch(`${API_BASE}/health`);
            const result = await response.json();

            console.log("Backend Connection:", result.message);
        } catch (error) {
            console.error("Backend Connection Failed:", error);
        }
    }

    // ================================
    // 8. START DASHBOARD
    // ================================

    loadDarshanData();
    loadTrafficData();
    loadBusData();
    loadHospitalData();
    loadMapLocations();

    updateDashboardClock();
    checkBackend();

    // Refresh dashboard information every 30 seconds
    setInterval(loadDarshanData, 30000);
    setInterval(loadTrafficData, 30000);
    setInterval(loadBusData, 30000);
    setInterval(loadHospitalData, 30000);
    setInterval(updateDashboardClock, 1000);

});
