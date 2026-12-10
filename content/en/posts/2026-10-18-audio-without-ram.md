---
title: Z80 sound — even without RAM
---
Added microphone recording, preview playback and a choice of PDM or R2R output to the Z80 browser converter.
Continued experiments with higher PDM rates and lossless compression of repeated MIDI fragments.
Moved voice, envelope and effect processing in Web MIDI Player into a C core using WebAssembly.
Checked consistency between the native and browser versions of the audio engine.
All of this serves a familiar goal: getting more music out of very little memory.
