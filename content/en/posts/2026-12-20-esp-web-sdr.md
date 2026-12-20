---
title: What an ESP32 hears when you download a file over Wi-Fi
description: Flash an ESP32 from your browser, use its built-in radio as a receiver and see what a Wi-Fi download looks like on the ESP-WebSDR waterfall.
---

Next time you’re downloading a large file over Wi-Fi, hit Pause. The progress bar freezes, but the bars on your laptop’s Wi-Fi icon probably won’t change at all. They tell you how well your laptop can hear the router. So how do you tell how busy the channel is?

There’s a neat way to find out. [At 07:42 in this DroneBot Workshop video](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=462s), the host plugs an **ESP32-C5** board into a computer over USB, flashes it right from the browser and opens [![](images/esp-web-sdr.png)&nbsp;ESP-WebSDR](https://espargos.net/espsdr/app/). Up comes a live spectrum plot. The only receiver he’s using is the one built into the ESP32.

<!-- more -->

## Getting at the raw signal

When you write code for an ESP32, you rarely have to think about the radio. By the time your code sees a Wi-Fi packet, the modem has already done the hard work. But the receiver picks up other signals too. What if we could tap into the signal just after it’s been digitised, before the Wi-Fi modem gets to work?

The ESPARGOS team found a way. They discovered an undocumented mode that lets the receiver write raw samples straight into the chip’s RAM. That’s how the [![](images/esp-web-sdr.png)&nbsp;ESP-SDR firmware](https://espargos.net/espsdr/) gets hold of them.

Each sample is a pair of numbers, **I** and **Q**. Imagine drawing an arrow from (0, 0) to (I, Q). Its length gives you the signal’s amplitude, and its angle to the horizontal gives you the phase.

Now picture the arrow turning as each new sample comes in. The faster it turns, the further the signal’s frequency is from the one you’ve tuned in to. Tracking the change in angle from one sample to the next is one way to [demodulate an FM signal](https://www.pysdr.org/content/rds#fm-demodulation).

You can send those samples to a computer and write your own demodulator and decoder. The radio hardware stays the same, and you get to decide how to process the signal. That’s the idea behind **software-defined radio** (SDR).

For our experiment, we just want to see which frequencies are busy. The [ESP-SDR firmware](https://github.com/ESPARGOS/esp-sdr) has an **On-Chip Spectrum** mode for just that. The ESP32 runs a fast Fourier transform and sends the browser a power reading for each frequency. Those readings are enough to plot the spectrum, but you can’t recover the phase from them.

## Flashing the board from your browser

If you’ve got an original ESP32 lying around, it’ll do nicely for the **2.4 GHz** band. To explore **5 GHz** as well, you’ll need an **ESP32-C5** like the one in the video.

I only recently discovered [Web Serial](https://developer.chrome.com/docs/capabilities/serial), which lets you talk to a COM port directly from JavaScript. It’s been in desktop Chrome for almost six years, ever since [Chrome 89 came out in March 2021](https://developer.chrome.com/blog/new-in-chrome-89). Edge works too. Firefox added support in May 2026 with [version 151](https://www.firefox.com/en-US/firefox/151.0/releasenotes/).

You choose which serial port the page can access. The code on the page then talks to the chip’s bootloader. On boards with a USB-to-UART bridge, the data travels through the microcontroller’s RX and TX pins. The ESP32-C5 also has a [built-in USB Serial/JTAG controller](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c5/api-guides/usb-serial-jtag-console.html), so it can do without a separate bridge.

You won’t need to install an IDE. If there’s anything on the board you want to keep, back it up first. **The ESP-SDR installer replaces both the firmware and the partition table.**

1. Connect the board to your computer with a USB data cable. If another application has the port open, close it.
2. Open the [![](images/esp-web-sdr.png)&nbsp;ESP-SDR installer](https://espargos.net/espsdr/app/flash.html), click **Connect via WebSerial** and select the board’s port. Check that the installer has identified the chip correctly, then click **Install ESP-SDR firmware**.
3. Once the installer finishes, unplug the board for five seconds, then plug it back in. Open [![](images/esp-web-sdr.png)&nbsp;ESP-WebSDR](https://espargos.net/espsdr/app/), click **Connect ESP-SDR** and select the port again.

Leave the cable plugged in. It now carries the spectrum data back to your computer. The ESP32 never needs to join your Wi-Fi network.

## What a download looks like on the air

Back to that download we paused. Let’s say your laptop and router are using Wi-Fi channel 6 in the 2.4 GHz band. In our example, the channel is 20 MHz wide and centred on 2437 MHz. Enter **2437** in the **Center frequency MHz** field.

The top plot shows frequency along the horizontal axis and signal power on the vertical axis. Glance away for a second and you might miss a burst of activity. That’s where the waterfall below the plot comes in. It keeps a history of the spectrum, one row at a time. A tall peak on the plot leaves a bright streak on the waterfall.

Wait a few seconds, resume the download, then pause it again. While the file is coming in, you should see bright streaks appear much more often across the channel.

[![Waterfall diagram showing a dense cluster of streaks around 2437 MHz during the download, with only occasional bursts before and after it](images/waterfall.svg)](images/waterfall.svg)

*An illustration of the waterfall on channel 6. Read it from top to bottom. The download resumes in the middle and pauses again near the bottom.*

A single streak won’t tell you who was transmitting. Your neighbour’s router could be on the same channel. So try pausing and resuming the download a few times. If the streaks thin out every time the progress bar stops and bunch up again as soon as it moves, you’re probably seeing your own download. Meanwhile, you’ve still got the same number of Wi-Fi bars.

You can’t count packets by counting streaks, though. In [on-chip spectrum mode](https://github.com/ESPARGOS/esp-sdr/blob/main/docs/spectrum.md), the ESP32-C5 takes short snapshots of the signal. At 80 million samples per second, for instance, a window of 2,048 samples spans just **25.6 microseconds**. An entire packet can slip through the gap between snapshots.

## From a spectrum to a picture

[At 13:10](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=790s), the host tries [![](images/espsoup.png)&nbsp;ESPsoup](https://espsoup.com/) on the same ESP32-C5. It has its own firmware based on ESP-SDR, and its [web app](https://app.espsoup.com/) lets you compare activity across Wi-Fi channels.

Then, [at 23:05](https://www.youtube.com/watch?v=Qd0PiklbmVM&t=1385s), he tunes in to an analogue video signal. Remember that rotating arrow? The video signal uses frequency modulation. This time, the receiver turns those changes in frequency into a picture.
