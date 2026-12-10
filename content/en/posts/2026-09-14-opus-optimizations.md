---
title: Testing Opus optimizations in repeated runs
---
Integrated exact micro-optimizations for Opus entropy decoding, FFT and MDCT in my yoRadio fork.
Saved a series of 30 runs of the general variant.
Separately tested PVQ table pointer reuse in the assembly variant and recorded 30 runs on the physical device.
