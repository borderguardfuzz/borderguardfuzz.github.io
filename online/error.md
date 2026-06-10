---
layout: page
title: An error has occured
permalink: /online/error/
robots: noindex, nofollow, nomimageindex, notranslate, noai, nosnippet, noarchive
---

<div class="page error-page">
    <h2>Authentication Error</h2>
    <div id="error-box">
        <img src="/assets/i/ajax-loader.gif" alt="loading">
    </div>
</div>

<script>
(function () {

    function getQueryParam(name) {
        var results = new RegExp('[\\?&]' + name + '=([^&#]*)')
            .exec(window.location.href);

        if (!results) {
            return null;
        }

        return decodeURIComponent(results[1]) || null;
    }

    var error = getQueryParam("error");

    var errors = {

        AUTH0_NOT_LOADED: {
            code: 1000,
            title: "Auth0 Script Missing",
            message: "The authentication system could not be initialized."
        },

        INVALID_SESSION: {
            code: 1001,
            title: "Invalid Session",
            message: "The login session is invalid."
        },

        SESSION_MISSING: {
            code: 1002,
            title: "Session Missing",
            message: "No active login session was found."
        },

        LOGIN_REQUIRED: {
            code: 1003,
            title: "Login Required",
            message: "You must log in to access this page."
        },

        ACCESS_DENIED: {
            code: 1004,
            title: "Access Denied",
            message: "Authentication was denied."
        },

        CONSENT_REQUIRED: {
            code: 1005,
            title: "Consent Required",
            message: "Additional user consent is required."
        },

        INVALID_TOKEN: {
            code: 1006,
            title: "Invalid Token",
            message: "The authentication token is invalid."
        },

        TOKEN_EXPIRED: {
            code: 1007,
            title: "Token Expired",
            message: "Your session expired. Please log in again."
        },

        NETWORK_ERROR: {
            code: 1008,
            title: "Network Error",
            message: "The authentication server could not be reached."
        },

        UNKNOWN_AUTH_ERROR: {
            code: 1099,
            title: "Unknown Error",
            message: "An unknown authentication error occurred."
        },

        LOGIN_FAILED: {
    code: 1010,
    title: "Login Failed",
    message: "The authentication request could not be completed."
},

LOGOUT_FAILED: {
    code: 1011,
    title: "Logout Failed",
    message: "The logout request failed."
},

CALLBACK_FAILED: {
    code: 1012,
    title: "Authentication Callback Failed",
    message: "The login callback could not be processed."
},

AUTH0_INIT_FAILED: {
    code: 1013,
    title: "Auth0 Initialization Failed",
    message: "The authentication system could not start."
},

USER_LOAD_FAILED: {
    code: 1014,
    title: "User Data Failed",
    message: "User profile information could not be loaded."
},

AUTH_CALLBACK_FAILED: {
    code: 1015,
    title: "Authentication Processing Failed",
    message: "The authentication response was invalid."
}

    };

    if (!error) {
    error = "UNKNOWN_AUTH_ERROR";
}

var key = error.toUpperCase();
var data = errors[key];

    if (!data) {

        data = {
            code: 9999,
            title: "Undefined Error",
            message: "An undefined authentication error occurred."
        };

    }

    document.getElementById("error-box").innerHTML =
        '<h2>Error ' + data.code + '</h2>' +
        '<p><strong>' + data.title + '</strong></p>' +
        '<p>' + data.message + '</p>';

})();
</script>