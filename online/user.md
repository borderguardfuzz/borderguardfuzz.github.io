---
layout: page
title: User details
permalink: /online/user/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
sitemap: false
---

{% if site.auth_required == true and page.auth == true and session.user == nil %}
  <script>
    window.location.replace("/online/login");
  </script>
{% endif %}

{%- include onlineHeadMenu.html -%}

<div class="card">
<div class="loading"><img src="/assets/i/squareloading.gif"></div>
<div id="user-content">
<img class="user-picture" src="/assets/i/squareloading.gif" alt="Profile Picture">
            <span class="user-name"></span>
            <span class="user-email blur"></span>
            <span class="user-provider"></span>
            <span class="user-id blur"></span>
            </div>
            </div>

<style>
.user-name,
.user-email,
.user-id,
.user-provider {
	color: #000;
}
            </style>