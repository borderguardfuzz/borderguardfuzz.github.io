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
            window.history.replaceState({}, document.title, window.location.pathname);
        } catch (e) {
            window.location.href = "/online/error/?error=callback";
            return;
        }
    }

    updateAuthUI();
    bindLogoutButtons();
}

async function updateAuthUI() {
    let isAuthenticated = false;

    try {
        isAuthenticated = await auth0Client.isAuthenticated();
    } catch (e) {
        window.location.href = "/online/error/?error=session";
        return;
    }

    toggleElements(".notloggedin", !isAuthenticated);
    toggleElements(".loggedin", isAuthenticated);

    const topbox = document.querySelector(".loggedin-topbox");

    if (topbox) {
        topbox.style.display = isAuthenticated ? "" : "none";
    }

    if (isAuthenticated) {
        try {
            const user = await auth0Client.getUser();

            const usernameElements = document.querySelectorAll(".auth0-username");

            usernameElements.forEach(function (el) {
                el.textContent = user.name || user.nickname || user.email;
            });

            const avatarElements = document.querySelectorAll(".auth0-avatar");

            avatarElements.forEach(function (el) {
                el.src = user.picture;
            });
        } catch (e) {}
    }
}

function toggleElements(selector, show) {
    const elements = document.querySelectorAll(selector);

    elements.forEach(function (el) {
        el.style.display = show ? "" : "none";
    });
}

function bindLogoutButtons() {
    const buttons = document.querySelectorAll(".logout-btn");

    buttons.forEach(function (button) {
        button.addEventListener("click", async function (e) {
            e.preventDefault();

            try {
                await auth0Client.logout({
                    logoutParams: {
                        returnTo: window.location.origin + "/"
                    }
                });
            } catch (err) {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = "/";
            }
        });
    });
}

async function login() {
    await auth0Client.loginWithRedirect();
}

window.login = login;

document.addEventListener("DOMContentLoaded", async function () {
    try {
        await initAuth0();
    } catch (e) {
        window.location.href = "/online/error/?error=init";
    }
});