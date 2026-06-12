// Begining of fuckass Auth0 script because I hate my life.
(function () {

    var auth0Client;

    function requireAuthOrRedirect(isAuthenticated) {
        if (isAuthenticated) return;

        var path = window.location.pathname;

        var protectedRoutes = [
            "/online",
            "/online/",
            "/online/user",
            "/online/logout"
        ];

        for (var i = 0; i < protectedRoutes.length; i++) {
            if (path === protectedRoutes[i]) {
                window.location.replace("/online/login");
                return;
            }
        }
    }

    function addClass(selector, className) {
        var elements = document.querySelectorAll(selector);

        for (var i = 0; i < elements.length; i++) {
            elements[i].classList.add(className);
        }
    }

    function removeClass(selector, className) {
        var elements = document.querySelectorAll(selector);

        for (var i = 0; i < elements.length; i++) {
            elements[i].classList.remove(className);
        }
    }

    function setText(selector, value) {
        var elements = document.querySelectorAll(selector);

        for (var i = 0; i < elements.length; i++) {
            elements[i].innerHTML = value || "";
        }
    }

    async function updateUserInterface() {

    var isAuthenticated = await auth0Client.isAuthenticated();

    if (isAuthenticated) {

        addClass(".notloggedin", "hidden");

        removeClass(".loggedin", "hidden");
        removeClass(".loggedin-topbox", "hidden");
        removeClass(".logout-btn", "hidden");

        var user = await auth0Client.getUser();

        setText(".user-name", user.name);
        setText(".user-email", user.email);
        setText(".user-picture", user.picture);
        setText(".user-id", user.sub);

        var provider = "";

        if (user.sub) {
            provider = user.sub.split("|")[0];
        }

        setText(".user-provider", provider);

        var pictures = document.querySelectorAll(".user-picture");

        for (var i = 0; i < pictures.length; i++) {
            if (pictures[i].tagName.toLowerCase() === "img") {
                pictures[i].src = user.picture || "";
            }
        }

    } else {

        removeClass(".notloggedin", "hidden");

        addClass(".loggedin", "hidden");
        addClass(".loggedin-topbox", "hidden");
        addClass(".logout-btn", "hidden");

        setText(".user-name", "");
        setText(".user-email", "");
        setText(".user-id", "");
        setText(".user-provider", "");

        var pictures = document.querySelectorAll(".user-picture");

        for (var j = 0; j < pictures.length; j++) {
            if (pictures[j].tagName.toLowerCase() === "img") {
                pictures[j].src = "";
            }
        }
    }

    var loading = document.querySelector(".loading");

    if (loading) {
        loading.style.display = "none";
    }

    var userContent = document.getElementById("user-content");

    if (userContent) {
        userContent.style.display = "block";
    }
}

    async function initAuth() {

        auth0Client = await auth0.createAuth0Client({
            domain: "sorbitol.eu.auth0.com",
            clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",
            authorizationParams: {
                redirect_uri: window.location.origin + "/online/"
            }
        });

        if (
            window.location.search.indexOf("code=") > -1 &&
            window.location.search.indexOf("state=") > -1
        ) {

            try {

                await auth0Client.handleRedirectCallback();

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

            } catch (e) {
                console.log(e);
            }
        }

        await updateUserInterface();

        var loginButtons = document.querySelectorAll(".login-btn");

        for (var i = 0; i < loginButtons.length; i++) {

            loginButtons[i].onclick = function (e) {

                e.preventDefault();

                var connection = this.getAttribute("data-connection");

                auth0Client.loginWithRedirect({
                    authorizationParams: {
                        connection: connection
                    }
                });
            };
        }

        var logoutButtons = document.querySelectorAll(".logout-btn");

        for (var j = 0; j < logoutButtons.length; j++) {

            logoutButtons[j].onclick = function (e) {

                e.preventDefault();

                auth0Client.logout({
                    logoutParams: {
                        returnTo: window.location.origin + "/online/logout/"
                    }
                });
            };
        }
    }

    window.addEventListener("load", function () {
        initAuth();
    });

})();