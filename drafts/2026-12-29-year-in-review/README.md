# Review and source record

The user requested a concise year-end review of their most notable projects. This is an unapproved local draft for 2026-12-29, confirmed against the user's local date in Europe/Budapest. Retain `draft: true` and do not push or deploy the draft before the user has reviewed the rendered result and explicitly approved publication.

The English translation is `content/en/posts/2026-12-29-year-in-review.md` and inherits this draft's publication metadata. The thirteen short entries cover sixteen public projects, combining related tools to keep the review compact. A closing paragraph mentions three specifically authorized private adaptations without links. `format: article` and the explicit excerpt marker preserve a short journal preview.

## Public visibility and dates

Without authentication, the GitHub repository API returned `private: false` on 2026-12-29 for `Witali/MicroMusic`, `Witali/ZX-video`, `Witali/Web-MIDI-Player`, `Witali/QEMU-ESP32`, `Witali/yoRadio`, `Witali/HLV-codec`, `Witali/DosToEsp`, `Witali/block-palette-compression`, `Witali/webgl-example`, `Witali/Expedition33-JS`, `Witali/r36sx_disasm`, `Witali/picolang`, `Witali/power-amp`, `Witali/LPC-sound-codec` and `Witali/AVR-Cookbook`. The unauthenticated Bitbucket API returned `is_private: false` for `rudolff/z80-tester`, the source of Z80 Lab. All nine linked project/demo websites returned HTTP 200 to HEAD requests; no demo audio or video was fetched.

Public Git commit histories confirm work in 2026 for all included repositories. Repository creation dates were not used as development start dates. The blog's local Git history confirms the dates of the previously published source notes, including the November 17 and 27 measurements, December 4 game review and December 28 QEMU article. Links in the post point to project pages or repositories, without individual commit links.

## Claim sources

- MicroMusic and AVR-Cookbook: published notes dated 2026-10-18 through 2026-11-27; especially `content/posts/2026-11-17-lpx-spectrum-and-avr.md`. The LPX code-size figures exclude audio data and describe the November milestone, with matching PWM verified in simavr, not a new hardware measurement.
- MicroMusic review expansion: the user explicitly supplied the ATtiny13 milestones of several melodies and speech lasting up to three seconds, with each melody or phrase in a separate firmware image. The one-KiB Flash limit applies to each image, not to all examples combined. LPX is described separately and is not claimed to run on ATtiny13.
- LPX purpose and rates were cross-checked against public `Codecs/LPX/01_ACTIVE_Q0_CODEC/README_RU.md`, `Codecs/LPX/SPEECH_4_6_8_PLAN_RU.md` and the speech-4-6-8 report. The user explicitly chose 4–8 kbit/s as the range they found sufficiently intelligible on listening. This is a subjective observation on selected speech examples at 8 kHz mono, not a controlled listening score or a universal quality guarantee. The separately documented 2/3 kbit/s size limits and numerical proxies were not presented as confirmed intelligible speech. No source audio was fetched or played.
- Z80 Lab: `content/posts/2026-11-27-lpx-and-z80-audio-tools.md`, documenting 55.84 seconds plus the player in 64 KiB ROM on a 20 MHz RAM-less Z80, verified in the emulator.
- ZX-video: July and September project notes, November 17 photo conversion and November 29 TR-DOS collection. The wording says adaptation, preserving the distinction from the upstream SM5A emulator and original games.
- QEMU: `content/posts/2026-12-28-qemu-esp8266-bluetooth-upstream/index.md`, with the ESP8266 support explicitly experimental and Bluetooth described as virtual devices for firmware testing.
- Web MIDI Player: October 19–25 notes and the existing public project description.
- yoRadio: August 14, September 14 and October 24–25 public notes; explicitly a fork. During review, the user requested the external-DAC-free firmware, ESP32-C3 stereo PDM output and C3 codec list. Public `docs/ESP32-C3-0.42-OLED.md` confirms two independent PDM streams with passive RC reconstruction filters; ESP32-C3 has no internal analogue DAC, so the built-in DAC statement applies only to classic ESP32. Public `docs/ESP32C3_PRODUCTION_ACCEPTANCE_20261015.md` confirms installed-board playback tests for MP3, AAC-LC, HE-AAC, HE-AAC v2, FLAC, Vorbis and Opus. No WAV, ALAC, LC3 or xHE-AAC capability is inferred from other boards, SDK libraries or separate research. No excluded project or private board details are carried over, and no stream audio was fetched.
- ESP8266: the user also requested this port's codec list and HTTPS restriction. Public `docs/ESP8266_RTOS_SDK_PORT_PLAN.md` explicitly excludes TLS and rejects HTTPS; `ESP8266_OPUS_NATIVE.md` documents MP3/AAC plus experimental mono Opus, while `ESP8266_OGG_VORBIS_OPUS_PLAN.md` keeps Vorbis separate and incomplete. The published September 19 board report does not pass uninterrupted-playback acceptance, so the post preserves that limitation rather than claiming a fully reliable radio. HTTP-only describes this memory-constrained firmware profile, not an inherent inability of ESP8266 to use TLS, and does not mean certificate verification was merely bypassed. The codec lists remain scoped to the published evidence.
- HLV-codec and LPC Sound Codec Lab: July 22–August 5 notes and their existing public project descriptions; HLV's public August 5 commit confirms the internal-memory playback milestone.
- DosToEsp and PicoLang: July 21–August 2 notes, including explicit compatibility limits for the former.
- Image experiments: May 17–July 31 notes and the existing public descriptions of Block Palette Compression and WebGL Image Decode Demo.
- R36SX / SF3000: May 24 and June 4 notes, plus the existing project description; research and emulator development, without redistributing firmware. The user explicitly supplied and requested inclusion of the Intel 386 support milestone during review.
- Expedition33-JS: `content/posts/2026-12-04-expedition33-js-review/index.md`, explicitly an unofficial fan-made game focused on one battle, not the original game. During review the user requested natural Russian wording in place of the literal phrase for a battle miniature.
- Power Amp: May and November public notes, described as circuit simulation rather than confirmed physical-hardware results.

The icons are unchanged copies of the existing project icons and the previously published QEMU logo, with its original embedded attribution and license retained. No new music, playable media, video embeds or screenshots are included. The public ESP-SDR projects discussed in December are third-party work and are not presented as the user's own projects.

## Specifically authorized private-project mentions

During review on 2026-12-29, the user explicitly requested a closing mention of the Game & Watch adaptation and PowerManga port without repository links. After a separate question naming possible additional private projects and their purposes, the user authorized only QEMU-WASM. The paragraph is limited to those three names and brief purposes. It contains no private repository addresses, source paths, source code, assets, logs or operational details. No other private project is included or authorized by that choice.

Read-only local project documentation and 2026 Git histories confirm the bounded descriptions: Game & Watch adaptation for ZX Spectrum/TR-DOS, ongoing PowerManga port to ESP32, and QEMU's ESP32/ESP32-C3 WebAssembly port. PowerManga hardware validation remains pending, and the paragraph does not claim a completed physical-device port. This permission covers the specific project mentions; publication of the reviewed post still requires explicit approval.

The user requested the localized name “игры «Электроника»” in the Russian closing paragraph while retaining “Game & Watch” in the English version. This changes the displayed name only, without broadening the authorized project scope.

## Local validation

The initial outline contained 333 whitespace-separated Russian words after the early wording corrections; it was later expanded at the user's request. It was checked locally using nspell 2.1.5 and dictionary-ru 3.0.0, followed by manual wording review. Seven legitimate terms and dictionary gaps were reviewed explicitly: the binary-size unit, browser-related adjectives, PWM output, samples, internet radio and fan-made work. No draft text was sent to a spelling service. The user also clarified the yoRadio achievement as optimization of Opus decoding, added the Intel 386 support milestone and specified that PicoLang is a programming language; these edits are reflected in both languages.

At the MicroMusic and private-project review stage, the Russian body contained 422 words; the user subsequently expanded the yoRadio entry and refined the closing wording. The additional dictionary gaps for web players, PC, mono and non-public work were reviewed as legitimate Russian terms and forms.

The ordinary build includes 46 published posts in each language and excludes both draft pages. The explicit draft build includes 47 posts in each language; its local link check reports 153 HTML pages, 400 local paths, 1,585 anchors and no failures. No production code changed, so no new tests were added.
