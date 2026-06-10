(function () {

    var auth0Client = null;

    var AUTH0_DOMAIN = "sorbitol.eu.auth0.com"
    var AUTH0_CLIENT_ID = "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw"

    function showLoggedIn() {

        $('.loggedin').show();
        $('.notloggedin').hide();
        $('#hipernet').show();
    }

    function showLoggedOut() {

        $('.loggedin').hide();
        $('.notloggedin').show();
        $('#hipernet').hide();
    }

    function goError(code) {

        window.location.href = "/error/?error=" + code;
    }

    async function init() {

        try {

            auth0Client = await auth0.createAuth0Client({

                domain: DOMAIN,
                clientId: CLIENT_ID,

                authorizationParams: {
                    redirect_uri: window.location.origin + "/online/"
                }
            });

        } catch (e) {

            goError("1000");
            return;
        }

        try {

            var q = window.location.search;

            if (q.indexOf("code=") !== -1 &&
                q.indexOf("state=") !== -1) {

                await auth0Client.handleRedirectCallback();

                window.history.replaceState(
                    {},
                    document.title,
                    "/online/"
                );
            }

            var loggedIn = await auth0Client.isAuthenticated();

            if (loggedIn) {

                showLoggedIn();

                if (window.location.pathname === "/" ||
                    window.location.pathname === "/index.html") {

                    window.location.href = "/online/";
                }

            } else {

                showLoggedOut();
            }

        } catch (e) {

            goError("9999");
        }
    }

    $(document).ready(function () {

        init();

        $('.login-btn').click(function (e) {

            e.preventDefault();

            var conn = $(this).attr('data-connection');

            if (!conn) {
                goError("2000");
                return;
            }

            auth0Client.loginWithRedirect({

                authorizationParams: {
                    connection: conn,
                    redirect_uri: window.location.origin + "/online/"
                }

            }).catch(function () {

                goError("2001");
            });
        });

        $('.logout-btn').click(function (e) {

            e.preventDefault();

            auth0Client.logout({

                logoutParams: {
                    returnTo: window.location.origin
                }

            }).catch(function () {

                goError("3000");
            });
        });

    });

})();