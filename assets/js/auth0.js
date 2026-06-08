let auth0Client = null;

async function initAuth0() {
    auth0Client = await auth0.createAuth0Client({
        domain: "sorbitol.eu.auth0.com",
        clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",
        authorizationParams: {
            redirect_uri: window.location.origin
        },
        cacheLocation: "localstorage"
    });
}

function bindLoginButtons() {
    var buttons = document.getElementsByClassName("login-btn");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", async function (e) {
            e.preventDefault();

            var connection = this.getAttribute("data-connection");

            await auth0Client.loginWithRedirect({
                authorizationParams: {
                    connection: connection
                }
            });
        });
    }
}

function bindLogoutButtons() {
    var buttons = document.getElementsByClassName("logout-btn");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function (e) {
            e.preventDefault();

            auth0Client.logout({
                logoutParams: {
                    returnTo: window.location.origin
                }
            });
        });
    }
}

function showLoggedIn() {
    var nl = document.getElementsByClassName("notloggedin");
    var l = document.getElementsByClassName("loggedin");
    var top = document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < nl.length; i++) nl[i].style.display = "none";
    for (var i = 0; i < l.length; i++) l[i].style.display = "block";
    for (var i = 0; i < top.length; i++) top[i].style.display = "block";
}

function showLoggedOut() {
    var nl = document.getElementsByClassName("notloggedin");
    var l = document.getElementsByClassName("loggedin");
    var top = document.getElementsByClassName("loggedin-topbox");

    for (var i = 0; i < nl.length; i++) nl[i].style.display = "block";
    for (var i = 0; i < l.length; i++) l[i].style.display = "none";
    for (var i = 0; i < top.length; i++) top[i].style.display = "none";
}

async function updateUI() {
    const isAuthenticated = await auth0Client.isAuthenticated();

    if (isAuthenticated) {
        showLoggedIn();

        const user = await auth0Client.getUser();
        console.log("Logged in user:", user);
    } else {
        showLoggedOut();
    }
}

window.addEventListener("load", async function () {

    await initAuth0();

    // Handle redirect from Auth0
    if (window.location.search.includes("code=") &&
        window.location.search.includes("state=")) {

        await auth0Client.handleRedirectCallback();

        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const isAuthenticated = await auth0Client.isAuthenticated();

    console.log("Authenticated:", isAuthenticated);

    if (isAuthenticated) {
        showLoggedIn();

        const user = await auth0Client.getUser();
        console.log("User:", user);
    } else {
        showLoggedOut();
    }

    bindLoginButtons();
    bindLogoutButtons();
});

(function () {

    function redirectError(code) {
        window.location.href = "/online/error/?error=" + encodeURIComponent(code);
    }

    if (!window.auth0) {
        redirectError("AUTH0_NOT_LOADED");
        return;
    }

    var auth0Client = new auth0.WebAuth({
        domain: 'YOUR_DOMAIN',
        clientID: 'YOUR_CLIENT_ID',
        redirectUri: window.location.origin + '/online/user/',
        responseType: 'token id_token',
        scope: 'openid profile email'
    });

    window.handleAuthCallback = function () {

        auth0Client.parseHash(function (err, authResult) {

            if (err) {

                console.log("Auth error:", err);

                if (err.error) {

                    var code = err.error.toUpperCase();

                    if (
                        code === "LOGIN_REQUIRED" ||
                        code === "INVALID_SESSION" ||
                        code === "CONSENT_REQUIRED" ||
                        code === "ACCESS_DENIED"
                    ) {
                        redirectError(code);
                        return;
                    }

                }

                if (
                    err.description &&
                    err.description.toLowerCase().indexOf("login required") !== -1
                ) {
                    redirectError("LOGIN_REQUIRED");
                    return;
                }

                redirectError("SESSION_MISSING");
                return;
            }

            if (!authResult || !authResult.idToken) {
                redirectError("INVALID_SESSION");
                return;
            }

            localStorage.setItem("access_token", authResult.accessToken);
            localStorage.setItem("id_token", authResult.idToken);

            window.location.href = "/online/user/";
        });
    };

    window.checkSession = function () {

        var token = localStorage.getItem("id_token");

        if (!token) {
            redirectError("SESSION_MISSING");
            return false;
        }

        return true;
    };

})();

var token = localStorage.getItem("id_token");

if (!token || token === "undefined" || token === "null") {

    localStorage.removeItem("id_token");
    localStorage.removeItem("access_token");

    window.location.href = "/online/error/?error=LOGIN_REQUIRED";
}

localStorage.removeItem("id_token");
localStorage.removeItem("access_token");

window.location.href = "/";