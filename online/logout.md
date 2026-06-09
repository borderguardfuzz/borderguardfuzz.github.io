---
layout: page
title: Log off
permalink: /online/logout/
robots: noindex, nofollow, nomimageindex, notranslate, noai, nosnippet, noarchive
---

<h2>Logging off...</h2>
<p>Your session will end in 5 seconds. Please do not close this window until you get redirected.</p>
<b>It's a good idea to close all other pages before you get redirected.</b>

<script>
let auth0Client = null;

async function init() {

    auth0Client = await auth0.createAuth0Client({
        domain: "sorbitol.eu.auth0.com",
        clientId: "GMvW5VwKh8Jdwof2bpTzV391iqiD6pGw",
        authorizationParams: {
            redirect_uri: window.location.origin
        },
        cacheLocation: "localstorage"
    });

    setTimeout(async function () {

        await auth0Client.logout({
            logoutParams: {
                returnTo: window.location.origin
            }
        });

    }, 5000);
}

window.addEventListener("load", init);
</script>