---
title: '1826 bytes saved: LPX, Spectrum and an AVR cookbook'
---
#### MicroMusic — less firmware, the same sound

During **November 11–17**, reduced the maximum ATtiny88 LPX speech player program size in [MicroMusic](https://witali.github.io/MicroMusic/) **from 5409 to 3583 bytes without audio data**, saving **1826 bytes, about 34%**.
The universal LPX v9 assembly build now takes **3582–3583 B on ATtiny88** and **3041–3042 B on ATmega328/328P** without audio; using AVR-GCC 7.3.0, tested **22 workloads per chip in simavr 1.6 at 16 MHz and 8 kHz**, with bit-identical PWM and no missed IRQ events.

Updated the [online player firmware](https://witali.github.io/MicroMusic/web-player/) too: all **18 Tiny88 and Nano images** use universal v9, and the sizes below include audio; all **203,762 PWM samples** matched bit for bit across the nine updated Nano images, with no missed IRQ events in simavr.

| Firmware including audio | Before, B | After, B |
| --- | ---: | ---: |
| ATtiny88, 9 images | — | 4032–5520 |
| ATmega328P, 8 individual recordings | 4942–6418 | 3566–4998 |
| ATmega328P, “A Conversation at Owl's” dialogue | 10,386 | 8946 |

---

#### ZX Spectrum — photographs in 6912 bytes

Added a [photo-to-Spectrum-screen converter](https://github.com/Witali/ZX-video/tree/codex/zx-neural-screen/toolkit/zx_neural) to [ZX-video](https://witali.github.io/ZX-video/): it creates a real **256×192, 6912-byte SCR file**, respecting the limit of two colors in each 8×8 cell.
Created pixel-art and outline modes, improved midtone and fine detail preservation, and reduced false color boundaries between cells.

Three pixel-art examples follow: the equally cropped photograph on the left, the **256×192** Spectrum screen result on the right.

| Photo: cat | Spectrum conversion |
| --- | --- |
| [![Cat — original photo cropped to 256×192](/assets/posts/2026-11-17-spectrum/chelsea-before.png)](/assets/posts/2026-11-17-spectrum/chelsea-original.png) | [![Cat — pixel-art converter output](/assets/posts/2026-11-17-spectrum/chelsea-after.png)](/assets/posts/2026-11-17-spectrum/chelsea-after.png) |

| Photo: coffee cup | Spectrum conversion |
| --- | --- |
| [![Coffee cup — original photo cropped to 256×192](/assets/posts/2026-11-17-spectrum/coffee-before.png)](/assets/posts/2026-11-17-spectrum/coffee-original.png) | [![Coffee cup — pixel-art converter output](/assets/posts/2026-11-17-spectrum/coffee-after.png)](/assets/posts/2026-11-17-spectrum/coffee-after.png) |

| Photo: motorcycle | Spectrum conversion |
| --- | --- |
| [![Motorcycle — original photo cropped to 256×192](/assets/posts/2026-11-17-spectrum/motorcycle-before.png)](/assets/posts/2026-11-17-spectrum/motorcycle-original.png) | [![Motorcycle — pixel-art converter output](/assets/posts/2026-11-17-spectrum/motorcycle-after.png)](/assets/posts/2026-11-17-spectrum/motorcycle-after.png) |

Photos: [cat and coffee — scikit-image, CC0](https://scikit-image.org/docs/0.25.x/api/skimage.data.html), [motorcycle — Middlebury 2014](https://vision.middlebury.edu/stereo/data/); select a left-hand image for the original, or download the SCR files for the [cat](/assets/posts/2026-11-17-spectrum/chelsea.scr), [coffee cup](/assets/posts/2026-11-17-spectrum/coffee.scr) and [motorcycle](/assets/posts/2026-11-17-spectrum/motorcycle.scr).

---

#### AVR-Cookbook — optimization techniques

Collected optimization techniques in the new [AVR-Cookbook](https://github.com/Witali/AVR-Cookbook/blob/main/README_ru.md): **12 standalone recipes** with Russian and English documentation under the MIT license.
It includes seven reproducible comparison pairs for ATmega328P and ATtiny85, which can be built independently of the other projects to check Flash, SRAM and cycle costs using the saved methodology.
