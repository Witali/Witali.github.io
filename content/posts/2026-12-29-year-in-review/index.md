---
title: 'Итоги 2026 года: мои главные проекты'
date: '2026-12-29'
draft: false
format: article
tags: [Итоги года, Эмуляция, Аудио, Графика, Веб, ESP32, AVR, Z80]
description: Звук без ОЗУ, эмуляторы, компактные кодеки и игра в 13 КиБ — коротко о главных проектах, над которыми я работал в 2026 году.
sources:
  - label: MicroMusic
    url: https://witali.github.io/MicroMusic/
    icon: images/micromusic.svg
  - label: LPX — речевые профили 4/6/8 кбит/с
    url: https://github.com/Witali/MicroMusic/blob/main/Codecs/LPX/research/speech-4-6-8-2026-10-26/README.md
  - label: Z80 Lab
    url: https://rudolff.bitbucket.io/
    icon: images/z80-lab.svg
  - label: ZX-video
    url: https://witali.github.io/ZX-video/
    icon: images/zx-video.svg
  - label: QEMU-ESP32
    url: https://github.com/Witali/QEMU-ESP32
    icon: images/qemu.svg
  - label: Web MIDI Player
    url: https://witali.github.io/Web-MIDI-Player/
    icon: images/web-midi-player.svg
  - label: yoRadio
    url: https://github.com/Witali/yoRadio
  - label: yoRadio — стереовыход PDM на ESP32-C3
    url: https://github.com/Witali/yoRadio/blob/main/docs/ESP32-C3-0.42-OLED.md
  - label: ESP32-C3 — поддерживаемые кодеки
    url: https://github.com/Witali/yoRadio/blob/main/docs/ESP32C3_PRODUCTION_ACCEPTANCE_20261015.md
  - label: yoRadio — кодеки и ограничения ESP8266
    url: https://github.com/Witali/yoRadio/blob/main/docs/ESP8266_OPUS_NATIVE.md
  - label: HLV-codec
    url: https://github.com/Witali/HLV-codec
  - label: DosToEsp
    url: https://github.com/Witali/DosToEsp
  - label: PicoLang
    url: https://github.com/Witali/picolang
  - label: Block Palette Compression
    url: https://witali.github.io/block-palette-compression/
  - label: WebGL Image Decode Demo
    url: https://witali.github.io/webgl-example/
  - label: R36SX / SF3000
    url: https://github.com/Witali/r36sx_disasm
  - label: Expedition33-JS
    url: https://witali.github.io/Expedition33-JS/
  - label: Power Amp
    url: https://witali.github.io/power-amp/
  - label: AVR-Cookbook
    url: https://github.com/Witali/AVR-Cookbook
---

Собрал в одном месте главные проекты 2026 года — от звука на восьмибитных процессорах до эмуляторов и игр в браузере.

<!-- more -->

- **[![](images/micromusic.svg) MicroMusic](https://witali.github.io/MicroMusic/)** — музыка и речь на AVR и Intel 8080, веб-плееры и конвертеры; на **ATtiny13 с 1 КиБ Flash** удалось уместить несколько мелодий и речевые фразы **до трёх секунд**, каждую в отдельной прошивке.

  Отдельно развивал **LPX** — кодек для хранения голосовых подсказок и воспроизведения записанной речи на AVR с небольшим запасом памяти. Звук заранее сжимается на ПК или в браузере; на выбранных речевых примерах получилась достаточно разборчивая речь при **4–8 кбит/с (моно, 8 кГц)**.

  В ноябре сократил код LPX-плеера для ATtiny88 **с 5409 до 3583 байт без аудиоданных**, сохранив точный ШИМ-вывод в simavr.
- **[![](images/z80-lab.svg) Z80 Lab](https://rudolff.bitbucket.io/)** — тестер, эмулятор и звуковые прошивки для Z80 без оперативной памяти: **55,84 секунды речи вместе с плеером поместились в 64 КиБ ПЗУ**, полный прогон проверен в эмуляторе при 20 МГц.
- **[![](images/zx-video.svg) ZX-video](https://witali.github.io/ZX-video/)** — видео и звук для Spectrum 128, конвертер фотографий в настоящий экран 256×192 и адаптация **18 игр «Электроника» для TR-DOS**.
- **[![](images/qemu.svg) QEMU-ESP32](https://github.com/Witali/QEMU-ESP32)** — развивал свою ветку эмулятора с моделями периферии, дисплеями I²C и SPI, экспериментальной поддержкой ESP8266 и виртуальными Bluetooth-устройствами для проверки прошивок.
- **[![](images/web-midi-player.svg) Web MIDI Player](https://witali.github.io/Web-MIDI-Player/)** — браузерный MIDI-плеер с SoundFont и ядром на WebAssembly, отложенной загрузкой сэмплов, перемоткой и установкой как PWA.
- **[yoRadio](https://github.com/Witali/yoRadio)** — развивал свою ветку интернет-радио и прошивки **без внешнего ЦАП**: с выводом звука через встроенный DAC на ESP32 или PDM. На **ESP32-C3** запустил прошивку со **стереовыходом PDM на двух GPIO модуля**, с простыми RC-фильтрами перед усилителем. Эта сборка поддерживает **MP3, AAC-LC, HE-AAC, HE-AAC v2, FLAC, Ogg Vorbis и Ogg Opus**. Также оптимизировал декодирование формата Opus и проверял восстановление Wi-Fi и воспроизведения после сетевых сбоев.

  На **ESP8266** тоже запустил **MP3, AAC-LC и экспериментальный Ogg Opus**. Из-за ограничений памяти в этой прошивке оставил **только HTTP**: TLS не включается, HTTPS-потоки отклоняются; непрерывное воспроизведение, особенно Opus, ещё требует доработки.
- **[HLV-codec](https://github.com/Witali/HLV-codec)** — лаборатория видеокодеков для **обычного ESP32 без PSRAM**. В одном плеере собрал HLV, экспериментальный BPV и ограниченные профили MJPEG, DivX 3, MPEG-1, H.263 и MPEG-4 Simple Profile. Видео читается с microSD и выводится на SPI-дисплей 320×240, звук — через PDM.

  Чтобы уложиться во внутреннюю оперативную память, использовал компактное хранение опорных кадров, потоковое чтение и вывод изображения полосами вместо полного RGB-кадра. В репозитории также есть конвертеры, плеер для Windows и тесты для сравнения качества, скорости и расхода памяти.
- **[DosToEsp](https://github.com/Witali/DosToEsp)** и **[PicoLang](https://github.com/Witali/picolang)** — экспериментальный перевод поддерживаемых DOS-программ с 8086 на ESP32 и собственный язык программирования с первыми примерами для DOS и ZX Spectrum.
- **[Block Palette Compression](https://witali.github.io/block-palette-compression/)** и **[WebGL Image Decode Demo](https://witali.github.io/webgl-example/)** — эксперименты с блочными палитрами, DCT, сжатием изображений и декодированием на GPU, которые можно посмотреть в браузере.
- **[R36SX / SF3000](https://github.com/Witali/r36sx_disasm)** — исследование прошивки портативной консоли и собственные программы для неё: **Tiny MC** — файловый менеджер и лончер со встроенным просмотром текста и hex-дампов; **терминал Linux** с экранной клавиатурой и поддержкой USB-клавиатур; игра **Pong** и тест кнопок и звука **Button Demo**. Также доработал эмулятор **Pico-286**, включая поддержку **Intel 386**, экранную клавиатуру и настройку кнопок для DOS-программ.
- **[Expedition33-JS](https://witali.github.io/Expedition33-JS/)** — неофициальная фанатская игра с пошаговым боем, парированием и процедурной графикой, упакованная в **ZIP размером 13 КиБ**.
- **[Power Amp](https://witali.github.io/power-amp/)** — на примере усилителей изучал электронные схемы, строил модели в ngspice и снимал их характеристики в симуляции: усиление, полосу пропускания и искажения.
- **[AVR-Cookbook](https://github.com/Witali/AVR-Cookbook)** — **12 самостоятельных рецептов оптимизации AVR** с примерами, измерениями и документацией на русском и английском.

Параллельно работал над пока ещё не опубликованными проектами: переносом **PowerManga на ESP32**, адаптацией **игр «Электроника» для ZX Spectrum/TR-DOS** и **QEMU-WASM** — версией эмулятора ESP32 для браузера.
