---
title: Seeing the radio spectrum in a browser with ESP32 and ESP-WebSDR
description: Flash an ESP32 over USB, open ESP-WebSDR and see what a large Wi-Fi download looks like on a waterfall display.
---

Start downloading a large file over Wi-Fi on your laptop. The number of bars on the Wi-Fi icon will probably stay the same. What changes on the air?

You can see for yourself in a browser. [At 07:42 in this DroneBot Workshop video](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=462s), the host connects an **ESP32-C5** board to a computer over USB, flashes it from a web page and opens [![](images/esp-web-sdr.png)&nbsp;ESP-WebSDR](https://espargos.net/espsdr/app/). The radio receiver is already on the chip.

<!-- more -->

## What can you do with raw samples?

An application running on an ESP32 normally gets packets from the Wi-Fi modem. The ESPARGOS team found an undocumented mode that taps the signal before the modem recognises any packets. The [![](images/esp-web-sdr.png)&nbsp;ESP-SDR firmware](https://espargos.net/espsdr/) captures pairs of numbers called I and Q in the chip’s internal memory. Plot each pair as a point on a plane. Its distance from the origin gives the signal amplitude, and its angle gives the phase.

Software takes over the signal processing from there, hence the name **software-defined radio** (SDR). Two [firmware modes](https://github.com/ESPARGOS/esp-sdr) are particularly useful here.

- **On-Chip Spectrum.** The ESP32 runs a fast Fourier transform and sends the signal level at each frequency to the browser. That’s enough to see which frequencies are in use.
- **Burst I/Q capture.** Send the samples to your computer and write your own demodulator and decoder. For example, the change in angle between consecutive samples lets you [demodulate an FM signal](https://www.pysdr.org/content/rds#fm-demodulation). A power spectrum has already lost that phase information.

The original ESP32 works for experiments at **2.4 GHz**. The **ESP32-C5** in the video also covers **5 GHz**.

## Flashing the board from a browser

I only recently discovered [Web Serial](https://developer.chrome.com/docs/capabilities/serial). It turns out you’ve been able to talk to a COM port directly from JavaScript in desktop Chrome for almost six years, ever since [Chrome 89 came out in March 2021](https://developer.chrome.com/blog/new-in-chrome-89).

Edge works too, as does [Firefox 151](https://www.firefox.com/en-US/firefox/151.0/releasenotes/) or later, starting with the May 2026 release. You won’t need to install an IDE.

**The installer replaces the current firmware and partition table.** Back up any programs or data you want to keep before you start.

1. Connect the board with a USB data cable. Close any serial monitor using the port.
2. Open the [![](images/esp-web-sdr.png)&nbsp;ESP-SDR installer](https://espargos.net/espsdr/app/flash.html), click **Connect via WebSerial** and select the board’s port. Check that the suggested profile matches your chip, then click **Install ESP-SDR firmware**.
3. After installation, unplug the board for five seconds and reconnect it. In [![](images/esp-web-sdr.png)&nbsp;ESP-WebSDR](https://espargos.net/espsdr/app/), click **Connect ESP-SDR** and select the port. Leave the USB cable connected to carry the spectrum data.

You choose which port the page can access in the browser’s permission dialog. On a board with a USB-to-UART bridge, the bridge moves bytes over the microcontroller’s RX and TX pins. The ESP32-C5 also has a [built-in USB Serial/JTAG controller](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c5/api-guides/usb-serial-jtag-console.html) that can handle the connection without an external bridge. In both cases the code running on the page talks to the chip’s bootloader.

## Reading the waterfall

Suppose your access point uses channel 6 in the 2.4 GHz band with a channel width of 20 MHz. Enter **2437** in **Center frequency MHz**. The top plot shows frequency along the horizontal axis and signal level on the vertical axis. The waterfall below it keeps a history of those spectra, one per row, with colour indicating signal level.

Wait a few seconds, start a download over that network, then pause it. You should see more bright streaks across the channel during the transfer. Their width tells you how much spectrum the signal occupied. The spacing between them tells you how often the receiver caught a transmission.

[![A schematic waterfall shows sparse streaks around 2437 MHz, a dense group during a download and sparse streaks again after it pauses](images/waterfall.svg)](images/waterfall.svg)

*Illustration of Wi-Fi channel 6. Time runs from top to bottom. The download starts in the middle section and pauses in the bottom one.*

There’s a catch. At 80 million samples per second, a window of 2,048 samples spans just **25.6 microseconds**. The [ESP32-C5’s on-chip spectrum mode](https://github.com/ESPARGOS/esp-sdr/blob/main/docs/spectrum.md) leaves gaps between captures. A short packet can fit entirely inside one of those gaps, so a dark row doesn’t guarantee the channel was quiet.

## What else can the same board do?

[At 13:10](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=790s) the video switches to [![](images/espsoup.png)&nbsp;ESPsoup](https://espsoup.com/). It has its own firmware based on ESP-SDR and a [web app](https://app.espsoup.com/) that lets you compare activity across Wi-Fi channels. [At 23:05](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=1385s) the host tries receiving frequency-modulated analogue video.
