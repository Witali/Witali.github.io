---
title: 'QEMU-ESP32: ESP8266, Bluetooth and an upstream sync'
description: An experimental ESP8266 model, virtual Bluetooth devices and an Espressif upstream merge with regression checks for existing peripherals.
---

Over the past few days, my [QEMU-ESP32 fork](https://github.com/Witali/QEMU-ESP32) gained experimental ESP8266 support and virtual Bluetooth devices for testing firmware stacks. I also brought in changes from [Espressif upstream](https://github.com/espressif/qemu), preserving my peripheral models and checking their compatibility after the merge.

It is now possible to run initial SDK programs for ESP8266 and reproduce Bluetooth scenarios without a physical radio device. Each area has its own level of readiness: here is what has been verified and what remains limited.

<!-- more -->

## ESP8266: a separate model and the first Hello World

For ESP8266, I added a separate `esp8266` machine using the existing Xtensa LX106 core. It has its own memory map, UARTs, timers, interrupts, watchdog, GPIO, SPI and Flash/cache behavior: similar peripheral names do not make ESP32 registers compatible with ESP8266.

An important milestone is running the unchanged Hello World example from the official ESP8266 RTOS SDK v3.4. With the experimental `rtc-power-approx` and `rom-zero-clear` options explicitly enabled, the firmware boots from QIO Flash, starts FreeRTOS, prints its greeting and chip/Flash information, then completes the countdown through the restart message.

The full cycle still needs work: the normal `esp_restart()` path has not yet produced a confirmed second greeting. Delay calibration also remains open: the retained observations fit the accepted ±10% tolerance for this SDK scenario, while the original, stricter ±3% check still fails. These are guest-time observations in the emulator, rather than measurements of physical ESP8266 performance.

Integration passed **52 ESP8266 C tests**, a **252-transfer SPI matrix**, 17 test scenarios and a separate NMI handler/return test. Alongside these, I checked the existing ESP32, ESP32-C3 and ESP32-S3 models, including UARTs, timers, resets, Flash and memory mapping. ESP8266 support remains experimental; full Wi-Fi and audio operation on this model have not yet been qualified.

## Bluetooth: virtual devices and a real NimBLE host

For Bluetooth stack testing, I added an optional test controller using HCI H4 over UART2. Firmware accesses it through a separate QEMU adapter; this does not emulate the ESP32's integrated hardware controller. It provides a controlled peer with an event sequence that can be repeated in the next test run.

The prepared profiles cover a Classic Boot keyboard and mouse, a BLE sensor and a BLE device exchanging data through GATT. The scenarios exercise discovery, characteristic reads and writes, notifications and queue saturation. For example, the data profile test admitted **26 notifications** while checking backpressure: the sender accounts for how much data the receiver can still accept.

A separate milestone is the BLE HIDS keyboard and testing with the SDK's real NimBLE host. Using a pre-provisioned test connection state, the checks passed input, key and modifier release, normal ROM reset, persisted-state restoration, reconnect and disconnect. Missing or incorrect persisted state was tested separately and caused input to be rejected. This model and the existing devices passed **71 verification invocations**, including ESP32, C3 and S3 regressions.

This provides a repeatable environment for testing stack behavior. First pairing, interoperability with real radio devices and the complete Bluetooth path on a physical controller remain outside these results.

## Upstream sync: an updated base with local peripherals preserved

On December 27, I merged a pinned snapshot of Espressif QEMU's `esp-develop` branch. The migration reviewed **111 upstream commits** and **35 overlaps** with local changes. Of 677 paths containing local changes absent from upstream, 675 remained byte-identical; the other two received test-tool updates.

The merge needed focused adaptations. For C3/S3 timers, I refined divider rate and phase calculations to preserve fractional ticks, and corrected C3 MPP field handling. On Windows, I fixed masks for high CLIC interrupt lines in newer models: a 32-bit mask could couple line 33 to line 1. SPI/Flash and UART changes were adapted to the fork's existing behavior.

After building the Windows Xtensa and RISC-V versions, I checked CPU modes, clocks, interrupts, UARTs, SPI, displays, SD, DAC/I²S and network scenarios. LX6 passed **513 cases in each of three execution modes, for 1,539 runs**. The initial models for newer chips brought in from upstream do not establish complete peripheral or SDK compatibility.

The shared goal is to make more firmware checks repeatable on a computer. ESP8266 expands the available targets, virtual Bluetooth devices provide controlled stack scenarios, and the upstream sync lets the local peripheral work continue on an updated base.
