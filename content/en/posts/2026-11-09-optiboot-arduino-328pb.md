---
title: 'My Optiboot in Arduino IDE: an ATmega328PB Nano and an unexpected error'
---
While testing [my modified Optiboot](https://github.com/Witali/optiboot) in Arduino IDE, I ran into a surprise: an ordinary-looking Nano turned out to have an **ATmega328PB**, while the standard Nano profile expected a different chip and refused to upload the sketch.

My version is an assembly alternative to the [original C Optiboot](https://github.com/Optiboot/optiboot), with a common firmware generator for different AVRs, clock rates and boot section sizes.
Middle and Full support EEPROM reads and writes, an optional feature disabled by default in the original C version; they also add packet length, address and boot section protection checks, while Full can read actual fuse and lock bytes.

| Variant | Flash reserved for bootloader | Features |
| --- | --- | --- |
| Mini | 256 bytes on 14 suitable ATmegas | Flash writing and reading with verification; unavailable for ATmega328P/PB |
| Middle | 512 bytes on supported ATmegas | Flash, EEPROM and an application-callable Flash writing service |
| Full | 1024 bytes | Middle features, fuse/lock reads and additional protocol commands |

The ATmega328PB has [signature `1E 95 16`, versus `1E 95 0F` for the ATmega328P](https://onlinedocs.microchip.com/oxy/GUID-CBDC1838-0100-4F26-A45A-134958193C3B-en-US-4/GUID-5A8FB4BC-BC6B-47F2-AACE-6B6B107D5E8A.html), so rejecting an incorrectly selected processor is expected.

[![ATmega328PB pinout on the left and ATmega328P on the right, from the Optiboot project documentation](/assets/posts/2026-11-09-atmega328p-vs-328pb.jpg)](/assets/posts/2026-11-09-atmega328p-vs-328pb.jpg)

*ATmega328PB on the left, ATmega328P on the right — project documentation illustration; select to enlarge*

To support the PB, I added the [MiniCore package URL](https://mcudude.github.io/MiniCore/package_MCUdude_MiniCore_index.json) under **File → Preferences → Additional Boards Manager URLs**, installed **MiniCore by MCUdude** through **Boards Manager**, then selected my board settings in **Tools** using the [guide added to Optiboot](https://github.com/Witali/optiboot/blob/master/docs/arduino_nano_328pb_guide.md).

```text
https://mcudude.github.io/MiniCore/package_MCUdude_MiniCore_index.json
```

| Setting | Value |
| --- | --- |
| Board | MiniCore → ATmega328 |
| Variant | 328PB |
| Clock | External 16 MHz |
| Compiler LTO | Enabled |
| Bootloader | **No bootloader** |
| Baud rate | 115200 |
| Port | The connected Nano's port |

**Variant → 328PB** selects the correct chip, while **No bootloader** in my setup works around a separate `bootsize` error with a bootloader identifying itself as Optiboot 8.3.
This setting is for a board with my bootloader already installed: selecting it neither removes nor installs the bootloader, and **Burn Bootloader** is a separate operation involving a programmer and fuses.
MiniCore shows all **32768 bytes** of Flash, but the sketch must fit below the installed bootloader: **32256 bytes for Middle** or **31744 bytes for Full** on the ATmega328PB.

I also learned about [Urboot](https://github.com/stefanrueger/urboot), whose **urprotocol** differs from Optiboot's usual STK500v1, but is supported by [AVRDUDE](https://github.com/avrdudes/avrdude) **from version 7.1** using `-c urclock`.

| Bootloader | Main features |
| --- | --- |
| Original Optiboot | Flash and write verification; EEPROM is a build option |
| My Optiboot | Flash; EEPROM in Middle/Full; fuse/lock reads in Full |
| Urboot | Flash; depending on build, EEPROM, autobaud, Chip Erase and updates from external SPI Flash |

For direct upload of a ready-made HEX through the installed Optiboot, I use AVRDUDE with the exact `m328pb` chip type, Arduino protocol and 115200 baud; replace the port and sketch file in this example.

```sh
avrdude -c arduino -p m328pb -P PORT -b 115200 -D -U flash:w:sketch.hex:i
```
