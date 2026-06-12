---
layout: page
title: Sitemap
permalink: /sitemap/
robots: noindex, nofollow, nomimageindex, notranslate, noai, nosnippet, noarchive
---

<section class="block white">
<ul class="sitemap-list">

  {% for page in site.pages %}
    {% unless page.url contains '/assets/'
      or page.url contains '.xml'
      or page.url contains '.json'
      or page.url == '/404.html'
      or page.url == '/sitemap/'
      or page.sitemap == 'no' %}

      <li>
        <a href="{{ page.url | relative_url }}">
          {% if page.title %}
            {{ page.title }}
          {% else %}
            {{ page.name }}
          {% endif %}
        </a>
      </li>

    {% endunless %}
  {% endfor %}

  {% for collection in site.collections %}
    {% for doc in collection.docs %}
      {% unless doc.sitemap == 'no' %}
      <li>
        <a href="{{ doc.url | relative_url }}">
          {% if doc.title %}
            {{ doc.title }}
          {% else %}
            {{ doc.name }}
          {% endif %}
        </a>
      </li>
      {% endunless %}
    {% endfor %}
  {% endfor %}

</ul>
</section>