(function () {

    var auth0Client = null;

    var AUTH0_DOMAIN = "sorbitol.eu.auth0.com"
    var AUTH0_CLIENT_ID = "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw"

    async function showLoggedIn() {

    $('.loggedin').show();
    $('.notloggedin').hide();

    try {

        var user = await auth0Client.getUser();

        if (!user) {
            redirectError("4000");
            return;
        }

        $('.user-picture').attr(
            'src',
            user.picture || '/assets/i/default-avatar.png'
        );

        $('.user-name').text(
            user.name || 'Unknown User'
        );

        $('.user-email').text(
            user.email || 'No email available'
        );

        $('.user-id').text(
            user.sub || 'Unknown ID'
        );

    } catch (e) {

        redirectError("4001");
    }
}

    function showLoggedOut() {

        $('.loggedin').hide();
        $('.notloggedin').show();
    }

    function redirectError(code) {

        window.location.href = "/error/?error=" + encodeURIComponent(code);
    }

    async function initAuth() {

        try {

            auth0Client = await auth0.createAuth0Client({

                domain: AUTH0_DOMAIN,
                clientId: AUTH0_CLIENT_ID,

                authorizationParams: {
                    redirect_uri: window.location.origin + "/online/"
                },

                cacheLocation: "localstorage",
                useRefreshTokens: true
            });

        } catch (e) {

            redirectError("1000");
            return;
        }

        try {

            var query = window.location.search;

            if (
                query.indexOf("code=") !== -1 &&
                query.indexOf("state=") !== -1
            ) {

                try {

                    await auth0Client.handleRedirectCallback();

                    window.history.replaceState(
                        {},
                        document.title,
                        "/online/"
                    );

                } catch (err) {

                    redirectError("1001");
                    return;
                }
            }

            var isAuthenticated = false;

            try {

                isAuthenticated = await auth0Client.isAuthenticated();

            } catch (e) {

                redirectError("1002");
                return;
            }

            if (isAuthenticated) {

    await showLoggedIn();

                if (
                    window.location.pathname === "/" ||
                    window.location.pathname === "/index.html"
                ) {

                    window.location.href = "/online/";
                    return;
                }

            } else {

                showLoggedOut();
            }

        } catch (e) {

            redirectError("9999");
        }

        try {
    console.log("AUTH DEBUG: creating client...");

    auth0Client = await auth0.createAuth0Client({
        domain: AUTH0_DOMAIN,
        clientId: AUTH0_CLIENT_ID,
        authorizationParams: {
            redirect_uri: window.location.origin + "/online/"
        },
        cacheLocation: "localstorage",
        useRefreshTokens: true
    });

    console.log("AUTH DEBUG: client created");
}
catch (e) {
    console.log("AUTH DEBUG: client creation failed", e);
    redirectError("1000", e);
    return;
}
    }

    $(document).ready(function () {

        initAuth();

        $('.login-btn').click(async function (e) {

            e.preventDefault();

            var connection = $(this).data('connection');

            if (!connection) {

                redirectError("2000");
                return;
            }

            try {

                await auth0Client.loginWithRedirect({

                    authorizationParams: {
                        connection: connection,
                        redirect_uri: window.location.origin + "/online/"
                    }
                });

            } catch (err) {

                redirectError("2001");
            }
        });

        $('.logout-btn').click(async function (e) {

            e.preventDefault();

            try {

                await auth0Client.logout({

                    logoutParams: {
                        returnTo: window.location.origin
                    }
                });

            } catch (err) {

                redirectError("3000");
            }
        });
    });

})();