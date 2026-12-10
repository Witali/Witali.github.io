---
title: 'A three-transistor amplifier: schematic and calculations'
---
In [Power Amp](https://witali.github.io/power-amp/), documented a **three-NPN-transistor preamplifier** running from **5 V**.
The stages follow a **CC–CB–CC** arrangement: an input emitter follower, a common-base gain stage and an output emitter follower.
In the final version, the VT2 base is bypassed directly to ground by a **10 µF capacitor**, with no series resistor, while the **20 kΩ / 10 kΩ** feedback network is retained.

[![Schematic of the three-transistor CC–CB–CC preamplifier with a 5 V supply](/assets/posts/2026-11-10-three-transistor-amplifier.png)](/assets/posts/2026-11-10-three-transistor-amplifier.png)

Calculated the operating point, frequency response, phase and total harmonic distortion in **ngspice 46** at 26.85 °C: a generic NPN model with β = 200, 1 kΩ source resistance, a 10 µF input capacitor, no external load and a 2.7 kΩ internal output resistor.

| Parameter | Simulation result |
| --- | --- |
| Gain at 1 kHz, source to output | 20.17× · 26.10 dB |
| Supply current | 1.995 mA |
| Quiescent output voltage | 2.990 V |
| THD at 1 kHz, 0.2 V peak output | 0.351% |
| THD at 1 kHz, 0.5 V peak output | 1.539% |

Interpolating the calculated points puts **1% THD at approximately 0.392 V peak output**; the table also uses peak amplitudes rather than peak-to-peak or RMS values.
The calculated −3 dB bandwidth relative to gain at 1 kHz is **23.85 Hz – 6.54 MHz**, but the upper limit belongs to a model without wiring or capacitor parasitics and needs checking with real components.
Cross-checked distortion calculations using an independent discrete Fourier transform, and also halved the time step and increased settling time for the 0.2 and 0.5 V levels.
Saved the schematic, netlist, plots and raw calculation data; these are simulation results and do not establish how a physical assembly performs.
