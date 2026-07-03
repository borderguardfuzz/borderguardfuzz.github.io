---
layout: page
title: Merre az arra?
permalink: /merreazarra/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---

<link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.css" />

<style>
  :root {
    --ink: #1b1f1d;
    --paper: #f6f4ef;
    --accent: #2f6f5e;
    --accent-soft: rgba(47, 111, 94, 0.15);
    --line: #d8d3c6;
  }
 
  * { box-sizing: border-box; }
 
  html, body {
    margin: 0;
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: var(--ink);
    background: var(--paper);
  }
 
  #map {
    position: absolute;
    inset: 0;
  }
 
  .panel {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 1000;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: 0 4px 14px rgba(0,0,0,0.12);
    min-width: 210px;
  }
 
  .panel h1 {
    margin: 0 0 2px;
    font-size: 14px;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: var(--accent);
  }
 
  button {
    padding: 9px 12px;
    border: none;
    border-radius: 7px;
    cursor: pointer;
    background: var(--accent);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    transition: opacity 0.15s ease;
  }
 
  button:hover { opacity: 0.88; }
  button:disabled { opacity: 0.4; cursor: not-allowed; }
 
  button.secondary {
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--accent);
  }
 
  #status {
    font-size: 12px;
    color: #666;
    min-height: 16px;
  }
 
  .popup-title { font-weight: 700; margin: 0 0 4px; }
  .popup-desc { margin: 0 0 8px; font-size: 13px; }
  .popup-route-btn {
    padding: 6px 10px;
    font-size: 12px;
  }
 
  .location-pulse {
    width: 26px;
    height: 26px;
    background: var(--accent-soft);
    border-radius: 50%;
    animation: pulse 2s infinite;
  }
 
  .search-wrap {
    position: relative;
  }
 
  #searchInput {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: 7px;
    font-size: 13px;
    background: #fff;
    color: var(--ink);
  }
 
  #searchInput:focus {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
 
  #searchResults {
    display: none;
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 7px;
    box-shadow: 0 4px 14px rgba(0,0,0,0.12);
    max-height: 200px;
    overflow-y: auto;
    z-index: 1001;
  }
 
  .search-result {
    padding: 8px 10px;
    font-size: 13px;
    cursor: pointer;
  }
 
  .search-result:hover {
    background: var(--accent-soft);
  }
 
  .pin-form input[type="text"] {
    width: 100%;
    padding: 5px 7px;
    margin-bottom: 6px;
    border: 1px solid var(--line);
    border-radius: 5px;
    font-size: 13px;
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
 
startLocationTracking();
</script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.css" />
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.js"></script>
