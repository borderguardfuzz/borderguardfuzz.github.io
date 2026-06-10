(function () {

    var auth0Client = null;

    var AUTH0_DOMAIN = "sorbitol.eu.auth0.com";
    var AUTH0_CLIENT_ID = "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw";

    function redirectError(code) {

        window.location.href =
            "/error/?error=" + encodeURIComponent(code);
    }

    function showLoggedOut() {

        $('.loggedin').hide();
        $('.notloggedin').show();
        $('#hipernet').hide();
    }

    async function showLoggedIn() {

        $('.loggedin').show();
        $('.notloggedin').hide();
        $('#hipernet').show();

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
                user.email || 'No email'
            );

            $('.user-id').text(
                user.sub || 'Unknown ID'
            );

        } catch (e) {

            console.error(e);
            redirectError("4001");
        }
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

            console.error(e);
            redirectError("1000");
            return;
        }

        try {

            var query = window.location.search;

            if (query.indexOf("code=") !== -1 &&
                query.indexOf("state=") !== -1) {

                try {

                    await auth0Client.handleRedirectCallback();

                    window.history.replaceState(
                        {},
                        document.title,
                        "/online/"
                    );

                } catch (e) {

                    console.error(e);
                    redirectError("1001");
                    return;
                }
            }

            var loggedIn = false;

            try {

                loggedIn = await auth0Client.isAuthenticated();

            } catch (e) {

                console.error(e);
                redirectError("1002");
                return;
            }

            if (loggedIn) {

                await showLoggedIn();

                var path = window.location.pathname;

                if (path === "/" || path === "/index.html") {
                    window.location.href = "/online/";
                }

            } else {

                showLoggedOut();
            }

        } catch (e) {

            console.error(e);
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

        $('.login-btn').click(function (e) {

            e.preventDefault();

            var connection = $(this).attr('data-connection');

            if (!connection) {
                redirectError("2000");
                return;
            }

            auth0Client.loginWithRedirect({

                authorizationParams: {
                    connection: connection,
                    redirect_uri: window.location.origin + "/online/"
                }

            }).catch(function (e) {

                console.error(e);
                redirectError("2001");
            });
        });

        $('.logout-btn').click(function (e) {

            e.preventDefault();

            auth0Client.logout({

                logoutParams: {
                    returnTo: window.location.origin
                }

            }).catch(function (e) {

                console.error(e);
                redirectError("3000");
            });
        });
    });

})();