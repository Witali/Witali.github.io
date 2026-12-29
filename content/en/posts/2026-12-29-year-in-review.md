---
title: '2026 in review: my main projects'
description: Sound without RAM, emulators, compact codecs and a game in 13 KiB — a short review of the main projects I worked on in 2026.
---

Here are my main projects of 2026, from sound on 8-bit processors to emulators and browser games.

<!-- more -->

- **[![](images/micromusic.svg) MicroMusic](https://witali.github.io/MicroMusic/)** — music and speech on AVR and Intel 8080, web players and converters; several melodies and speech phrases of **up to three seconds** fit in the **ATtiny13’s 1 KiB of Flash**, each in a separate firmware image.

  Separately, I developed **LPX**, a codec for storing voice prompts and playing recorded speech on memory-constrained AVR devices. Audio is compressed beforehand on a PC or in the browser; on selected speech examples, **4–8 kbit/s at 8 kHz mono** gave sufficiently intelligible speech.

  In November, I reduced the ATtiny88 LPX player code **from 5,409 to 3,583 bytes excluding audio data**, preserving exact PWM output in simavr.
- **[![](images/z80-lab.svg) Z80 Lab](https://rudolff.bitbucket.io/)** — a tester, emulator and audio firmware for a Z80 without RAM: **55.84 seconds of speech plus the player fit in 64 KiB of ROM**, with a complete emulator run verified at 20 MHz.
- **[![](images/zx-video.svg) ZX-video](https://witali.github.io/ZX-video/)** — video and sound for the Spectrum 128, a photo converter producing a real 256×192 screen, and **18 Elektronika games adapted for TR-DOS**.
- **[![](images/qemu.svg) QEMU-ESP32](https://github.com/Witali/QEMU-ESP32)** — I developed my emulator fork with peripheral models, I²C and SPI displays, experimental ESP8266 support and virtual Bluetooth devices for firmware testing.
- **[![](images/web-midi-player.svg) Web MIDI Player](https://witali.github.io/Web-MIDI-Player/)** — a browser MIDI player with SoundFont and a WebAssembly core, on-demand sample loading, seeking and PWA installation.
- **[yoRadio](https://github.com/Witali/yoRadio)** — I developed my internet-radio fork and firmware **without an external DAC**, using the ESP32’s built-in DAC or PDM output. On **ESP32-C3**, I brought up firmware with **stereo PDM output on two module GPIOs**, using simple RC filters before the amplifier. This build supports **MP3, AAC-LC, HE-AAC, HE-AAC v2, FLAC, Ogg Vorbis and Ogg Opus**. I also optimized decoding of the Opus format and tested recovery of Wi-Fi and playback after network failures.

  I also brought up **MP3, AAC-LC and experimental Ogg Opus on ESP8266**. Memory constraints made this firmware **HTTP-only**: TLS is not included and HTTPS streams are rejected; continuous playback, especially Opus, still needs work.
- **[HLV-codec](https://github.com/Witali/HLV-codec)** — a video-codec lab for a **standard ESP32 without PSRAM**. I brought HLV, experimental BPV and constrained profiles of MJPEG, DivX 3, MPEG-1, H.263 and MPEG-4 Simple Profile into one player. Video is read from microSD and shown on a 320×240 SPI display, with audio output through PDM.

  To fit within internal RAM, I used compact reference-frame storage, streaming input and strip rendering instead of a full RGB framebuffer. The repository also includes converters, a Windows player and tests comparing quality, speed and memory use.
- **[DosToEsp](https://github.com/Witali/DosToEsp)** and **[PicoLang](https://github.com/Witali/picolang)** — experimental translation of supported 8086 DOS programs to ESP32, and my own programming language with early examples for DOS and ZX Spectrum.
- **[Block Palette Compression](https://witali.github.io/block-palette-compression/)** and **[WebGL Image Decode Demo](https://witali.github.io/webgl-example/)** — browser experiments with block palettes, DCT, image compression and GPU decoding.
- **[R36SX / SF3000](https://github.com/Witali/r36sx_disasm)** — research into the handheld’s firmware and custom programs for it: **Tiny MC**, a file manager and launcher with a built-in text and hex viewer; a **Linux terminal** with an on-screen keyboard and USB keyboard support; the **Pong** game; and **Button Demo**, a button and sound test. I also improved the **Pico-286** emulator, including **Intel 386** support, an on-screen keyboard and configurable button mappings for DOS programs.
- **[Expedition33-JS](https://witali.github.io/Expedition33-JS/)** — an unofficial fan-made game with turn-based combat, parrying and procedural graphics, packaged in a **13 KiB ZIP**.
- **[Power Amp](https://witali.github.io/power-amp/)** — I studied electronic circuits through amplifier examples, built ngspice models and measured their simulated gain, bandwidth and distortion.
- **[AVR-Cookbook](https://github.com/Witali/AVR-Cookbook)** — **12 standalone AVR optimization recipes** with examples, measurements, and documentation in Russian and English.

Alongside these, I worked on projects that have not yet been published: porting **PowerManga to ESP32**, adapting **Game & Watch for ZX Spectrum/TR-DOS**, and **QEMU-WASM** — a browser version of the ESP32 emulator.
