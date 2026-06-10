window.auth0Client = window.auth0Client || null;

/* =========================
   INIT AUTH0
========================= */

async function initAuth0() {

    if (window.auth0Client) {
        return;
    }

    window.auth0Client =
        await auth0.createAuth0Client({

            domain: "sorbitol.eu.auth0.com",

            clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",

            authorizationParams: {
                redirect_uri:
                    window.location.origin + "/online/user/"
            },

            cacheLocation: "localstorage",

            useRefreshTokens: true

        });

    console.log("Auth0 initialized");

}

/* =========================
   LOGIN HANDLER
========================= */

document.addEventListener("click", async function (e) {

    var button = e.target.closest(".login-btn");

    if (!button) {
        return;
    }

    e.preventDefault();

    try {

        if (!window.auth0Client) {
            await initAuth0();
        }

        var connection =
            button.getAttribute("data-connection");

        console.log("Logging in with:", connection);

        await window.auth0Client.loginWithRedirect({

            authorizationParams: {
                connection: connection
            }

        });

    } catch (err) {

        console.error("Login error:", err);

    }

});

/* =========================
   LOGOUT HANDLER
========================= */

document.addEventListener("click", function (e) {

    var button = e.target.closest(".logout-btn");

    if (!button) {
        return;
    }

    e.preventDefault();

    try {

        window.auth0Client.logout({

            logoutParams: {
                returnTo: window.location.origin
            }

        });

    } catch (err) {

        console.error("Logout error:", err);

    }

});

/* =========================
   USER DATA
========================= */

async function loadUserData() {

    const isAuthenticated =
        await window.auth0Client.isAuthenticated();

    if (!isAuthenticated) {

        document.body.classList.add("logged-out");
        document.body.classList.remove("logged-in");

        return;
    }

    document.body.classList.add("logged-in");
    document.body.classList.remove("logged-out");

    const user =
        await window.auth0Client.getUser();

    console.log("User:", user);

    if (document.querySelector(".user-picture")) {
        document.querySelector(".user-picture").src =
            user.picture || "";
    }

    if (document.querySelector(".user-name")) {
        document.querySelector(".user-name").textContent =
            user.name || "N/A";
    }

    if (document.querySelector(".user-email")) {
        document.querySelector(".user-email").textContent =
            user.email || "N/A";
    }

    if (document.querySelector(".user-id")) {
        document.querySelector(".user-id").textContent =
            user.sub || "N/A";
    }

}

/* =========================
   MAIN
========================= */

window.addEventListener("load", async function () {

    try {

        await initAuth0();

        /*
            Handle callback
        */

        if (
            window.location.search.includes("code=") &&
            window.location.search.includes("state=")
        ) {

            await window.auth0Client.handleRedirectCallback();

            window.history.replaceState(
                {},
                document.title,
                window.location.pathname
            );

        }

        await loadUserData();

    } catch (err) {

        console.error("Auth0 startup error:", err);

    }

});