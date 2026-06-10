let auth0Client = null;

/* =========================
   INIT AUTH0
========================= */

async function initAuth0() {

    auth0Client = await auth0.createAuth0Client({
        domain: "sorbitol.eu.auth0.com",
        clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",

        authorizationParams: {
            redirect_uri: window.location.origin + "/online/user/"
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

    var buttons = document.getElementsByClassName("login-btn");

    for (var i = 0; i < buttons.length; i++) {

        buttons[i].addEventListener("click", async function (e) {

            e.preventDefault();

            var connection =
                this.getAttribute("data-connection");

            try {

                await auth0Client.loginWithRedirect({
                    authorizationParams: {
                        connection: connection
                    }
                });

            } catch (err) {

                console.error("Login failed:", err);

                window.location.href =
                    "/online/error/?error=LOGIN_FAILED";

            }

        });

    }

}

/* =========================
   LOGOUT BUTTONS
========================= */

function bindLogoutButtons() {

    var buttons = document.getElementsByClassName("logout-btn");

    for (var i = 0; i < buttons.length; i++) {

        buttons[i].addEventListener("click", function (e) {

            e.preventDefault();

            try {

                auth0Client.logout({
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
   SHOW LOGGED IN UI
========================= */

function showLoggedIn() {

    var loggedOut =
        document.getElementsByClassName("notloggedin");

    var loggedIn =
        document.getElementsByClassName("loggedin");

    var topbox =
        document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < loggedOut.length; i++) {
        loggedOut[i].style.display = "none";
    }

    for (var i = 0; i < loggedIn.length; i++) {
        loggedIn[i].style.display = "block";
    }

    for (var i = 0; i < topbox.length; i++) {
        topbox[i].style.display = "block";
    }

}

/* =========================
   SHOW LOGGED OUT UI
========================= */

function showLoggedOut() {

    var loggedOut =
        document.getElementsByClassName("notloggedin");

    var loggedIn =
        document.getElementsByClassName("loggedin");

    var topbox =
        document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < loggedOut.length; i++) {
        loggedOut[i].style.display = "block";
    }

    for (var i = 0; i < loggedIn.length; i++) {
        loggedIn[i].style.display = "none";
    }

    for (var i = 0; i < topbox.length; i++) {
        topbox[i].style.display = "none";
    }

}

/* =========================
   LOAD USER DATA
========================= */

async function loadUserData() {

    const isAuthenticated =
        await auth0Client.isAuthenticated();

    if (!isAuthenticated) {
        showLoggedOut();
        return;
    }

    showLoggedIn();

    try {

        const user =
            await auth0Client.getUser();

        console.log("Logged in user:", user);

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

    } catch (err) {

        console.error("Failed loading user:", err);

        window.location.href =
            "/online/error/?error=USER_LOAD_FAILED";

    }

}

/* =========================
   MAIN
========================= */

window.addEventListener("load", async function () {

    try {

        await initAuth0();

        bindLoginButtons();

        bindLogoutButtons();

        /* Handle Auth0 redirect callback */

        if (
            window.location.search.includes("code=") &&
            window.location.search.includes("state=")
        ) {

            try {

                await auth0Client.handleRedirectCallback();

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

            } catch (err) {

                console.error("Callback failed:", err);

                window.location.href =
                    "/online/error/?error=CALLBACK_FAILED";

                return;
            }

        }

        await loadUserData();

    } catch (err) {

        console.error("Auth0 init failed:", err);

        window.location.href =
            "/online/error/?error=AUTH0_INIT_FAILED";

    }

});