---
title: Bytes saved in the speech core
---
Continued shrinking AVR speech decoders while checking that memory savings leave the sound unchanged.
The experimental Q3 speech core went from **392 to 368 bytes: 24 bytes saved, about 6%**, with identical PCM.
The complete image for the same phrase shrank from **1014 to 990 bytes of Flash** with the same 64 bytes of EEPROM; this was checked in three engines and has not yet been tested on a physical board.
Investigated storing tables in EEPROM and documented the limitations of the solutions found.
Connected a resource-limited photo handler and cache in Small TV.

![Small TV in hand: a compact screen with a USB connection](/assets/small-tv.jpg)

*Small TV in hand — photo from the [public yoRadio documentation](https://github.com/Witali/yoRadio/blob/main/Small_TV/images/04-powered-on.jpg).*
