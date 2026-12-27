$(document).ready(function () {

    "use strict";

    // ==========================================
    // 1. CONFIGURATION
    // ==========================================

    const SERVER_URL = "https://borderguardfuzz.github.io/bordernav";
    const LOCKOUT_COOKIE = "fieldmap_lockout";
    const LOCKOUT_DURATION = 5 * 60 * 1000;
    const DESKTOP_WIDTH = 800;
    const BIN_FORMAT = "FIELDMAP_BIN_V1";

    // ==========================================
    // 2. APPLICATION VARIABLES
    // ==========================================

    let fileMode = null;
    let adminMode = false;

    let binBuffer = null;
    let binData = [];

    let binProfile = {
        owner: "",
        rank: "",
        badge: "",
        servingLocation: ""
    };

    let adminData = emptyAdminData();

    let selectedPoiId = null;
    let editingPoiId = null;

    let map = null;
    let markers = {};

    let temporaryPoiMarker = null;
    let placingNewPoi = false;

    let gpsPosition = null;
    let gpsMarker = null;

    let routeLayer = null;
    let currentRoute = null;
    let routeInstructions = [];
    let navigationActive = false;

    let lockoutTimer = null;
    let serverTimer = null;
    let dataTimer = null;

    // ==========================================
    // 3. CORE FUNCTIONS
    // ==========================================

    // FUNCTION 1
    // Create an empty administrator database.

    function emptyAdminData() {

        return {
            trusted: false,
            owner: "",
            rank: "",
            badge: "",
            servingLocation: "",
            pois: []
        };

    }


    // FUNCTION 2
    // Calculate remaining lockout time.

    function getLockoutRemaining() {

        const match = document.cookie.match(
            /(?:^|;\s*)fieldmap_lockout=(\d+)/
        );

        if (!match) {
            return 0;
        }

        return Math.max(
            0,
            Number(match[1]) - Date.now()
        );

    }


    // FUNCTION 3
    // Update file selection status.

    function updateFileStatus() {

        const remaining = getLockoutRemaining();

        if (remaining > 0) {

            $("#loadButton").prop("disabled", true);

            return;

        }

        if (fileMode === "bin") {

            $("#fileStatus").text(
                "BIN kiválasztva - Normál jogú mód"
            );

        } else if (fileMode === "json") {

            $("#fileStatus").text(
                "JSON kiválasztva - Adminisztrátor"
            );

        } else {

            $("#fileStatus").text(
                "Várakozás a kliensre."
            );

        }

        $("#loadButton").prop(
            "disabled",
            !fileMode
        );

    }


    // FUNCTION 4
    // Reset the current file selection.

    function resetFileSelection() {

        fileMode = null;
        adminMode = false;

        binBuffer = null;
        binData = [];

        binProfile = {
            owner: "",
            rank: "",
            badge: "",
            servingLocation: ""
        };

        adminData = emptyAdminData();

        selectedPoiId = null;
        editingPoiId = null;

        updateFileStatus();

    }


    // FUNCTION 5
    // Completely clear the loaded database.

    function clearLoadedDatabase() {

        fileMode = null;
        adminMode = false;

        binBuffer = null;
        binData = [];

        binProfile = {
            owner: "",
            rank: "",
            badge: "",
            servingLocation: ""
        };

        adminData = emptyAdminData();

        selectedPoiId = null;
        editingPoiId = null;

        placingNewPoi = false;

        $("#binFile").val("");
        $("#jsonFile").val("");

        updateFileStatus();

    }

    // CONTINUED IN PART 2

        // ==========================================
    // PART 2 — SECURITY AND VALIDATION
    // ==========================================


    // FUNCTION 6
    // Activate temporary file access lockout.

    function activateLockout() {

        const expires = Date.now() + LOCKOUT_DURATION;

        document.cookie =
            LOCKOUT_COOKIE + "=" + expires +
            "; max-age=300; path=/; SameSite=Strict; Secure";

        resetFileSelection();

        $("#binFile, #jsonFile").prop("disabled", true);
        $("#loadButton").prop("disabled", true);

        startLockoutCountdown();

        $("#fileStatus").text(
            "Hozzáférés megtagadva (server response: client file malformed or illegal): 5:00"
        );

    }


    // FUNCTION 7
    // Display and manage the lockout countdown.

    function startLockoutCountdown() {

        if (lockoutTimer) {

            clearInterval(lockoutTimer);

            lockoutTimer = null;

        }

        function updateCountdown() {

            const remaining = getLockoutRemaining();

            if (remaining <= 0) {

                clearInterval(lockoutTimer);

                lockoutTimer = null;

                document.cookie =
                    LOCKOUT_COOKIE +
                    "=; max-age=0; path=/; SameSite=Strict; Secure";

                $("#binFile, #jsonFile").prop(
                    "disabled",
                    false
                );

                updateFileStatus();

                return;

            }

            const seconds = Math.ceil(remaining / 1000);

            const minutes = Math.floor(seconds / 60);

            const remainder = seconds % 60;

            $("#fileStatus").text(
                "Hozzáférés megtagadva (server response: client file malformed or illegal): " +
                minutes + ":" +
                String(remainder).padStart(2, "0")
            );

        }

        updateCountdown();

        if (getLockoutRemaining() > 0) {

            lockoutTimer = setInterval(
                updateCountdown,
                1000
            );

        }

    }

    // Check whether a previous lockout is active.

    function checkExistingLockout() {

        if (getLockoutRemaining() <= 0) {

            return false;

        }

        $("#binFile, #jsonFile").prop(
            "disabled",
            true
        );

        $("#loadButton").prop(
            "disabled",
            true
        );

        startLockoutCountdown();

        return true;

    }

    // Validate individual POI objects.

    function validatePoi(poi) {

        if (
            !poi ||
            typeof poi !== "object" ||
            Array.isArray(poi)
        ) {

            return false;

        }

        const lat = Number(poi.lat);

        const lng = Number(poi.lng);

        return (

            typeof poi.name === "string" &&

            poi.name.trim().length > 0 &&

            Number.isFinite(lat) &&

            Number.isFinite(lng) &&

            lat >= -90 &&

            lat <= 90 &&

            lng >= -180 &&

            lng <= 180

        );

    }

    // Validate and normalize a POI database.

    function normalizePois(pois, source) {

        if (!Array.isArray(pois)) {

            throw new Error(
                "Hibás adatbázis.."
            );

        }

        return pois.map(function (poi, index) {

            if (!validatePoi(poi)) {

                throw new Error(
                    "Hibás TP a(z) " +
                    (index + 1) +
                    ". pozícióban"
                );

            }

            return {

                ...poi,

                id: String(
                    poi.id ||
                    source.toUpperCase() + "-" + index
                ),

                lat: Number(poi.lat),

                lng: Number(poi.lng),

                source: source,

                editable: source === "json"

            };

        });

    }

    // Decode and validate BIN database.

    function decodeBinPois(buffer) {

        const decoder = new TextDecoder("utf-8");

        const parsed = JSON.parse(
            decoder.decode(buffer)
        );

        if (
            parsed.format !== BIN_FORMAT ||
            parsed.version !== 1 ||
            !Array.isArray(parsed.pois)
        ) {

            throw new Error(
                "Invalid or unsupported BIN database."
            );

        }

        binProfile = {

            owner: String(parsed.owner || ""),

            rank: String(parsed.rank || ""),

            badge: String(parsed.badge || ""),

            servingLocation: String(
                parsed.servingLocation || ""
            )

        };

        return normalizePois(
            parsed.pois,
            "bin"
        );

    }

    // Return POIs from the active database.

    function getAllPois() {

        return adminMode
            ? adminData.pois
            : binData;

    }

    // Safely escape HTML content.

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            function (char) {

                return {

                    "&": "&amp;",

                    "<": "&lt;",

                    ">": "&gt;",

                    '"': "&quot;",

                    "'": "&#39;"

                }[char];

            }
        );

    }

    // Initialize Leaflet map.

    function initializeMap() {

        if (map) {

            map.remove();

            map = null;

        }

        markers = {};

        map = L.map("map", {

            zoomControl: false,

            preferCanvas: true

        }).setView([46.8, 19.0], 7);

        L.tileLayer(

            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

            {

                attribution:
                    '&copy; OpenStreetMap contributors',

                maxZoom: 19,

                minZoom: 3

            }

        ).addTo(map);


        // Map click handler for adding POIs.

        map.on("click", function (event) {

            if (!placingNewPoi || !adminMode) {

                return;

            }

            placingNewPoi = false;

            openPoiEditor({

                lat: event.latlng.lat,

                lng: event.latlng.lng

            });

        });

        renderMarkers();

    }

    // Render all database markers.

    function renderMarkers() {

        if (!map) {

            return;

        }

        // Remove existing markers.

        Object.values(markers).forEach(
            function (marker) {

                map.removeLayer(marker);

            }
        );

        markers = {};


        // Create markers for valid POIs.

        getAllPois().forEach(function (poi) {

            if (!validatePoi(poi)) {

                return;

            }

            const marker = L.marker(

                [
                    Number(poi.lat),
                    Number(poi.lng)
                ],

                {
                    draggable: adminMode
                }

            ).addTo(map);


            // Create popup.

            const popup = `

                <div class="poi-popup">

                    <strong>
                        ${escapeHTML(poi.name)}
                    </strong>

                    <p>
                        ${escapeHTML(poi.description || "")}
                    </p>

                    <small>
                        Szektor:
                        ${escapeHTML(poi.sector || "-")}
                    </small>

                    <br>

                    <small>
                        Elhelyezkedés:
                        ${escapeHTML(poi.category || "-")}
                    </small>

                </div>

            `;

            marker.bindPopup(popup);


            // Marker selection.

            marker.on("click", function () {

                selectedPoiId = poi.id;

                renderPois();

            });


            // Update editable POI coordinates.

            if (adminMode) {

                marker.on("dragend", function () {

                    const position = marker.getLatLng();

                    const target = adminData.pois.find(
                        function (item) {

                            return item.id === poi.id;

                        }
                    );

                    if (!target) {

                        return;

                    }

                    target.lat = Number(
                        position.lat.toFixed(6)
                    );

                    target.lng = Number(
                        position.lng.toFixed(6)
                    );

                    $("#locationMessage").text(
                        "TP pozíció frissítve."
                    );

                });

            }

            markers[poi.id] = marker;

        });

    }

    // Automatically fit map to all POIs.

    function fitAllPois() {

        if (!map) {

            return;

        }

        const positions = getAllPois()

            .filter(validatePoi)

            .map(function (poi) {

                return [

                    Number(poi.lat),

                    Number(poi.lng)

                ];

            });


        if (positions.length === 1) {

            map.setView(positions[0], 14);

        } else if (positions.length > 1) {

            map.fitBounds(

                L.latLngBounds(positions),

                {

                    padding: [40, 40],

                    maxZoom: 14

                }

            );

        }

    }

    // Refresh all map and POI interface elements.

    function refreshMap() {

        renderMarkers();

        renderPois();

        populateFilters();

    }

    // Update administrator or BIN profile.

    function updateProfile() {

        const profile = adminMode
            ? adminData
            : binProfile;

        $("#ownerName").text(
            profile.owner || "Unknown"
        );

        $("#ownerRank").text(
            profile.rank || "Unknown"
        );

        $("#badgeNumber").text(
            profile.badge || "-"
        );

        $("#servingLocation").text(
            profile.servingLocation || "-"
        );

    }

    // Populate sector and category filters.

    function populateFilters() {

        const allPois = getAllPois();

        const sectors = [

            ...new Set(

                allPois

                    .map(function (poi) {

                        return poi.sector;

                    })

                    .filter(Boolean)

            )

        ];

        const categories = [

            ...new Set(

                allPois

                    .map(function (poi) {

                        return poi.category;

                    })

                    .filter(Boolean)

            )

        ];


        // kurva anyád.

        $("#sectorFilter")
            .find("option:not(:first)")
            .remove();

        $("#categoryFilter")
            .find("option:not(:first)")
            .remove();


        // Add sectors.

        sectors.forEach(function (sector) {

            $("#sectorFilter").append(

                $("<option>")

                    .val(sector)

                    .text(sector)

            );

        });


        // Add categories.

        categories.forEach(function (category) {

            $("#categoryFilter").append(

                $("<option>")

                    .val(category)

                    .text(category)

            );

        });

    }

    // Render searchable and filterable POI list.

    function renderPois() {

        const search = (

            $("#poiSearch").val() || ""

        ).toLowerCase().trim();

        const sector = $("#sectorFilter").val();

        const category = $("#categoryFilter").val();

        const poiList = $("#poiList");

        poiList.empty();


        getAllPois().forEach(function (poi) {

            const searchable = [

                poi.name,

                poi.description,

                poi.sector,

                poi.category

            ].join(" ").toLowerCase();


            // Search filter.

            if (
                search &&
                !searchable.includes(search)
            ) {

                return;

            }


            // Sector filter.

            if (
                sector &&
                poi.sector !== sector
            ) {

                return;

            }


            // Category filter.

            if (
                category &&
                poi.category !== category
            ) {

                return;

            }


            // Create POI list item.

            const item = $("<div>", {

                class: "poi-item"

            });


            if (selectedPoiId === poi.id) {

                item.addClass("selected");

            }


            item.append(

                $("<strong>").text(

                    poi.name || "Névtelen TP"

                )

            );


            item.append(

                $("<small>").text(

                    [

                        poi.sector || "Nincs szektor",

                        poi.category || "Nincs elhelyezkedés"

                    ].join(" · ")

                )

            );


            item.append(

                $("<small>").text(

                    adminMode

                        ? "JSON - Szerkeszthető"

                        : "BIN - Normál jogú mód"

                )

            );


            // Select POI.

            item.on("click", function () {

                selectedPoiId = poi.id;

                const marker = markers[poi.id];

                if (marker && map) {

                    map.setView(

                        marker.getLatLng(),

                        15

                    );

                    marker.openPopup();

                }

                renderPois();

            });


            poiList.append(item);

        });


        // Empty database message.

        if (poiList.children().length === 0) {

            poiList.append(

                $("<div>", {

                    class: "empty-pois",

                    text: "Nincs TP."

                })

            );

        }

    }

    // Open the POI editor and create temporary marker.

    function openPoiEditor(poi) {

        if (!adminMode || !map) {

            return;

        }

        editingPoiId = poi && poi.id
            ? poi.id
            : "NEW";


        // Remove previous temporary marker.

        if (temporaryPoiMarker) {

            map.removeLayer(temporaryPoiMarker);

            temporaryPoiMarker = null;

        }


        const lat = Number(poi.lat);

        const lng = Number(poi.lng);


        // Validate coordinates.

        if (

            !Number.isFinite(lat) ||

            !Number.isFinite(lng) ||

            lat < -90 ||

            lat > 90 ||

            lng < -180 ||

            lng > 180

        ) {

            alert("Hibás TP koordináták.");

            editingPoiId = null;

            return;

        }


        // Create temporary draggable marker.

        temporaryPoiMarker = L.marker(

            [lat, lng],

            {

                draggable: true,

                autoPan: true,

                title: "Húzd a tűt beállításához"

            }

        ).addTo(map);


        temporaryPoiMarker.bindPopup(

            "Húzd a tűt a pozíció beállításához."

        ).openPopup();


        // Update coordinates when marker moves.

        temporaryPoiMarker.on("drag", function (event) {

            const position = event.target.getLatLng();

            $("#poiLat").val(

                position.lat.toFixed(6)

            );

            $("#poiLng").val(

                position.lng.toFixed(6)

            );

        });


        // Populate editor fields.

        $("#modalTitle").text(

            editingPoiId === "NEW"

                ? "TP hozzáadása"

                : "TP szerkesztése"

        );

        $("#poiName").val(poi.name || "");

        $("#poiDescription").val(
            poi.description || ""
        );

        $("#poiSector").val(
            poi.sector || ""
        );

        $("#poiCategory").val(
            poi.category || ""
        );

        $("#poiLat").val(lat.toFixed(6));

        $("#poiLng").val(lng.toFixed(6));


        $("#locationMessage").text(

            "Húzd az ideiglenes tűt a pozíció beállításához."

        );


        $("#poiModal").removeClass("hidden");

        map.setView([lat, lng], 16);

    }

    // Get currently selected POI.

    function getSelectedPoi() {

        return getAllPois().find(function (poi) {

            return poi.id === selectedPoiId;

        }) || null;

    }

    // Display navigation panel.

    function showNavigation() {

        $("#navigationPanel").show();

        $("#showNavigation").hide();

        navigationActive = true;

    }

    // Hide navigation panel.

    function hideNavigation() {

        $("#navigationPanel").hide();

        $("#showNavigation").show();

        navigationActive = false;

    }

    // Convert routing maneuvers into readable instructions.

    function getManeuverText(maneuver) {

        if (!maneuver) {

            return "Continue";

        }

        const actions = {

            depart: "Indulás",

            arrive: "Érkezés a célponthoz",

            turn: "Fordulás",

            "new name": "Folytatás",

            continue: "Folytatás",

            merge: "Besorolás",

            "on ramp": "Take the Emelkedő",

            "off ramp": "Lejtő",

            fork: "placeholder.naviForkMessage",

            "end of road": "Út vége",

            roundabout: "Körforgalom",

            rotary: "placeholder.naviRotaryMessage",

            "roundabout turn": "A körforgalomban fordulj",

            notification: "Folytatás"

        };


        const type = maneuver.type || "continue";

        let instruction = actions[type] || "Continue";


        if (maneuver.modifier) {

            instruction += " " + maneuver.modifier;

        }

        return instruction;

    }

    // Calculate and display route to selected POI.

    async function calculateRoute() {

        const poi = getSelectedPoi();

        if (!poi) {

            alert("Válassz ki egy TP-t.");

            return;

        }

        if (!gpsPosition) {

            alert("Nincs GPS pozíció.");

            return;

        }

        const destination = [

            Number(poi.lng),

            Number(poi.lat)

        ];

        const origin = [

            Number(gpsPosition[1]),

            Number(gpsPosition[0])

        ];


        if (

            !destination.every(Number.isFinite) ||

            !origin.every(Number.isFinite)

        ) {

            alert("Érvénytelen koordináták.");

            return;

        }


        $("#routeSummary").text("Útvonal számítás...");

        $("#routeInstructions").empty();

        showNavigation();


        const url =

            "https://router.project-osrm.org/route/v1/driving/" +

            origin.join(",") + ";" +

            destination.join(",") +

            "?overview=full&geometries=geojson&steps=true";


        try {

            const response = await fetch(url);

            if (!response.ok) {

                throw new Error(
                    "Szerverhiba."
                );

            }

            const data = await response.json();


            if (

                data.code !== "Ok" ||

                !data.routes ||

                !data.routes.length

            ) {

                throw new Error("Nincs elérhető útvonal.");

            }


            const route = data.routes[0];

            currentRoute = route;

            routeInstructions = [];


            // Remove previous route.

            if (routeLayer && map) {

                map.removeLayer(routeLayer);

                routeLayer = null;

            }


            // Draw new route.

            routeLayer = L.geoJSON(

                route.geometry,

                {

                    style: {

                        color: "#2563eb",

                        weight: 6,

                        opacity: 0.85

                    }

                }

            ).addTo(map);


            map.fitBounds(

                routeLayer.getBounds(),

                {

                    padding: [50, 50]

                }

            );


            // Calculate distance and duration.

            const distanceKm = (

                route.distance / 1000

            ).toFixed(2);

            const durationMinutes = Math.ceil(

                route.duration / 60

            );


            $("#routeSummary").text(

                "Úti cél: " + poi.name +

                " | Távolság: " + distanceKm + " km" +

                " | ETA: " +

                durationMinutes + " perc"

            );


            // Collect navigation instructions.

            route.legs.forEach(function (leg) {

                leg.steps.forEach(function (step) {

                    routeInstructions.push({

                        instruction: getManeuverText(

                            step.maneuver

                        ),

                        road: step.name || "",

                        distance: step.distance

                    });

                });

            });


            // Display instructions.

            $("#routeInstructions").empty();

            routeInstructions.forEach(

                function (step, index) {

                    const item = $("<div>", {

                        class: "route-instruction"

                    });

                    const road = step.road

                        ? " · " + step.road

                        : "";

                    item.text(

                        (index + 1) + ". " +

                        step.instruction +

                        road +

                        " (" +

                        Math.round(step.distance) +

                        " m)"

                    );

                    $("#routeInstructions").append(item);

                }

            );


        } catch (error) {

            $("#routeSummary").text(

                "Útvonal hiba: " + error.message

            );

        }

    }

    // Change visual connection status.

    function setStatus(selector, status) {

        const allowedStatuses = [

            "green",

            "yellow",

            "red"

        ];

        if (!allowedStatuses.includes(status)) {

            return;

        }

        $(selector)

            .removeClass(

                "status-green status-yellow status-red"

            )

            .addClass(

                "status-" + status

            );

    }

    // Request current GPS position.

    function requestGPS() {

        if (!navigator.geolocation) {

            setStatus("#gpsStatus", "red");

            $("#locationMessage").text(

                "GPS hiba."

            );

            return;

        }


        setStatus("#gpsStatus", "yellow");

        $("#locationMessage").text(

            "Várakozás GPS-re."

        );


        navigator.geolocation.getCurrentPosition(

            function (position) {

                gpsPosition = [

                    position.coords.latitude,

                    position.coords.longitude

                ];


                setStatus("#gpsStatus", "green");

                $("#locationMessage").text(

                    "GPS engedélyezve - Pontosság: " +

                    Math.round(position.coords.accuracy) +

                    " m"

                );


                // Remove previous GPS marker.

                if (gpsMarker && map) {

                    map.removeLayer(gpsMarker);

                }


                if (!map) {

                    return;

                }


                // Create GPS marker.

                gpsMarker = L.circleMarker(

                    gpsPosition,

                    {

                        radius: 9,

                        color: "#ffffff",

                        weight: 3,

                        fillColor: "#2563eb",

                        fillOpacity: 1

                    }

                ).addTo(map);


                gpsMarker.bindPopup(

                    "Új helyzeted"

                );


                map.setView(gpsPosition, 15);

            },


            function (error) {

                setStatus("#gpsStatus", "red");

                $("#locationMessage").text(

                    "GPS hiba: " + error.message

                );

            },


            {

                enableHighAccuracy: true,

                timeout: 15000,

                maximumAge: 0

            }

        );

    }

    // Check browser internet connectivity.

    function checkData() {

        if (navigator.onLine) {

            setStatus("#dataStatus", "green");

        } else {

            setStatus("#dataStatus", "red");

        }

    }

    // Check whether the configured server is reachable.

    async function checkServer() {

        const controller = new AbortController();

        const timeout = setTimeout(function () {

            controller.abort();

        }, 2500);


        try {

            await fetch(SERVER_URL, {

                method: "GET",

                mode: "no-cors",

                cache: "no-store",

                signal: controller.signal

            });


            setStatus("#serverStatus", "green");

            $("#serverStatus").attr(

                "title",

                "Server reachable"

            );


        } catch (error) {

            setStatus("#serverStatus", "red");

            $("#serverStatus").attr(

                "title",

                "Server unavailable"

            );

        } finally {

            clearTimeout(timeout);

        }

    }

    // Start internet and server monitoring.

    function startConnectivityChecks() {

        checkData();

        checkServer();

        if (!dataTimer) {

            dataTimer = setInterval(

                checkData,

                1000

            );

        }

        if (!serverTimer) {

            serverTimer = setInterval(

                checkServer,

                1000

            );

        }

    }

    // Update sidebar layout for desktop and mobile.

    function updateSidebarLayout() {

        const desktop = window.innerWidth >= DESKTOP_WIDTH;

        const sidebar = $("#sidebar");

        const closed = sidebar.hasClass("collapsed");


        $("body").toggleClass(

            "sidebar-closed",

            desktop && closed

        );


        $("#sidebarReopen").toggle(

            desktop && closed

        );


        if (map) {

            setTimeout(function () {

                map.invalidateSize();

            }, 350);

        }

    }

    // Open sidebar.

    function openSidebar() {

        $("#sidebar").removeClass("collapsed");

        updateSidebarLayout();

    }

    // Close sidebar.

    function closeSidebar() {

        $("#sidebar").addClass("collapsed");

        updateSidebarLayout();

    }

    // Toggle sidebar visibility.

    function toggleSidebar() {

        if ($("#sidebar").hasClass("collapsed")) {

            openSidebar();

        } else {

            closeSidebar();

        }

    }

    // Apply administrator or read-only interface.

    function applyUserMode() {

        const isAdmin = adminMode;

        $(".admin-panel").toggle(isAdmin);

        $("#editProfile").toggle(isAdmin);

        $("#saveJson").toggle(isAdmin);

        $("#exportBin").toggle(isAdmin);

    }

    // Enforce administrator permissions.

    function enforcePermissions() {

        applyUserMode();

        if (!adminMode) {

            placingNewPoi = false;

            if (temporaryPoiMarker && map) {

                map.removeLayer(temporaryPoiMarker);

                temporaryPoiMarker = null;

            }

            editingPoiId = null;

        }

    }

    // Prepare administrator database for JSON export.

    function createExportData() {

        return {

            trusted: true,

            owner: adminData.owner || "",

            rank: adminData.rank || "",

            badge: adminData.badge || "",

            servingLocation:
                adminData.servingLocation || "",

            pois: adminData.pois.map(function (poi) {

                return {

                    id: poi.id,

                    name: poi.name,

                    description: poi.description || "",

                    sector: poi.sector || "",

                    category: poi.category || "",

                    lat: Number(poi.lat),

                    lng: Number(poi.lng)

                };

            })

        };

    }

    // Generate and download a file.

    function downloadFile(data, filename, mimeType) {

        const blob = new Blob(

            [data],

            {

                type: mimeType

            }

        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();


        // Release temporary object URL.

        setTimeout(function () {

            URL.revokeObjectURL(url);

        }, 1000);

    }

    // Initialize application interface after database loading.

    function initializeApplicationInterface() {

        if (!map) {

            return;

        }

        enforcePermissions();

        updateProfile();

        populateFilters();

        renderPois();

        renderMarkers();

        updateSidebarLayout();

        startConnectivityChecks();


        setTimeout(function () {

            if (!map) {

                return;

            }

            map.invalidateSize();

            fitAllPois();

        }, 400);

    }

    // BIN file selection.

    $("#binFile").off("change").on("change", function () {

        if (getLockoutRemaining() > 0) {

            startLockoutCountdown();

            return;

        }

        const file = this.files[0];

        if (!file) {

            return;

        }

        resetFileSelection();

        const reader = new FileReader();


        reader.onload = function (event) {

            try {

                if (!(event.target.result instanceof ArrayBuffer)) {

                    throw new Error("Hibás BIN fájl.");

                }

                binBuffer = event.target.result;

                fileMode = "bin";

                adminMode = false;

                updateFileStatus();

            } catch (error) {

                resetFileSelection();

                $("#fileStatus").text(
                    "BIN hiba: " + error.message
                );

            }

        };


        reader.onerror = function () {

            resetFileSelection();

            $("#fileStatus").text(
                "BIN fájl olvasási hiba."
            );

        };


        reader.readAsArrayBuffer(file);

    });

    // Trusted JSON file selection.

    $("#jsonFile").off("change").on("change", function () {

        if (getLockoutRemaining() > 0) {

            startLockoutCountdown();

            return;

        }

        const file = this.files[0];

        if (!file) {

            return;

        }

        resetFileSelection();

        const reader = new FileReader();


        reader.onload = function (event) {

            try {

                const parsed = JSON.parse(
                    event.target.result
                );


                // Check trust flag.

                if (parsed.trusted !== true) {

                    activateLockout();

                    $("#fileStatus").text(
                        "placeholder.TrustPreventionBlockMessage"
                    );

                    return;

                }


                if (!Array.isArray(parsed.pois)) {

                    throw new Error(
                        "Hibás POI tömb."
                    );

                }


                // Validate POIs.

                const normalizedPois = normalizePois(
                    parsed.pois,
                    "json"
                );


                // Populate administrator database.

                adminData = {

                    trusted: true,

                    owner: String(parsed.owner || ""),

                    rank: String(parsed.rank || ""),

                    badge: String(parsed.badge || ""),

                    servingLocation: String(
                        parsed.servingLocation || ""
                    ),

                    pois: normalizedPois

                };


                fileMode = "json";

                adminMode = true;

                updateFileStatus();

            } catch (error) {

                resetFileSelection();

                $("#fileStatus").text(
                    "Érvénytelen JSON: " + error.message
                );

            }

        };


        reader.onerror = function () {

            resetFileSelection();

            $("#fileStatus").text(
                "JSON fájl olvasási hiba."
            );

        };


        reader.readAsText(file);

    });

    // Load selected database.

    $("#loadButton").off("click").on("click", function () {

        if (getLockoutRemaining() > 0) {

            startLockoutCountdown();

            return;

        }


        try {

            // Load BIN database.

            if (fileMode === "bin" && binBuffer) {

                binData = decodeBinPois(binBuffer);

                adminMode = false;

            }

            // Load trusted JSON database.

            else if (

                fileMode === "json" &&

                adminData.trusted === true

            ) {

                adminMode = true;

            }

            else {

                alert(
                    "Kérem válasszon ki egy érvényes BIN vagy megbízható JSON fájlt."
                );

                return;

            }


            // Display application.

            $("#loadingScreen").fadeOut(250, function () {

                $("#application").removeClass("hidden");

                initializeMap();

                initializeApplicationInterface();

                applyUserMode();


                setTimeout(function () {

                    if (map) {

                        map.invalidateSize();

                        fitAllPois();

                    }

                }, 400);

            });

        } catch (error) {

            alert(
                "Adatbázis betöltése sikertelen: " +
                error.message
            );

        }

    });

    // Open profile editor.

    $("#editProfile").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        $("#profileOwner").val(
            adminData.owner || ""
        );

        $("#profileRank").val(
            adminData.rank || ""
        );

        $("#profileBadge").val(
            adminData.badge || ""
        );

        $("#profileLocation").val(
            adminData.servingLocation || ""
        );

        $("#profileModal").removeClass("hidden");

    });

    // Save profile changes.

    $("#confirmProfile").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        adminData.owner = String(
            $("#profileOwner").val() || ""
        ).trim();

        adminData.rank = String(
            $("#profileRank").val() || ""
        ).trim();

        adminData.badge = String(
            $("#profileBadge").val() || ""
        ).trim();

        adminData.servingLocation = String(
            $("#profileLocation").val() || ""
        ).trim();


        updateProfile();

        $("#profileModal").addClass("hidden");

    });

    // Cancel profile editing.

    $("#cancelProfile").off("click").on("click", function () {

        $("#profileModal").addClass("hidden");

    });

    // Search POIs.

    $("#poiSearch").off("input").on("input", function () {

        renderPois();

    });

    // Filter POIs by sector.

    $("#sectorFilter").off("change").on("change", function () {

        renderPois();

    });

    // Filter POIs by category.

    $("#categoryFilter").off("change").on("change", function () {

        renderPois();

    });

    // Clear all POI filters.

    $("#clearFilters").off("click").on("click", function () {

        $("#poiSearch").val("");

        $("#sectorFilter").val("");

        $("#categoryFilter").val("");

        renderPois();

    });

    // Focus selected POI on map.

    $("#focusPoi").off("click").on("click", function () {

        const marker = markers[selectedPoiId];

        if (!marker || !map) {

            alert("Kérem válasszon ki egy TP-t.");

            return;

        }

        map.setView(marker.getLatLng(), 16);

        marker.openPopup();

    });

    // Start adding a new POI.

    $("#addPoi").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        placingNewPoi = true;

        $("#locationMessage").text(
            "Tap the map to position the new POI."
        );

        closeSidebar();


        setTimeout(function () {

            if (map) {

                map.invalidateSize();

            }

        }, 350);

    });

    // Edit selected JSON POI.

    $("#editPoi").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        const poi = adminData.pois.find(
            function (item) {

                return item.id === selectedPoiId;

            }
        );


        if (!poi) {

            alert("Válassz ki egy JSON-t.");

            return;

        }

        openPoiEditor(poi);

    });

    // Save new or edited POI.

    $("#confirmPoi").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        const name = String(
            $("#poiName").val() || ""
        ).trim();

        const description = String(
            $("#poiDescription").val() || ""
        ).trim();

        const sector = String(
            $("#poiSector").val() || ""
        ).trim();

        const category = String(
            $("#poiCategory").val() || ""
        ).trim();


        let lat;
        let lng;


        if (temporaryPoiMarker) {

            const position = temporaryPoiMarker.getLatLng();

            lat = position.lat;

            lng = position.lng;

        } else {

            lat = Number($("#poiLat").val());

            lng = Number($("#poiLng").val());

        }


        // Validate name.

        if (!name) {

            alert("TP név kötelező.");

            return;

        }


        // Koordinata validalas.

        if (

            !Number.isFinite(lat) ||

            !Number.isFinite(lng) ||

            lat < -90 ||

            lat > 90 ||

            lng < -180 ||

            lng > 180

        ) {

            alert("Érvénytelen TP koordináták.");

            return;

        }


        // Generate POI data.

        const poi = {

            id: editingPoiId === "NEW"

                ? "JSON-" + crypto.randomUUID()

                : editingPoiId,

            name: name,

            description: description,

            sector: sector,

            category: category,

            lat: Number(lat.toFixed(6)),

            lng: Number(lng.toFixed(6)),

            source: "json",

            editable: true

        };


        // Add or update POI.

        if (editingPoiId === "NEW") {

            adminData.pois.push(poi);

        } else {

            const index = adminData.pois.findIndex(
                function (item) {

                    return item.id === editingPoiId;

                }
            );


            if (index === -1) {

                alert("TP már nem létezik.");

                return;

            }

            adminData.pois[index] = poi;

        }


        selectedPoiId = poi.id;


        // Remove temporary marker.

        if (temporaryPoiMarker && map) {

            map.removeLayer(temporaryPoiMarker);

            temporaryPoiMarker = null;

        }


        editingPoiId = null;

        placingNewPoi = false;


        $("#poiModal").addClass("hidden");


        refreshMap();

        map.setView([lat, lng], 16);


        $("#locationMessage").text(
            "TP elmentve."
        );

    });

    // Cancel POI editing.

    $("#cancelPoi").off("click").on("click", function () {

        if (temporaryPoiMarker && map) {

            map.removeLayer(temporaryPoiMarker);

            temporaryPoiMarker = null;

        }

        editingPoiId = null;

        placingNewPoi = false;

        $("#poiModal").addClass("hidden");

        $("#locationMessage").text(
            "TP létrehozása megszakítva."
        );

    });

    // Delete selected JSON POI.

    $("#deletePoi").off("click").on("click", function () {

        if (!adminMode) {

            return;

        }

        const index = adminData.pois.findIndex(
            function (poi) {

                return poi.id === selectedPoiId;

            }
        );


        if (index === -1) {

            alert("Válassz ki egy TP-t.");

            return;

        }


        if (!confirm(
            "Törölni szeretnéd ezt a TP-t az adatbázisból?"
        )) {

            return;

        }


        adminData.pois.splice(index, 1);

        selectedPoiId = null;

        refreshMap();

        $("#locationMessage").text(
            "TP törölve."
        );

    });

    // Close modals.

    $(".modal-close").off("click").on("click", function () {

        if (temporaryPoiMarker && map) {

            map.removeLayer(temporaryPoiMarker);

            temporaryPoiMarker = null;

        }

        editingPoiId = null;

        placingNewPoi = false;

        $(".modal").addClass("hidden");

    });

    // Synchronize coordinate inputs with temporary marker.

    $("#poiLat, #poiLng").off("input").on("input", function () {

        if (!temporaryPoiMarker) {

            return;

        }

        const lat = Number($("#poiLat").val());

        const lng = Number($("#poiLng").val());


        if (

            !Number.isFinite(lat) ||

            !Number.isFinite(lng) ||

            lat < -90 ||

            lat > 90 ||

            lng < -180 ||

            lng > 180

        ) {

            return;

        }


        temporaryPoiMarker.setLatLng([lat, lng]);

    });

    // Export administrator database as JSON.

    $("#saveJson").off("click").on("click", function () {

        if (!adminMode) {

            alert("Admin jog szükséges.");

            return;

        }

        const output = createExportData();

        downloadFile(

            JSON.stringify(output, null, 2),

            "admin.json",

            "application/json"

        );

    });

    // Export administrator database as BIN.

    $("#exportBin").off("click").on("click", function () {

        if (!adminMode) {

            alert("Admin jog szükséges.");

            return;

        }


        const output = {

            format: BIN_FORMAT,

            version: 1,

            owner: adminData.owner || "",

            rank: adminData.rank || "",

            badge: adminData.badge || "",

            servingLocation:
                adminData.servingLocation || "",

            pois: adminData.pois.map(function (poi) {

                return {

                    id: poi.id,

                    name: poi.name,

                    description: poi.description || "",

                    sector: poi.sector || "",

                    category: poi.category || "",

                    lat: Number(poi.lat),

                    lng: Number(poi.lng)

                };

            })

        };


        const encoder = new TextEncoder();

        const binaryData = encoder.encode(
            JSON.stringify(output)
        );


        downloadFile(

            binaryData,

            "borderNAVdb.bin",

            "application/octet-stream"

        );

    });

    // Request GPS location.

    $("#requestGps").off("click").on("click", function () {

        requestGPS();

    });

    // Center map on current location.

    $("#myLocation").off("click").on("click", function () {

        requestGPS();

    });

    // Show navigation panel.

    $("#showNavigation").off("click").on("click", function () {

        showNavigation();

    });

    // Close navigation panel.

    $("#closeNavigation").off("click").on("click", function () {

        hideNavigation();

    });

    // Start navigation to selected POI.

    $("#startNavigation").off("click").on("click", function () {

        calculateRoute();

    });

    // Navigate to selected POI.

    $("#navigatePoi").off("click").on("click", function () {

        if (!selectedPoiId) {

            alert("Válassz ki egy TP-t.");

            return;

        }

        if (!gpsPosition) {

            alert("Engedélyezd a GPS-t.");

            return;

        }

        calculateRoute();

    });

    // Clear current navigation route.

    $("#clearNavigation").off("click").on("click", function () {

        if (routeLayer && map) {

            map.removeLayer(routeLayer);

        }

        routeLayer = null;

        currentRoute = null;

        routeInstructions = [];

        $("#routeSummary").text(
            "Válasszon ki egy TP-t a navigációhoz."
        );

        $("#routeInstructions").empty();

    });

    // Zoom map in.

    $("#zoomIn").off("click").on("click", function () {

        if (map) {

            map.zoomIn();

        }

    });

    // Zoom map out.

    $("#zoomOut").off("click").on("click", function () {

        if (map) {

            map.zoomOut();

        }

    });

    // Toggle sidebar.

    $("#sidebarHandle").off("click").on("click", function () {

        toggleSidebar();

    });


    // Reopen sidebar.
    // Fix erre a szarra

    $("#sidebarReopen").off("click").on("click", function () {

        openSidebar();

    });

    // Update sidebar when window is resized.

    $(window).off("resize.sidebar").on(
        "resize.sidebar",
        function () {

            updateSidebarLayout();

        }
    );

    // Monitor internet connection.

    window.addEventListener("online", function () {

        checkData();

    });


    window.addEventListener("offline", function () {

        checkData();

    });

    // Clear application data when leaving page.

    window.addEventListener("pagehide", function () {

        clearLoadedDatabase();

    });

    // Restore application state after browser cache navigation.

    window.addEventListener("pageshow", function (event) {

        if (!event.persisted) {

            return;

        }

        clearLoadedDatabase();

        $("#application").addClass("hidden");

        $("#loadingScreen").show();

        $("#binFile, #jsonFile").prop(
            "disabled",
            getLockoutRemaining() > 0
        );

        checkExistingLockout();

        updateFileStatus();

    });


    // ==========================================
    // SERVICE WORKER
    // ==========================================

    if ("serviceWorker" in navigator) {

        navigator.serviceWorker.register("/assets/js/sw.js")

            .catch(function (error) {

                console.error(
                    "Service worker registration failed:",
                    error
                );

            });

    }


    // ==========================================
    // INITIAL APPLICATION STATUS
    // ==========================================

    // Kurva anyad
    setStatus("#gpsStatus", "red");

    setStatus("#dataStatus", "red");

    setStatus("#serverStatus", "red");


    // ==========================================
    // INITIAL FILE STATE
    // ==========================================

    checkExistingLockout();

    updateFileStatus();


    // ==========================================
    // INITIAL SIDEBAR STATE
    // ==========================================

    updateSidebarLayout();


    // ==========================================
    // APPLICATION READY
    // ==========================================

    console.log(
        "borderNAV application initialized."
    );
// .opener
			$('.opener').click(function() {
				this.blur();
				$(this).closest('.openable').toggleClass('open');
				return false;
			});
			// /.opener