---
layout: page
title: Search
permalink: /search/
robots: noindex, nofollow, nomimageindex, notranslate, noai, nosnippet, noarchive
menu: /search/
---

<section class="block white">
<div class="search roundedleft">
    <form action="/search/" method="get" id="search-page-form">
        <fieldset class="keyword">
            <div class="field keyword">
                <input type="text" name="q" id="search-input" value="" title="Search" placeholder="Enter a search term..."/>
            </div>
            <div class="field submit">
                <label>Search</label>
                <input type="submit" value="Search"/>
            </div>
        </fieldset>
    </form>
</div>

<div class="results" id="search-results">
    <h5 class="roundedleft">Matches found:</h5>
    <div id="results-container"></div>
</div>

<script>
document.addEventListener("DOMContentLoaded", function () {

    const searchableContent = [

        {% for page in site.pages %}
        {% unless page.search == false %}
        {
            title: {{ page.title | default: "" | jsonify }},
            url: {{ page.url | relative_url | jsonify }},
            content: {{ page.content | default: "" | strip_html | normalize_whitespace | jsonify }},
            description: {{ page.description | default: page.excerpt | default: "" | strip_html | normalize_whitespace | jsonify }}
        },
        {% endunless %}
        {% endfor %}

        {% for post in site.posts %}
        {% unless post.search == false %}
        {
            title: {{ post.title | default: "" | jsonify }},
            url: {{ post.url | relative_url | jsonify }},
            content: {{ post.content | default: "" | strip_html | normalize_whitespace | jsonify }},
            description: {{ post.description | default: post.excerpt | default: "" | strip_html | normalize_whitespace | jsonify }}
        },
        {% endunless %}
        {% endfor %}

    ];

    const params = new URLSearchParams(window.location.search);
    const query = params.get("q") || "";

    const keyword = query.toLowerCase();

    const allSearchInputs = document.querySelectorAll('input[name="q"]');

    allSearchInputs.forEach(input => {
        input.value = query;
    });

    const results = document.querySelector(".results");

    if (!results) {
        return;
    }

    let html = '<h5 class="roundedleft">Matches found:</h5>';

    if (keyword.length < 1) {

        html += `
            <div class="item rounded">
                <h6>Search the website</h6>
                <p>Enter a search term above.</p>
            </div>
        `;

        results.innerHTML = html;
        return;

    }

    const matches = searchableContent.filter(item => {

        const title = (item.title || "").toLowerCase();
        const content = (item.content || "").toLowerCase();

        return (
            title.includes(keyword) ||
            content.includes(keyword)
        );

    });

    if (matches.length > 0) {

        matches.forEach(item => {

            let excerpt = item.description;

            if (!excerpt || excerpt.length < 10) {
                excerpt = item.content.substring(0, 200) + "...";
            }

            html += `
                <div class="item rounded">
                    <h6>
                        <a href="${item.url}">${item.title}</a>
                    </h6>

                    <p>${excerpt}</p>

                    <p>
                        <a href="${item.url}">
                            ${window.location.origin + item.url}
                        </a>
                    </p>
                </div>
            `;

        });

    } else {

        html += `
            <div class="item rounded">
                <h6>No matches found</h6>
                <p>Try another keyword.</p>
            </div>
        `;

    }

    results.innerHTML = html;

});
</script>
</section>