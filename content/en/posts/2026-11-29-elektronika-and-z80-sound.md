---
title: '18 Elektronika games on Spectrum and sound without clipped peaks'
---
#### ZX-video — 18 Elektronika games

Since the previous post, added a [disk with 18 Elektronika games](https://witali.github.io/ZX-video/?disk=elektronika.trd) to [ZX-video](https://witali.github.io/ZX-video/): “Nu, pogodi!”, “Mysteries of the Ocean”, “Merry Cook” and other games can now be played directly in a browser.

**SANYALnet Labs (tuklusan)** created the underlying [SM5A processor emulator](https://github.com/tuklusan/game-and-watch-zx-spectrum) and original LCD images; I adapted the tape versions for **TR-DOS** and combined them into a collection with Russian and English menus, previews and music.
Added my own artwork variant for **“Nu, pogodi!”**.
In a game, **Space** pauses and displays keyboard hints, then resumes when pressed again, **0** returns to the menu, and **Enter** restarts the game.

Published an [eight-minute video](https://www.youtube.com/watch?v=vrU0fgTjblA) today demonstrating “Nu, pogodi!” and several other games.

[![Video cover: Nu, pogodi! on ZX Spectrum — 18 Elektronika games on one disk](/assets/posts/2026-11-29-elektronika/youtube-cover.jpg)](https://www.youtube.com/watch?v=vrU0fgTjblA)

*Cover photo: perepelin30, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nupogodi.jpg); cropped and included in the composition, cover licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).*

---

#### Z80 Lab — hearing conversion results more accurately

Fixed post-filter peak clipping in the [Z80 Lab browser player](https://rudolff.bitbucket.io/): peaks are now preserved, and fixed headroom prevents playback overload.

The [audio-to-firmware converter](https://rudolff.bitbucket.io/converter/) gained **LPB2 and LPD2** with **255 PWM levels across the full range**, while older LPB1 and LPD1 files retain their original scale.
The downloadable WAV and primary error metric now account for the levels produced by the selected firmware, including output rounding and quantization, making the result easier to compare with emulator playback.
