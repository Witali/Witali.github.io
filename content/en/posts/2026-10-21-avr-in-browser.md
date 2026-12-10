---
title: AVR moves to WebAssembly
---
Moved AVR emulation and audio filtering in MicroMusic into a C core that runs in the browser through WebAssembly.
Added a choice between JavaScript and WASM engines, then made WASM the default.
Checked optimizations and long playback sessions, and prepared a portable Windows toolkit.
Added PWA installation and automatic GitHub Pages publication to Web MIDI Player.
