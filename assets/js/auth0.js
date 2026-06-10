/*
    Prevent redeclaration errors
*/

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
   LOGIN BUTTONS
========================= */

function bindLoginButtons() {

    var buttons =
        document.getElementsByClassName("login-btn");

    for (var i = 0; i < buttons.length; i++) {

        buttons[i].addEventListener("click", async function (e) {

            e.preventDefault();

            var connection =
                this.getAttribute("data-connection");

            try {

                await window.auth0Client.loginWithRedirect({

                    authorizationParams: {
                        connection: connection
                    }

                });

            } catch (err) {

                console.error("Login failed:", err);

            }

        });

    }

}

/* =========================
   LOGOUT BUTTONS
========================= */

function bindLogoutButtons() {

    var buttons =
        document.getElementsByClassName("logout-btn");

    for (var i = 0; i < buttons.length; i++) {

        buttons[i].addEventListener("click", function (e) {

            e.preventDefault();

            try {

                window.auth0Client.logout({

                    logoutParams: {
                        returnTo: window.location.origin
                    }

                });

            } catch (err) {

                console.error("Logout failed:", err);

            }

        });

    }

}

/* =========================
   LOGGED IN UI
========================= */

function showLoggedIn() {

    var notLogged =
        document.getElementsByClassName("notloggedin");

    var logged =
        document.getElementsByClassName("loggedin");

    for (var i = 0; i < notLogged.length; i++) {
        notLogged[i].style.display = "none";
    }

    for (var i = 0; i < logged.length; i++) {
        logged[i].style.display = "block";
    }

}

/* =========================
   LOGGED OUT UI
========================= */

function showLoggedOut() {

    var notLogged =
        document.getElementsByClassName("notloggedin");

    var logged =
        document.getElementsByClassName("loggedin");

    for (var i = 0; i < notLogged.length; i++) {
        notLogged[i].style.display = "block";
    }

    for (var i = 0; i < logged.length; i++) {
        logged[i].style.display = "none";
    }

}

/* =========================
   USER DATA
========================= */

async function loadUserData() {

    const isAuthenticated =
        await window.auth0Client.isAuthenticated();

    if (!isAuthenticated) {

        showLoggedOut();

        return;
    }

    showLoggedIn();

    const user =
        await window.auth0Client.getUser();

    console.log("User:", user);

    if (document.getElementsByClassName("user-picture")[0]) {

        document.getElementsByClassName("user-picture")[0].src =
            user.picture || "";

    }

    if (document.getElementsByClassName("user-name")[0]) {

        document.getElementsByClassName("user-name")[0].textContent =
            user.name || "N/A";

    }

    if (document.getElementsByClassName("user-email")[0]) {

        document.getElementsByClassName("user-email")[0].textContent =
            user.email || "N/A";

    }

    if (document.getElementsByClassName("user-id")[0]) {

        document.getElementsByClassName("user-id")[0].textContent =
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
            Handle Auth0 callback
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

        bindLoginButtons();

        bindLogoutButtons();

        await loadUserData();

    } catch (err) {

        console.error("Auth0 error:", err);

    }

});