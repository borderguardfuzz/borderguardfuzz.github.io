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
    height: 100%;

}



.toolbar {

    position: absolute;

    top: 60px;
    left: 60px;

    z-index: 1000;

    background: white;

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

    background: white;

    padding: 30px;

    border-radius: 12px;

    text-align: center;

    min-width: 320px;

}

#statusBar {

    display: flex;

    gap: 8px;

    justify-content: center;

    margin-top: 5px;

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

<script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
