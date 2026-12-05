---
title: '18 игр «Электроника» на Spectrum и звук без обрезанных пиков'
date: '2026-11-29'
draft: false
tags:
  - ZX Spectrum
  - Электроника
  - Z80
  - Игры
  - Аудио
  - Веб
videos:
  - label: '«Ну, погоди!» на ZX Spectrum — 18 игр «Электроника» на одном диске'
    url: 'https://www.youtube.com/watch?v=vrU0fgTjblA'
    published: '2026-11-29'
sources:
  - label: ZX-video — онлайн-плеер
    url: 'https://witali.github.io/ZX-video/'
  - label: ZX-video — описание коллекции и исходный эмулятор
    url: 'https://github.com/Witali/ZX-video/blob/main/games/elektronika/README.md'
  - label: Z80 Lab — плеер
    url: 'https://rudolff.bitbucket.io/'
  - label: Z80 Lab — конвертер аудио
    url: 'https://rudolff.bitbucket.io/converter/'
  - label: Z80 Lab — исправление уровней звука
    url: 'https://bitbucket.org/rudolff/z80-tester/src/master/web-emulator/AUDIO-OUTPUT-RANGE.md'
---
#### ZX-video — 18 игр «Электроника»

После прошлого поста в [ZX-video](https://witali.github.io/ZX-video/) добавил [диск с 18 играми «Электроника»](https://witali.github.io/ZX-video/?disk=elektronika.trd): теперь в «Ну, погоди!», «Тайны океана», «Весёлого повара» и другие игры можно поиграть прямо в браузере.

Основу — [эмулятор процессора SM5A](https://github.com/tuklusan/game-and-watch-zx-spectrum) и исходные изображения ЖК-дисплеев — сделал **SANYALnet Labs (tuklusan)**, а я адаптировал кассетные версии для **TR-DOS** и объединил игры в коллекцию с русским и английским меню, превью и музыкой.
Добавил свой вариант оформления для **«Ну, погоди!»**.
В игре **Space** открывает паузу с подсказкой по клавишам и продолжает игру при повторном нажатии, **0** возвращает в меню, а **Enter** начинает игру заново.

Сегодня выложил [восьмиминутный ролик](https://www.youtube.com/watch?v=vrU0fgTjblA) с демонстрацией игры «Ну, погоди!» и нескольких других игр.

[![Обложка ролика: «Ну, погоди!» на ZX Spectrum — 18 игр «Электроника» на одном диске](/assets/posts/2026-11-29-elektronika/youtube-cover.jpg)](https://www.youtube.com/watch?v=vrU0fgTjblA)

*Фото для обложки: perepelin30, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nupogodi.jpg); фото кадрировано и включено в композицию, обложка — [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).*

---

#### Z80 Lab — точнее слышать результат конвертации

В [браузерном плеере Z80 Lab](https://rudolff.bitbucket.io/) исправил обрезание звуковых пиков после фильтра: теперь они сохраняются, а постоянный запас по уровню предотвращает перегрузку при воспроизведении.

В [конвертере аудио в прошивку](https://rudolff.bitbucket.io/converter/) появились **LPB2 и LPD2** с **255 уровнями ШИМ по всему диапазону**, при этом старые LPB1 и LPD1 продолжают читаться со своей прежней шкалой.
Скачиваемый WAV и основная оценка ошибки теперь учитывают уровни, которые выдаёт выбранная прошивка, включая округление и квантование выхода, — так результат проще сравнивать с тем, что будет воспроизводиться в эмуляторе.
