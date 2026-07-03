---
layout: page
title: Merre az arra?
permalink: /merreazarra/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---

<link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>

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
    height: 500px;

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
    background: #f0f0f0;
}

button:hover {
    background: #dddddd;
}

button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

#overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.75);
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

let jsonData = null;

let markers = [];

let editMode = false;

let tempMarker = null;

let userLocationMarker = null;
let userPulseMarker = null;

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

    editMode =
        jsonData.editMode === true;

    jsonData.pois.forEach(poi => {

        const marker = L.marker(
    [poi.lat, poi.lng]
).addTo(map);

        marker.bindPopup(`

            <div style="min-width:200px;">

                <h3>${escapeHTML(poi.title)}</h3>

                <p>${escapeHTML(poi.description)}</p>

                ${
                    editMode
                    ?
                    `
                    <button onclick="deletePOI(${poi.id})">
                        Törlés
                    </button>
                    `
                    :
                    ''
                }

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
                
                if (
    !jsonData["signed by"] ||
    !jsonData["validated by"] ||
    !jsonData["edited"] ||
    !jsonData.images
) {

    alert(
        'Hiányzó hitelesítési információ, betöltés megtagadva.'
    );

    jsonData = null;

    return;

}

            if (!jsonData.pois) {

                alert(
                    'Hibás adatblokk.'
                );

                jsonData = null;

                return;

            }

            editMode =
    jsonData.editMode === true;

            document
    .getElementById(
        'createBtn'
    )
    .disabled = !editMode;

            renderPOIs();

            hideOverlay();

            alert(
                'Adatblokk betöltve.'
            );

        } catch {

            alert(
                'Hibás adatblokk.'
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

    editMode = false;

    clearMarkers();
    document
    .getElementById('jsonInfo')
    .innerHTML = '';

    document
        .getElementById(
            'createBtn'
        )
        .disabled = true;

    showOverlay();

}



function showJSONInfo(data) {

    const info =
        document.getElementById('jsonInfo');

    let text = '';

    if (data["signed by"]) {

        text +=
        `<b>Adatblokkot aláírta:</b><br>${data["signed by"].join(', ')}<br>`;

    }

    if (data["validated by"]) {

        text +=
        `<b>Validálta:</b><br>${data["validated by"].join(', ')}<br>`;

    }

    if (data["edited"]) {

        text +=
        `<b>Szerkesztve:</b><br>${data["edited"].join(', ')}<br>`;

    }


    let images = '';

    if (
        Array.isArray(data.images)
        &&
        data.images.length
    ) {

        images =
        '<div class="jsonImages">';

        data.images.forEach(url => {

            images +=
            `<img src="${url}" onerror="this.style.display='none'">`;

        });

        images +=
        '</div>';

    }


    info.innerHTML =
    `
    <div class="jsonMeta">

        ${images}

        <div>
            ${text}
        </div>

    </div>
    `;

}
function createMarker() {

    if (!editMode) return;

    if (tempMarker) {

        map.removeLayer(tempMarker);

    }

    const center =
        map.getCenter();

    tempMarker = L.marker(
        [center.lat, center.lng],
        {
            draggable: true
        }
    ).addTo(map);

    tempMarker.bindPopup(`

        <button onclick="placeMarker()">
            Célpont lehelyezése
        </button>

    `).openPopup();

}

function placeMarker() {

    if (!editMode) return;

    if (!tempMarker) return;

    const pos =
        tempMarker.getLatLng();

    const title =
        prompt('Célpont címe');

    if (!title) return;

    const description =
        prompt(
            'Célpont leírása'
        ) || '';

    const poi = {

        id: Date.now(),

        title,

        description,

        lat: pos.lat,

        lng: pos.lng

    };

    jsonData.pois.push(poi);

    map.removeLayer(tempMarker);

    tempMarker = null;

    renderPOIs();

}

function deletePOI(id) {

    if (
        !editMode ||
        jsonData.editMode !== true
    ) {
        return;
    }

    if (
        !confirm(
            'Biztosan akarod törölni ezt a célpontot?'
        )
    ) return;

    jsonData.pois =
        jsonData.pois.filter(
            poi => poi.id !== id
        );

    renderPOIs();

}

function downloadJSON() {

    if (!jsonData) {

        alert(
            'Nincs adatblokk betöltve.'
        );

        return;

    }

    const blob =
        new Blob(
            [
                JSON.stringify(
                    jsonData,
                    null,
                    4
                )
            ],
            {
                type:
                'application/json'
            }
        );

    const a =
        document.createElement('a');

    a.href =
        URL.createObjectURL(blob);

    a.download =
        'pois.json';

    a.click();

}

function escapeHTML(text) {

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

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

<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
