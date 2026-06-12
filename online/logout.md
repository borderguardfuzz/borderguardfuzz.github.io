---
layout: page
title: Log off
permalink: /online/logout/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
sitemap: false
---

{% if site.auth_required == true and page.auth == true and session.user == nil %}
  <script>
    window.location.replace("/online/login");
  </script>
{% endif %}

<h2>Logging off...</h2>
<p>Your session will end in <span class="countdown">5</span> seconds. Please do not close this window until you get redirected.</p>
<b>It's a good idea to close all other pages before you get redirected.</b>

<script>
(function () {

    var seconds = 5;

    var timer = setInterval(function () {

        seconds--;

        document.querySelector(".countdown").innerHTML = seconds;

        if (seconds <= 0) {

            clearInterval(timer);

            window.location.href = "/";

        }

    }, 1000);

})();
</script>