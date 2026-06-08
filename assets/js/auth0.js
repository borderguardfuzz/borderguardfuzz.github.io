var auth0Client = null;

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

// LOGIN BUTTONS (works in both locations)
$(document).delegate('.login-btn', 'click', async function (e) {
    e.preventDefault();

    var connection = $(this).data('connection');

    await auth0Client.loginWithRedirect({
        authorizationParams: {
            connection: connection
        }
    });
});

// LOGOUT BUTTONS
$(document).delegate('.logout-btn', 'click', function (e) {
    e.preventDefault();

    auth0Client.logout({
        logoutParams: {
            returnTo: window.location.origin
        }
    });
});

// UI STATE CONTROL
function showLoggedIn() {
    $('.notloggedin').hide();
    $('.loggedin').show();
    $('.loggedin-topbox').show();
}

function showLoggedOut() {
    $('.notloggedin').show();
    $('.loggedin').hide();
    $('.loggedin-topbox').hide();
}

// CHECK AUTH STATE
async function updateUI() {
    var isAuth = await auth0Client.isAuthenticated();

    if (isAuth) {
        showLoggedIn();

        var user = await auth0Client.getUser();
        console.log("User:", user);
    } else {
        showLoggedOut();
    }
}

$(document).ready(async function () {

    await initAuth0();

    // handle redirect after login
    if (window.location.search.includes("code=") &&
        window.location.search.includes("state=")) {

        await auth0Client.handleRedirectCallback();

        window.history.replaceState({}, document.title, window.location.pathname);
    }

    await updateUI();
});