// Begining of fuckass Auth0 code. Don't ask why I use it, I just do. It's not like I have a choice, right? Right?
let auth0Client = null;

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
}

function redirectError(code) {

    window.location.href =
        "/online/error/?error=" + encodeURIComponent(code);
}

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

                console.error(err);

                redirectError(
                    err.error || "LOGIN_FAILED"
                );
            }
        });
    }
}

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

                console.error(err);

                redirectError(
                    err.error || "LOGOUT_FAILED"
                );
            }
        });
    }
}

function showLoggedIn() {

    var nl =
        document.getElementsByClassName("notloggedin");

    var l =
        document.getElementsByClassName("loggedin");

    var top =
        document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < nl.length; i++) {
        nl[i].style.display = "none";
    }

    for (var i = 0; i < l.length; i++) {
        l[i].style.display = "block";
    }

    for (var i = 0; i < top.length; i++) {
        top[i].style.display = "block";
    }
}

function showLoggedOut() {

    var nl =
        document.getElementsByClassName("notloggedin");

    var l =
        document.getElementsByClassName("loggedin");

    var top =
        document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < nl.length; i++) {
        nl[i].style.display = "block";
    }

    for (var i = 0; i < l.length; i++) {
        l[i].style.display = "none";
    }

    for (var i = 0; i < top.length; i++) {
        top[i].style.display = "none";
    }
}

async function updateUI() {

    try {

        const isAuthenticated =
            await auth0Client.isAuthenticated();

        console.log(
            "Authenticated:",
            isAuthenticated
        );

        if (isAuthenticated) {

            showLoggedIn();

            const user =
                await auth0Client.getUser();

            console.log(
                "Logged in user:",
                user
            );

        } else {

            showLoggedOut();
        }

    } catch (err) {

        console.error(err);

        redirectError(
            err.error || "SESSION_CHECK_FAILED"
        );
    }
}

window.addEventListener("load", async function () {

    try {

        await initAuth0();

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

                console.error(err);

                redirectError(
                    err.error || "AUTH_CALLBACK_FAILED"
                );

                return;
            }
        }

        await updateUI();

        bindLoginButtons();
        bindLogoutButtons();

    } catch (err) {

        console.error(err);

        redirectError("AUTH_INIT_FAILED");
    }
});