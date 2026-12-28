---
title: 'QEMU-ESP32: ESP8266, Bluetooth and an upstream sync'
description: An experimental ESP8266 model, virtual Bluetooth devices and an Espressif upstream merge with regression checks for existing peripherals.
---

My [QEMU-ESP32 fork](https://github.com/Witali/QEMU-ESP32) gained experimental ESP8266 support and virtual Bluetooth devices for firmware testing. I also updated the emulator's base by merging my changes with [Espressif upstream](https://github.com/espressif/qemu).

I also use this fork while porting [PowerManga](https://linux.tlk.fr/games/Powermanga/) to ESP32. The image shows real gameplay in QEMU and its separate button panel.

![PowerManga in QEMU: the complete game display and button panel](images/powermanga-qemu.png)

*Captures of both windows from one run, combined without changing their contents.*

<!-- more -->

## ESP8266: a separate model and the first Hello World

I added a separate ESP8266 model using the Xtensa LX106 core, with its own memory and peripherals. The unchanged Hello World example from ESP8266 RTOS SDK v3.4 now boots from Flash, starts FreeRTOS and prints its greeting and countdown. This still requires the experimental `rtc-power-approx` and `rom-zero-clear` options; delay accuracy and normal application restart need more work.

The model passed **52 C tests and checks covering 252 SPI transfers**. I also verified that the changes preserved UART, timer, Flash and memory behavior on ESP32, ESP32-C3 and ESP32-S3.

## Bluetooth: testing the stack

For Bluetooth stack testing, I added a virtual controller that firmware accesses through HCI H4 over UART2. It acts as a Classic Bluetooth keyboard and mouse, a BLE sensor or a device exchanging data through GATT. This makes connections, input and failure scenarios repeatable without a physical radio device.

I tested the BLE keyboard with the SDK's real NimBLE stack: key presses and releases, restoration of a pre-provisioned connection state and reconnection work. Together with checks of existing models, **71 test invocations passed**. First pairing and interoperability with real Bluetooth devices have not yet been qualified.

## Bringing in upstream changes

On December 27, I brought in changes from `esp-develop`, reviewing **111 upstream commits** and 35 overlaps with my changes. The merge preserved the local peripheral models and corrected differences found in timers, interrupts and SPI/Flash behavior.

After building the Windows Xtensa and RISC-V versions, I checked existing devices, audio and network scenarios. LX6 alone passed **1,539 runs: 513 cases in three execution modes**.

The fork already supports displays too: **SSD1306 over I²C, and ST7789 and ILI9341 over SPI**. This allows display output to be debugged directly on a computer without constantly connecting a board.
