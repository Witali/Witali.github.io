---
title: Speech on Arduino Nano and a music disk for Spectrum
---
During **October 26 – November 2**, [MicroMusic](https://witali.github.io/MicroMusic/) gained a shared speech examples page: choose one of four phrases and a microcontroller, listen, compare with the original, and see the waveform of the whole recording.
Prepared **eight ready-made HEX images** for [Arduino Nano](https://witali.github.io/MicroMusic/web-player/?collection=hq4&device=atmega328p), with a compact and a higher-quality LPX variant for each phrase, so the examples can be downloaded without building them.

All eight images were tested in simavr through complete playback at 8 kHz without missed events; the browser plays the corresponding WAV, while testing on a physical Nano is still ahead.
A separate series of ATmega328P LPX player checks freed **410–498 bytes of Flash** compared with the earlier diagnostic build, preserving exact output samples in the emulator.

[![MicroMusic speech player: Arduino Nano, phrase and quality selection, HEX download and waveform](/assets/posts/2026-11-02-nano-speech.jpg)](https://witali.github.io/MicroMusic/web-player/?collection=hq4&device=atmega328p)

*The actual player interface — follow the image link to try it yourself*

For [ZX Spectrum in ZX-video](https://github.com/Witali/ZX-video), built [**Expedition 33 Demo**](https://witali.github.io/ZX-video/?disk=Expedition-33-Demo.trd&renderer=webgl), a bootable disk with **18 illustrations at real Spectrum resolution** and complete, looping AY arrangements of “Lumière” and “Alicia”.
The first picture stays on screen during loading, then music and a slideshow begin, with falling-petal transitions and a border that follows the image.

All data is loaded into Spectrum 128 memory in advance, and any key opens the menu without interrupting the music.
Both complete tunes, picture transitions and looping were tested in Fuse without missed music frames.

[![Expedition 33 Demo title image for the ZX Spectrum screen](/assets/posts/2026-11-02-expedition33-demo.png)](https://witali.github.io/ZX-video/?disk=Expedition-33-Demo.trd&renderer=webgl)

*A 256×192 Spectrum title screen — follow the link to launch the demo*

The demo runs in the [online Spectrum 128 emulator](https://witali.github.io/ZX-video/?disk=Expedition-33-Demo.trd&renderer=webgl), with the [TRD image](https://witali.github.io/ZX-video/disks/Expedition-33-Demo.trd) downloadable using the button beside Play.
The catalog now contains **132 images**, with old noisy PDM experiments removed from the list; settings still offer Canvas/WebGL and an audio RC filter at **5, 10, 15 or 20 kHz**.
