---
title: 'A Renoir battle in 13 KiB: Expedition33-JS'
description: A fan-made battle miniature inspired by Expedition 33, with turn-based decisions, parrying, procedural graphics and music in a 13 KiB ZIP.
---
Three heroes, a battle against Renoir, skill selection and timed parrying — all in a **13 KiB ZIP**.
You can play [Expedition33-JS](https://witali.github.io/Expedition33-JS/) directly in a browser or download the standalone version and open it locally.

This is an **unofficial fan-made miniature inspired by Clair Obscur: Expedition 33**: an independent interpretation of one battle, with procedural characters, scenery and synthesized sound.
In scope, it is a battle demo, with the original game serving as inspiration.

[![Battle opening: Maelle, Verso and Lune face Renoir, with turn order, health and action menus](images/battle.jpg)](images/battle.jpg)

<!-- more -->

## Video demonstration

Watch the battle, graphics and music in the [two-minute video](https://youtu.be/vp2-Mvv5JCo).
The player settings offer Russian and English audio tracks and selectable subtitles in both languages.
There are also two shorter versions: [Russian Shorts](https://youtube.com/shorts/diUQkmRo_-Y) and [English Shorts](https://youtube.com/shorts/6dstCxayctM), each with its own narration and burned-in subtitles.

## How the battle works

Each turn offers a small tactical choice: a basic attack restores action points, **AP**, skills spend them, potions restore health, and skipping a turn adds another point.
The party consists of Maelle, Verso and Lune, with a separate enemy health bar and a turn order displayed at the top.

Turn-based decisions alternate with short reaction checks: hitting the **QTE** timing strengthens an attack, while enemy strikes can be parried or dodged.
The battle therefore requires both choosing an action and responding at the right moment.
Menus open beside the active character; cards show skill costs and brief descriptions.

[![Maelle's skill menu: Fencing Fury, Spark and Virtuose Stance with their AP costs](images/skills.jpg)](images/skills.jpg)

The main keys depend on the current battle phase:

| Situation | Controls |
| --- | --- |
| Hero's turn | **F** — attack, **E** — skills, **W** — potion, **Tab** — skip |
| Skill menu | **Q / W / E** — select a slot, **Esc / Backspace** — go back |
| Enemy attack | **E** — parry, **Q** — dodge |
| Attack QTE | **Space** |
| Battle over | **R / Enter** or the restart button |

On-screen buttons support pointers and touch; I did not test controls on a physical touchscreen for this review.

## Where the graphics and music come from

The scene is drawn programmatically using **Canvas 2D**: character silhouettes, costumes, scenery, particles and interface elements are assembled from graphical primitives.
Music and effects are generated with **Web Audio**.
No separate image or audio files are needed to run it; the standalone archive contains one `index.html`.

Visually, it is a recognizable stylization: a dark scene with a monolith, illuminated blades, portraits and a fan of action cards.
This presentation suits a short battle sequence: health bars, turn order and hints near the hero keep the action readable.

## What 13 KiB means

An independent download of the [complete ZIP](https://witali.github.io/Expedition33-JS/downloads/expedition33-full.zip) measured exactly **13,312 bytes**, containing a single `index.html`.
This is the compressed archive size; the source HTML size and RAM use are separate measurements.

The final compression step removed **402 ZIP bytes, from 13,714 to 13,312**, preserving geometry, exact colors and sound synthesis.
The Roadroller packer gained extra contexts for ASCII character classes — digits, uppercase and lowercase letters — to predict subsequent bytes more effectively.
Decompression restores the full program.

The trade-off is **about 120 MB of prediction tables while unpacking the standalone packed version**.
The online page serves readable, unpacked HTML and does not create those decoder tables.
A tiny ZIP therefore does not by itself imply equally small memory use.

## What was checked

In my brief check, I opened the public game, expanded the skill menu, launched **Fencing Fury**, and saw Renoir's health decrease and the turn pass to the next hero; **Restart** restored the normal opening actions.
The archive size, checksum and single-HTML contents were checked separately.

The [project reports](https://github.com/Witali/Expedition33-JS/blob/main/docs/BROWSER_CHECK.md) document **26 Node checks, 105 interface layout comparisons and 48 warmed-up frames with zero pixel difference**, plus a comparison of 42 seconds of synthesized audio within a specified tolerance.
Those are results from the project's test suite; my own observations in this review were limited to a short battle and downloading the archive.
There are no measurements of memory use or performance on a physical phone, nor a separate assessment of speaker playback.

The result is a small but playable battle scene whose appeal lies both in the battle itself and in being able to inspect how a game works without external graphics or audio assets.
