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

div.loggedin-topbox {
    display: block !important;
}
    </style>

<div class="card">
    <h2>User Details</h2>

    <div id="loading"><img src="/assets/i/ajax-loader.gif" alt="loading"></div>

    <div id="user-content" class="hidden">
        <img id="user-picture" src="" alt="Profile picture">

        <div class="label">Name</div>
        <div id="user-name"></div>

        <div class="label">Email</div>
        <div id="user-email"></div>

        <div class="label">User ID</div>
        <div id="user-id"></div>

        <br/>
        <button id="logout">Log out</button>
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

    document.getElementById("logout").addEventListener("click", function () {
        auth0Client.logout({
            logoutParams: {
                returnTo: window.location.origin
            }
        });
    });
});
</script>