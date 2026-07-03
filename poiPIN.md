---
layout: page
title: Merre az arra?
permalink: /merreazarra/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---

<style>
.location-pulse {
    width: 30px;
    height: 30px;
    background: rgba(99, 230, 190, 0.35);
    border-radius: 50%;
    animation: locationPulse 2s infinite;
}

@keyframes locationPulse {

    0% {
        transform: scale(0.3);
        opacity: 1;
    }

    100% {
        transform: scale(2.5);
        opacity: 0;
    }

}

#map {
    width: 100%;
}

.toolbar {
    position: absolute;
    top: 60px;
    left: 60px;
    z-index: 1000;
    background: #FFF;
    padding: 10px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    box-shadow: 0 0 10px rgba(0,0,0,0.2);
}

button {
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    background: #d95900;
}

button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

#overlay {
    position: relative;
    inset: 0;
    height: 500px;
    padding: 20px;
    background: rgba(0, 0, 0, 0.75);
    z-index: 5000;
    display: flex;
    align-items: center;
    justify-content: center;
}

.overlayBox {
    background: #FFF;
    padding: 30px;
    border-radius: 12px;
    text-align: center;
    min-width: 320px;
}

#statusBar {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin-top: 5pxp;
}

.statusIcon {
    width: 16px;
    height: 16px;
    cursor: pointer;
}

#jsonInfo {
    position: fixed;
    right: 15px;
    bottom: 15px;
    z-index: 6969696969;
    font-size: 12px;
    text-align: right;
}

.jsonMeta {
    display: flex;
    align-items: flex-end;
    gap: 8px;
}

.jsonImages {
    display: flex;
    gap: 4px;
}

.jsonImages img {
    width: 32px;
    height: 32px;
    object-fit: contain;
}
</style>

<div id="overlay">
    <div class="overlayBox">
        <h2>Adatblokk betöltése</h2>
        <p>Válassz ki egy lokális adatblokkot.</p>
        <p style="font-size: 10px;">Ne feledd! Ha bezárod vagy újratöltöd a webappot, újra be kell töltened az adatblokkot! <a href="https://bacsmegyeilakos.github.io/projects/poiPIN/biztonsag" target="_blank">Kattints ide</a> hogy tudj meg többet a webapp biztonságáról és adatvédelemről.</p>
        <button onclick="loadJSON()">
            JSON adatblokk megnyitása
        </button>
    </div>
</div>

<div class="toolbar">
    <button onclick="unloadJSON()">
        Adatblokk leválasztása
    </button>
    <button id="createBtn" onclick="createMarker()" disabled>
        Célpont hozzáadása
    </button>
    <button onclick="downloadJSON()">
        Friss adatblokk letöltése
    </button>
    <div id="statusBar">
        <div class="statusIcon" id="internetStatus" title="Internetkapcsolat ellenőrzése..." onclick="checkInternetConnection()">
          <i class="fa-solid fa-network-wired"></i>
        </div>

        <div class="statusIcon" id="osmStatus" title="OpenStreetMap kapcsolat ellenőrzése..." onclick="checkOSMConnection()">
          <i class="fa-solid fa-network-wired"></i>
        </div>

        <div class="statusIcon" id="githubStatus" title="Weboldal kiszolgáló ellenőrzése..." onclick="checkGithubConnection()">
          <i class="fa-solid fa-network-wired"></i>
        </div>
    </div>
</div>

<div id="map"></div>

<script>

const map = L.map('map', {

    maxBoundsViscosity: 1.0,

    minZoom: 8,

    maxZoom: 18

}).setView(
    [46.5661, 19.4273],
    9
);

L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution:
        '&copy; OpenStreetMap contributors'
    }
).addTo(map);

let jsonData = null;

let markers = [];

let userLocationMarker = null;
let userPulseMarker = null;

let routingControl = null;

let hideRouteControl = null;

let routeUpdateTimer = null;

let activeRoutePoiId = null;

function updateUserLocation() {

    if (!navigator.geolocation) {
        return;
    }

    navigator.geolocation.getCurrentPosition(

        position => {

            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            if (!userLocationMarker) {

                userLocationMarker = L.circleMarker(
                    [lat, lng],
                    {
                        radius: 5,
                        color: 'white',
                        weight: 2,
                        fillColor: '#63e6bf',
                        fillOpacity: 1
                    }
                ).addTo(map);

                userLocationMarker.bindPopup(
                    'Jelenlegi helyzeted'
                );

                const pulseIcon = L.divIcon({
                    className: '',
                    html: `
                        <div class="location-pulse"></div>
                    `,
                    iconSize: [30, 30],
                    iconAnchor: [15, 15]
                });

                userPulseMarker = L.marker(
                    [lat, lng],
                    {
                        icon: pulseIcon,
                        interactive: false
                    }
                ).addTo(map);

            } else {

                userLocationMarker.setLatLng(
                    [lat, lng]
                );

                userPulseMarker.setLatLng(
                    [lat, lng]
                );

            }

        },

        error => {

            console.error(
                'Geolocation error:',
                error
            );

        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }

    );

}

function showOverlay() {

    document
        .getElementById('overlay')
        .style.display = 'flex';

}

function hideOverlay() {

    document
        .getElementById('overlay')
        .style.display = 'none';

}

function clearMarkers() {

    markers.forEach(marker => {

        map.removeLayer(marker);

    });

    markers = [];

}

function renderPOIs() {

    clearMarkers();

    if (!jsonData) return;

    jsonData.pois.forEach(poi => {

        const marker = L.marker(
            [poi.lat, poi.lng]
        ).addTo(map);

        marker.bindPopup(`

            <div style="min-width:200px;">

                <h3>${escapeHTML(poi.title)}</h3>

                <p>${escapeHTML(poi.description)}</p>

                <button onclick="showRoute(${poi.id})">
                    Útvonal mutatása
                </button>

            </div>

        `);

        markers.push(marker);

    });

}

async function loadJSON() {

    const input =
        document.createElement('input');

    input.type = 'file';

    input.accept = '.json';

    input.onchange = async e => {

        const file =
            e.target.files[0];

        if (!file) return;

        try {

            const text =
                await file.text();

            jsonData =
                JSON.parse(text);

            if (!Array.isArray(jsonData.pois)) {

                alert(
                    'Hibás adatblokk: hiányzik vagy nem tömb a "pois" mező.'
                );

                jsonData = null;

                return;

            }

            renderPOIs();

            hideOverlay();

            alert(
                'Adatblokk betöltve.'
            );

        } catch (err) {

            console.error(
                'JSON betöltési hiba:',
                err
            );

            alert(
                'Hibás adatblokk: ' +
                err.message
            );

        }

    };

    input.click();

}

function unloadJSON() {

    if (
        !confirm(
            'Le akarod választani a jelenleg betöltött adatblokkot? (Ha újratöltöd az oldalt ugyanezt éred el.)'
        )
    ) return;

    jsonData = null;

    clearMarkers();

    hideRoute();

    showOverlay();

}

function escapeHTML(text) {

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}

function showRoute(poiId) {

    if (!jsonData) return;

    const poi =
        jsonData.pois.find(
            p => p.id === poiId
        );

    if (!poi) return;

    if (!userLocationMarker) {

        alert(
            'Nincs elérhető helyzetadat, engedélyezd a helymeghatározást.'
        );

        return;

    }

    const start =
        userLocationMarker.getLatLng();

    if (routingControl) {

        map.removeControl(routingControl);

        routingControl = null;

    }

    routingControl = L.Routing.control({

        waypoints: [
            L.latLng(start.lat, start.lng),
            L.latLng(poi.lat, poi.lng)
        ],

        routeWhileDragging: false,

        addWaypoints: false,

        draggableWaypoints: false,

        show: true,

        language: 'hu',

        router: L.Routing.osrmv1({
            serviceUrl:
            'https://router.project-osrm.org/route/v1'
        })

    }).addTo(map);

    activeRoutePoiId = poi.id;

    addHideRouteControl();

    if (routeUpdateTimer) {

        clearInterval(routeUpdateTimer);

    }

    routeUpdateTimer = setInterval(
        () => {

            if (
                !routingControl ||
                !userLocationMarker
            ) return;

            const pos =
                userLocationMarker.getLatLng();

            routingControl.spliceWaypoints(
                0,
                1,
                L.latLng(pos.lat, pos.lng)
            );

        },
        10000
    );

}

function hideRoute() {

    if (routingControl) {

        map.removeControl(routingControl);

        routingControl = null;

    }

    if (routeUpdateTimer) {

        clearInterval(routeUpdateTimer);

        routeUpdateTimer = null;

    }

    activeRoutePoiId = null;

    removeHideRouteControl();

}

function addHideRouteControl() {

    if (hideRouteControl) return;

    hideRouteControl =
        L.control({ position: 'topright' });

    hideRouteControl.onAdd = function () {

        const div =
            L.DomUtil.create(
                'div',
                'leaflet-bar hide-route-control'
            );

        div.innerHTML =
            '<a href="#" title="Útvonal elrejtése" style="padding:0 8px;">✕ Útvonal</a>';

        L.DomEvent.on(
            div,
            'click',
            e => {

                L.DomEvent.preventDefault(e);

                hideRoute();

            }
        );

        return div;

    };

    hideRouteControl.addTo(map);

}

function removeHideRouteControl() {

    if (hideRouteControl) {

        map.removeControl(hideRouteControl);

        hideRouteControl = null;

    }

}

async function pingURL(url) {

    try {

        const response =
            await fetch(
                url,
                {
                    method: 'HEAD',
                    cache: 'no-cache'
                }
            );

        return response.ok;

    } catch {

        return false;

    }

}

function setStatus(
    id,
    online,
    titleOnline,
    titleOffline
) {

    const el =
        document.getElementById(id);

    const icon =
        el.querySelector('i');

    icon.style.color =
        online
        ? 'rgb(99, 230, 190)'
        : 'rgb(230, 99, 99)';

    el.title =
        online
        ? titleOnline
        : titleOffline;

}

async function checkInternetConnection() {

    const online =
        navigator.onLine;

    setStatus(
        'internetStatus',
        online,
        'Internetkapcsolat elérhető',
        'Nincs internetkapcsolat'
    );

    return online;

}

async function checkOSMConnection() {

    if (!navigator.onLine) {

        setStatus(
            'osmStatus',
            false,
            '',
            'OpenStreetMap nem elérhető'
        );

        return;

    }

    const online =
        await pingURL(
            'https://tile.openstreetmap.org'
        );

    setStatus(
        'osmStatus',
        online,
        'OpenStreetMap elérhető',
        'OpenStreetMap nem elérhető'
    );

}

async function checkGithubConnection() {

    if (!navigator.onLine) {

        setStatus(
            'githubStatus',
            false,
            '',
            'Weboldal kiszolgáló nem elérhető'
        );

        return;

    }

    const online =
        await pingURL(
            'https://bacsmegyeilakos.github.io/poiPIN'
        );

    setStatus(
        'githubStatus',
        online,
        'Weboldal kiszolgáló elérhető',
        'Weboldal kiszolgáló nem elérhető'
    );

}

async function checkAllConnections() {

    const internet =
        await checkInternetConnection();

    if (!internet) {

        setStatus(
            'osmStatus',
            false,
            '',
            'OpenStreetMap nem elérhető'
        );

        setStatus(
            'githubStatus',
            false,
            '',
            'Weboldal kiszolgáló nem elérhető'
        );

        return;

    }

    checkOSMConnection();

    checkGithubConnection();

}

window.addEventListener(
    'offline',
    () => {

        setStatus(
            'internetStatus',
            false,
            '',
            'Internetkapcsolat nem elérhető'
        );

        setStatus(
            'osmStatus',
            false,
            '',
            'OpenStreetMap nem elérhető'
        );

        setStatus(
            'githubStatus',
            false,
            '',
            'Weboldal kiszolgáló nem elérhető'
        );

    }
);

window.addEventListener(
    'online',
    () => {

        checkAllConnections();

    }
);

updateUserLocation();

setInterval(
    updateUserLocation,
    1000
);

setInterval(
    checkAllConnections,
    1000
);

checkAllConnections();

</script>

<link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.css" />
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.js"></script>