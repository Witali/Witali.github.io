---
title: 'Long LPX recordings and almost a minute of Z80 speech without RAM'
---
#### MicroMusic — complete recordings, compressed in the browser

During **November 18–27**, [MicroMusic](https://witali.github.io/MicroMusic/) gained a [browser LPX converter](https://witali.github.io/MicroMusic/web-player/lpx/) that accepts WAV, MP3, FLAC and other audio files and processes them locally without sending them to a server.
Long recordings for the web player and PC are now stored as **one continuous V9 Long file**, with seeking, looping and WAV export.

Added **P3/P4/P6/P8** profiles, loudness normalization and a quality metric choice for **AVR PWM or regular PCM** to match compression to the intended playback method.
In the November 22 speech benchmark at **P6/12 kHz**, on a Ryzen 5 5600X in Node 22, SIMD reduced encoding time **from 384 to 94 ms** while producing a byte-identical LPX file.

[![MicroMusic converter: audio upload, profile, sample rate, SIMD, quality metric and streaming settings](/assets/posts/2026-11-27-audio-tools/lpx-converter.jpg)](https://witali.github.io/MicroMusic/web-player/lpx/)

---

#### Z80 Lab — more speech in 64 KiB

Expanded the [audio-to-firmware converter](https://rudolff.bitbucket.io/converter/) in [Z80 Lab](https://rudolff.bitbucket.io/): **LPD1** decodes compressed sound directly from ROM, while **LPB1** lets you choose a limit of **8 or 10 kbit/s for the file including its dictionary**.
Added an **HQ** mode for LPB1: across 46 speech test clips, total squared error in decoded PCM fell by **8.02% at unchanged file sizes**.

Prepared a [speech example — open in the player](https://rudolff.bitbucket.io/?rom=asimov-around-sun-lpb1) for a **20 MHz Z80 without RAM**, fitting **55.84 seconds of speech plus the player into 64 KiB of ROM**.
Complete NMOS and CMOS emulator runs found no RAM writes, missed events or deviations from scheduled audio output times.

Also fixed browser emulator synchronization with audio consumption so brief scheduler delays do not truncate the audio queue.

[![Z80 Lab converter: LPB1, file size limit, PWM D0 output and HQ dictionary search](/assets/posts/2026-11-27-audio-tools/z80-lpb-converter.jpg)](https://rudolff.bitbucket.io/converter/)
