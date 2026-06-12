---
layout: page
title: Sitemap
permalink: /sitemap/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---

<section class="block white">
<ul class="sitemap-list">

  {% for page in site.pages %}
    {% unless page.url contains '/assets/'
      or page.url contains '.xml'
      or page.url contains '.json'
      or page.url == '/404.html'
      or page.url == '/sitemap/'
      or page.sitemap == false
      or page.sitemap == 'no' %}

      <li>
        <a href="{{ page.url | relative_url }}">
          {{ page.title | default: page.name }}
        </a>
      </li>

    {% endunless %}
  {% endfor %}

  {% for collection in site.collections %}
    {% for doc in collection.docs %}
      {% unless doc.sitemap == false or doc.sitemap == 'no' %}
      <li>
        <a href="{{ doc.url | relative_url }}">
          {{ doc.title | default: doc.name }}
        </a>
      </li>
      {% endunless %}
    {% endfor %}
  {% endfor %}

</ul>
</section>