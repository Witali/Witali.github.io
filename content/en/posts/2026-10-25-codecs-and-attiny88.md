---
title: 'Codecs, ATtiny88 and a USB bootloader'
---
Continued optimizing Speex and LPX in MicroMusic and saved the history of Codec2 experiments as separate stages.
Rebuilt and checked UM88 music firmware for two ATtiny88 board variants.
Reduced PWM interrupt overhead and recorded a verified upload of the stereo Lumière version to the board.
In a separate compact UM88 profile check, reduced command decoding code from **2930 to 2830 bytes**, and peak processing time in a dense eight-voice test from **26,120 to 19,170 cycles**.
The normal mono PWM handler path using GPIOR now takes **34 cycles instead of 44**, about 23% less with unchanged samples and scheduling; these are emulator measurements.
Integrated verified standalone Opus decoding support for ESP8266 in yoRadio.

Added Flash and EEPROM read commands to my Micronucleus fork and tested writing, reading and erasing on a physical board.
Checked USB bootloader updates and a compact 20-Flash-page variant that preserves application firmware.
