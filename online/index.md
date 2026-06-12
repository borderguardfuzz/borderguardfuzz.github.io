---
layout: page
title: Hipernet Dashboard
permalink: /online/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
sitemap: false
---

{% if site.auth_required == true and page.auth == true and session.user == nil %}
  <script>
    window.location.replace("/online/login");
  </script>
{% endif %}

{%- include onlineHeadMenu.html -%}


<div class="content">
    <a name="content"></a>
    <h1><span class="texture" style="display: inline-flex; color: #000;">Hello <div class="user-name"> </div>!</span></h1>
</div>

<style>
.user-name,
.user-email,
.user-id,
.user-provider {
	color: #176584;
    font-size: unset;
}
            </style>