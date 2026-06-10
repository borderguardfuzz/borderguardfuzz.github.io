---
layout: page
title: User details
permalink: /online/user/
robots: noindex, nofollow, nomimageindex, notranslate, noai, nosnippet, noarchive
---

<style>
div.side {
    display: none;
}

div.content {
    width: 980px !important
}

div.headMenu {
	POSITION: relative;
	PADDING-BOTTOM: 0px;
	MARGIN: 0px;
	PADDING-LEFT: 0px;
	WIDTH: 980px;
	PADDING-RIGHT: 0px;
	DISPLAY: block;
	background: transparent url(/assets/i/bg_horizontal-menu.jpg) no-repeat 0px -7px;
	HEIGHT: 52px;
	OVERFLOW: hidden;
	PADDING-TOP: 0px
}

div.loggedin-topbox {
    display: block !important;
}

.card {
    width: 420px;
    background: #f9f9f9;
    border: 1px solid #d9d9d9;
    border-radius: 6px;

    font-family: "Segoe UI", Tahoma, Arial, sans-serif;
    color: #333;

    box-shadow: 0 1px 3px rgba(0,0,0,0.15);
}

.card h2 {
    margin: 0;
    padding: 12px 15px;
    font-size: 18px;
    font-weight: normal;

    background: linear-gradient(#ffffff, #e9e9e9);
    border-bottom: 1px solid #d0d0d0;
}

.loading {
    text-align: center;
    padding: 25px 0;
}

.loading img {
    width: 24px;
    height: 24px;
    opacity: 0.7;
}

.user-content {
    padding: 15px;
}

.user-content.hidden {
    display: none;
}

/* Profile image */
.user-picture {
    width: 64px;
    height: 64px;
    border-radius: 4px;
    border: 1px solid #ccc;

    display: block;
    margin-bottom: 12px;
    background: #fff;
}

/* Labels like old admin panels */
.label {
    font-size: 11px;
    text-transform: uppercase;
    color: #777;

    margin-top: 10px;
    margin-bottom: 2px;
    letter-spacing: 0.5px;
}

/* Values */
.user-name,
.user-email,
.user-id {
    font-size: 13px;
    padding: 6px 8px;

    background: #fff;
    border: 1px solid #ddd;
    border-radius: 3px;
}

/* Hover feel like old dashboards */
.user-content div:not(.label):hover {
    border-color: #bdbdbd;
}
    </style>

<div class="headMenu">

</div>

<div class="card">
    <h2>User Details</h2>
    <div class="loading"><img src="/assets/i/ajax-loader.gif" alt="loading"></div>
                    <div class="user-content">
                        <img class="user-picture" src="" alt="Profile picture">
                        <div class="label">Name</div>
                        <div class="user-name"></div>
                        <div class="label">Email</div>
                        <div class="user-email"></div>
                        <div class="label">User ID</div>
                        <div class="user-id"></div>
                    </div>
</div>

<script>
let auth0Client = null;

async function initAuth0() {
    auth0Client = await auth0.createAuth0Client({
        domain: "sorbitol.eu.auth0.com",
        clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",
        authorizationParams: {
            redirect_uri: window.location.origin + "/user"
        },
        cacheLocation: "localstorage"
    });
}

async function loadUser() {
    const isAuth = await auth0Client.isAuthenticated();

    if (!isAuth) {
        // not logged in → send to login
        await auth0Client.loginWithRedirect({
            authorizationParams: {
                redirect_uri: window.location.origin + "/user"
            }
        });
        return;
    }

    const user = await auth0Client.getUser();

    document.getElementById("user-picture").src = user.picture || "";
    document.getElementById("user-name").textContent = user.name || "N/A";
    document.getElementById("user-email").textContent = user.email || "N/A";
    document.getElementById("user-id").textContent = user.sub || "N/A";

    document.getElementById("loading").style.display = "none";
    document.getElementById("user-content").classList.remove("hidden");
}

window.addEventListener("load", async function () {

    await initAuth0();

    // handle redirect callback
    if (window.location.search.includes("code=") &&
        window.location.search.includes("state=")) {

        await auth0Client.handleRedirectCallback();

        window.history.replaceState({}, document.title, "/user");
    }

    await loadUser();

});
</script>