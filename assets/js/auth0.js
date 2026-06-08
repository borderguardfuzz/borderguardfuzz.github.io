// Begining of fuckass Auth0 code. Don't ask why I use it, I just do. It's not like I have a choice, right? Right?
let auth0Client = null;

async function initAuth0() {
    auth0Client = await auth0.createAuth0Client({
        domain: "sorbitol.eu.auth0.com",
        clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",
        authorizationParams: {
            redirect_uri: window.location.origin + "/online/user/"
        },
        cacheLocation: "localstorage"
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
        } catch (err) {
            window.location.href = "/online/error/?error=callback";
            return;
        }
    }

    bindLoginButtons();
    bindLogoutButtons();

    await updateAuthUI();
}

function toggle(selector, show) {
    const elements = document.querySelectorAll(selector);

    elements.forEach(function (element) {
        element.style.display = show ? "" : "none";
    });
}

async function updateAuthUI() {
    let loggedIn = false;

    try {
        loggedIn = await auth0Client.isAuthenticated();
    } catch (err) {
        window.location.href = "/online/error/?error=session";
        return;
    }

    toggle(".notloggedin", !loggedIn);
    toggle(".loggedin", loggedIn);

    const topbox = document.querySelector(".loggedin-topbox");

    if (topbox) {
        topbox.style.display = loggedIn ? "" : "none";
    }

    if (!loggedIn) {
        return;
    }

    try {
        const user = await auth0Client.getUser();

        const usernames = document.querySelectorAll(".auth0-name");

        usernames.forEach(function (element) {
            element.textContent =
                user.name ||
                user.nickname ||
                user.email ||
                "User";
        });

        const avatars = document.querySelectorAll(".auth0-avatar");

        avatars.forEach(function (element) {
            element.src = user.picture;
        });
    } catch (err) {}
}

function bindLoginButtons() {
    const buttons = document.querySelectorAll(".login-btn");

    buttons.forEach(function (button) {
        button.addEventListener("click", async function (e) {
            e.preventDefault();

            const connection = button.getAttribute("data-connection");

            try {
                await auth0Client.loginWithRedirect({
                    authorizationParams: {
                        connection: connection
                    }
                });
            } catch (err) {
                window.location.href = "/online/error/?error=login";
            }
        });
    });
}

function bindLogoutButtons() {
    const buttons = document.querySelectorAll(".logout-btn");

    buttons.forEach(function (button) {
        button.addEventListener("click", async function (e) {
            e.preventDefault();

            try {
                localStorage.clear();
                sessionStorage.clear();

                await auth0Client.logout({
                    logoutParams: {
                        returnTo: window.location.origin + "/"
                    }
                });
            } catch (err) {
                window.location.href = "/";
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", async function () {
    try {
        await initAuth0();
    } catch (err) {
        window.location.href = "/online/error/?error=init";
    }
});