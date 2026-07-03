---
layout: page
title: Merre az arra?
permalink: /merreazarra/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---
<link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.css" />

<style>
  #map {
    position: relative;
    inset: 0;
   width: 800px
   height: 500px
   right: 0px
  }

  div.side {
    display: none !important;
  }

  .panel {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 1000;
    background: linear-gradient(to bottom, var(--panel-top), var(--panel-bottom));
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    box-shadow: 0 3px 8px rgba(0,0,0,0.35), inset 0 1px 0 #ffffff;
    min-width: 220px;
  }

  .panel h1 {
    margin: 0 0 3px;
    font-size: 15px;
    font-weight: bold;
    color: #2a5d8f;
    text-shadow: 0 1px 0 rgba(255,255,255,0.8);
    border-bottom: 1px solid #c9c9c9;
    padding-bottom: 6px;
  }

  button {
    padding: 8px 12px;
    border: 1px solid var(--blue-border);
    border-radius: 6px;
    cursor: pointer;
    background: linear-gradient(to bottom, var(--blue-top) 0%, var(--blue-bottom) 100%);
    color: #ffffff;
    font-family: inherit;
    font-size: 13px;
    font-weight: bold;
    text-shadow: 0 -1px 0 rgba(0,0,0,0.35);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.3);
  }

  button:hover {
    background: linear-gradient(to bottom, #92d1fb 0%, #2685d4 100%);
  }

  button:active {
    background: linear-gradient(to bottom, #1e78c8 0%, #7ec6f7 100%);
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.35);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  button.secondary {
    background: linear-gradient(to bottom, #fdfdfd 0%, #d6d6d6 100%);
    color: #2a5d8f;
    text-shadow: 0 1px 0 rgba(255,255,255,0.8);
    border: 1px solid #aaaaaa;
  }

  button.secondary:hover {
    background: linear-gradient(to bottom, #ffffff 0%, #e2e2e2 100%);
  }

  #status {
    font-size: 11px;
    font-style: italic;
    color: #555;
    min-height: 16px;
  }

  .popup-title {
    font-weight: bold;
    margin: 0 0 4px;
    color: #2a5d8f;
  }
  .popup-desc { margin: 0 0 8px; font-size: 13px; }
  .popup-route-btn {
    padding: 5px 9px;
    font-size: 12px;
  }

  .location-pulse {
    width: 26px;
    height: 26px;
    background: rgba(99, 230, 190, 0.35);    border-radius: 50%;    animation: locationPulse 2s infinite;} @keyframes locationPulse {     0% {        transform: scale(0.3);        opacity: 1;    }     100% {        transform: scale(2.5);        opacity: 0;    } }

  .search-wrap {
    position: relative;
  }

  #searchInput {
    width: 100%;
    padding: 7px 9px;
    border: 1px solid var(--border);
    border-radius: 5px;
    font-family: inherit;
    font-size: 13px;
    background: #ffffff;
    color: var(--text);
    box-shadow: inset 0 1px 3px rgba(0,0,0,0.25);
  }

  #searchInput:focus {
    outline: none;
    border-color: var(--blue-bottom);
    box-shadow: inset 0 1px 3px rgba(0,0,0,0.25), 0 0 4px rgba(30,120,200,0.6);
  }

  #searchResults {
    display: none;
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: linear-gradient(to bottom, #ffffff, #f0f0f0);
    border: 1px solid var(--border);
    border-radius: 5px;
    box-shadow: 0 3px 8px rgba(0,0,0,0.35);
    max-height: 200px;
    overflow-y: auto;
    z-index: 1001;
  }

  .search-result {
    padding: 7px 9px;
    font-size: 13px;
    cursor: pointer;
    border-bottom: 1px solid #e2e2e2;
  }

  .search-result:last-child { border-bottom: none; }

  .search-result:hover {
    background: linear-gradient(to bottom, #dcecfb, #bcdcf7);
  }

  .pin-form input[type="text"] {
    width: 100%;
    padding: 5px 7px;
    margin-bottom: 6px;
    border: 1px solid var(--border);
    border-radius: 4px;
    font-family: inherit;
    font-size: 13px;
    box-shadow: inset 0 1px 3px rgba(0,0,0,0.2);
  }

  .pin-form-buttons {
    display: flex;
    gap: 6px;
  }

  @keyframes pulse {
    0%   { transform: scale(0.3); opacity: 1; }
    100% { transform: scale(2.4); opacity: 0; }
  }
</style>

<div id="map"></div>

<div class="panel">
  <h1>Pin Router</h1>

  <div class="search-wrap">
    <input id="searchInput" type="text" placeholder="Search pins…" autocomplete="off">
    <div id="searchResults"></div>
  </div>

  <button id="loadBtn">Load JSON</button>
  <button id="addBtn" class="secondary">Add pin</button>
  <button id="saveBtn" class="secondary">Save JSON</button>
  <button id="clearBtn" class="secondary">Clear pins</button>
  <div id="status">No file loaded.</div>
</div>

<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.js"></script>

<script>
/*
  Expected JSON shape:
  {
    "pois": [
      { "id": 1, "title": "Some place", "description": "Optional text", "lat": 46.5661, "lng": 19.4273 }
    ]
  }
*/

const map = L.map('map').setView([46.5661, 19.4273], 9);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19
}).addTo(map);

let pins = [];
let markers = [];
let userMarker = null;
let userPulse = null;
let routingControl = null;
let watchId = null;
let tempMarker = null;

const statusEl = document.getElementById('status');
const loadBtn = document.getElementById('loadBtn');
const clearBtn = document.getElementById('clearBtn');
const addBtn = document.getElementById('addBtn');
const saveBtn = document.getElementById('saveBtn');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

function setStatus(text) {
  statusEl.textContent = text;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

function renderPins(fit = false) {
  clearMarkers();

  pins.forEach(poi => {
    const marker = L.marker([poi.lat, poi.lng]).addTo(map);
    marker.poiId = poi.id;

    marker.bindPopup(`
      <div style="min-width:180px;">
        <p class="popup-title">${escapeHTML(poi.title || 'Untitled')}</p>
        ${poi.description ? `<p class="popup-desc">${escapeHTML(poi.description)}</p>` : ''}
        <button class="popup-route-btn" onclick="routeTo(${JSON.stringify(poi.id)})">
          Route here
        </button>
      </div>
    `);

    markers.push(marker);
  });

  if (fit && pins.length) {
    const group = L.featureGroup(markers);
    map.fitBounds(group.getBounds().pad(0.2));
  }
}

function loadJSON() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';

  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data.pois)) {
        throw new Error('JSON must have a "pois" array.');
      }

      pins = data.pois;
      renderPins(true);
      setStatus(`${pins.length} pin(s) loaded from ${file.name}.`);
    } catch (err) {
      console.error(err);
      alert('Could not load file: ' + err.message);
    }
  };

  input.click();
}

function clearPins() {
  pins = [];
  clearMarkers();
  hideRoute();
  setStatus('Pins cleared.');
}

function nextId() {
  return pins.length ? Math.max(...pins.map(p => p.id)) + 1 : 1;
}

function startAddPin() {
  if (tempMarker) return; // a pin is already being placed

  const center = map.getCenter();

  tempMarker = L.marker(center, { draggable: true, opacity: 0.85 }).addTo(map);

  tempMarker.bindPopup(`
    <div class="pin-form" style="min-width:190px;">
      <input type="text" id="tempPinName" placeholder="Pin name" maxlength="80">
      <div class="pin-form-buttons">
        <button class="popup-route-btn" onclick="saveTempPin()">Save</button>
        <button class="popup-route-btn secondary" onclick="cancelTempPin()">Cancel</button>
      </div>
    </div>
  `, { closeOnClick: false, closeButton: false }).openPopup();

  addBtn.disabled = true;
  setStatus('Drag the pin to position it, name it, then save.');
}

function saveTempPin() {
  const input = document.getElementById('tempPinName');
  const name = input ? input.value.trim() : '';

  if (!name) {
    alert('Give the pin a name before saving.');
    return;
  }

  const pos = tempMarker.getLatLng();

  pins.push({
    id: nextId(),
    title: name,
    description: '',
    lat: pos.lat,
    lng: pos.lng
  });

  map.removeLayer(tempMarker);
  tempMarker = null;
  addBtn.disabled = false;

  renderPins();
  setStatus(`Pin "${name}" saved.`);
}

function cancelTempPin() {
  if (tempMarker) {
    map.removeLayer(tempMarker);
    tempMarker = null;
  }
  addBtn.disabled = false;
  setStatus('Add pin cancelled.');
}

function onSearchInput() {
  const q = searchInput.value.trim().toLowerCase();

  searchResults.innerHTML = '';

  if (!q) {
    searchResults.style.display = 'none';
    return;
  }

  const matches = pins.filter(p => (p.title || '').toLowerCase().includes(q)).slice(0, 8);

  if (!matches.length) {
    searchResults.style.display = 'none';
    return;
  }

  matches.forEach(poi => {
    const item = document.createElement('div');
    item.className = 'search-result';
    item.textContent = poi.title;
    item.onclick = () => goToPin(poi.id);
    searchResults.appendChild(item);
  });

  searchResults.style.display = 'block';
}

function goToPin(poiId) {
  const poi = pins.find(p => p.id === poiId);
  if (!poi) return;

  map.setView([poi.lat, poi.lng], 16);

  const marker = markers.find(m => m.poiId === poiId);
  if (marker) marker.openPopup();

  searchResults.style.display = 'none';
  searchInput.value = '';
}

function saveJSON() {
  const data = { pois: pins };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'pins.json';
  a.click();

  URL.revokeObjectURL(url);
  setStatus('JSON file saved to downloads.');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrap')) {
    searchResults.style.display = 'none';
  }
});

function startLocationTracking() {
  if (!navigator.geolocation) {
    setStatus('Geolocation not supported by this browser.');
    return;
  }

  watchId = navigator.geolocation.watchPosition(
    (position) => {
      const { latitude: lat, longitude: lng } = position.coords;

      if (!userMarker) {
        userMarker = L.circleMarker([lat, lng], {
          radius: 6,
          color: '#fff',
          weight: 2,
          fillColor: '#2f6f5e',
          fillOpacity: 1
        }).addTo(map);
        userMarker.bindPopup('You are here');

        const pulseIcon = L.divIcon({
          className: '',
          html: '<div class="location-pulse"></div>',
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });
        userPulse = L.marker([lat, lng], { icon: pulseIcon, interactive: false }).addTo(map);
      } else {
        userMarker.setLatLng([lat, lng]);
        userPulse.setLatLng([lat, lng]);
      }

      // Keep an active route glued to the live position
      if (routingControl) {
        routingControl.spliceWaypoints(0, 1, L.latLng(lat, lng));
      }
    },
    (err) => console.error('Geolocation error:', err),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
  );
}

function routeTo(poiId) {
  const poi = pins.find(p => p.id === poiId);
  if (!poi) return;

  if (!userMarker) {
    alert('Waiting for your location — allow location access and try again.');
    return;
  }

  hideRoute();

  const start = userMarker.getLatLng();

  routingControl = L.Routing.control({
    waypoints: [
      L.latLng(start.lat, start.lng),
      L.latLng(poi.lat, poi.lng)
    ],
    routeWhileDragging: false,
    addWaypoints: false,
    draggableWaypoints: false,
    router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' })
  }).addTo(map);

  addHideRouteButton();
}

let hideRouteControl = null;

function addHideRouteButton() {
  if (hideRouteControl) return;

  hideRouteControl = L.control({ position: 'topright' });

  hideRouteControl.onAdd = function () {
    const div = L.DomUtil.create('div', 'leaflet-bar');
    div.style.background = '#fff';
    div.innerHTML = '<a href="#" style="padding:4px 10px; display:block;">✕ Route</a>';
    L.DomEvent.on(div, 'click', (e) => {
      L.DomEvent.preventDefault(e);
      hideRoute();
    });
    return div;
  };

  hideRouteControl.addTo(map);
}

function hideRoute() {
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
  }
  if (hideRouteControl) {
    map.removeControl(hideRouteControl);
    hideRouteControl = null;
  }
}

loadBtn.addEventListener('click', loadJSON);
clearBtn.addEventListener('click', clearPins);
addBtn.addEventListener('click', startAddPin);
saveBtn.addEventListener('click', saveJSON);
searchInput.addEventListener('input', onSearchInput);

// --- Data hygiene: nothing here is ever written to localStorage, sessionStorage,
// or a cookie. The pin data only lives in memory for the life of this tab.
// The handlers below make sure it doesn't linger past that.

function purgePinData() {
  pins = [];
  clearMarkers();
  hideRoute();
  if (tempMarker) {
    map.removeLayer(tempMarker);
    tempMarker = null;
  }
}

// Warn before an accidental close/reload so unsaved pins aren't lost silently.
window.addEventListener('beforeunload', (e) => {
  if (pins.length > 0) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Wipe the data as the page is actually torn down.
window.addEventListener('pagehide', purgePinData);

// Some browsers restore a page from the back/forward cache instead of
// re-running this script from scratch, which could resurrect old pin data.
// Force a clean reload in that case so nothing survives.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    location.reload();
  }
});

startLocationTracking();
</script>
