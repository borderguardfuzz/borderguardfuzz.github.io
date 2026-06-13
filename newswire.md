---
layout: page
title: Newswire
permalink: /newswire/
robots: noindex, nofollow, noimageindex, notranslate, noai, nosnippet, noarchive
---

<div class="toolbar">
    <label>Categories</label>
    <div class="order archive rounded">
        <div class="archiveList">
            <div class="drop">
                <span>All</span>
                <a href="newswire/?category=tutorials">Tutorials</a>
                <a href="newswire/?category=announcements">Announcements</a>
            </div>
            <div class="closer"></div>
        </div>
    </div>
    &nbsp;<a href="newswire/?offset=10" class="next">Next</a>
    <ul>
        <li class="sel">
            <a href="newswire/?offset=0">1</a>
        </li>
        <li>
            <a href="newswire/?offset=10">2</a>
        </li>
    </ul>
    <a href="newswire/?offset=0" class="prev">Previous</a>
    &nbsp;<div class="holder"></div>
</div>
<div class="itemList">
    <h2>Newswire</h2>
    {% for post in site.posts %}
    <div class="item">
        <div class="data">
            <span class="date">{{ post.date }}</span>
            <h6 class="title">
                <a href="{{ post.url }}">{{ post.title }}</a>
            </h6>
            <p>{{ post.content | strip_html | truncate: 200 }}</p>
        </div>
        <div class="more">
            <a href="{{ post.url }}" class="pushbutton-blue">
                <span>Read</span>
            </a>
        </div>
    </div>
    {% endfor %}
</div>