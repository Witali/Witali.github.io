---
title: 'Длинные записи в LPX и почти минута речи на Z80 без ОЗУ'
date: '2026-11-27'
draft: false
tags:
  - MicroMusic
  - LPX
  - Z80
  - AVR
  - Аудио
  - Речь
  - Сжатие
  - Оптимизация
  - Эмуляция
  - Веб
sources:
  - label: MicroMusic — плееры
    url: 'https://witali.github.io/MicroMusic/'
  - label: LPX — конвертер и проигрыватель
    url: 'https://witali.github.io/MicroMusic/web-player/lpx/'
  - label: LPX — контрольные замеры SIMD
    url: 'https://github.com/Witali/MicroMusic/blob/main/research/web-encoder-simd-search-2026-11-22/README.md'
  - label: Z80 Lab — эмулятор
    url: 'https://rudolff.bitbucket.io/'
  - label: Z80 Lab — послушать речевой пример
    url: 'https://rudolff.bitbucket.io/?rom=asimov-around-sun-lpb1'
  - label: Z80 Lab — аудио в прошивку
    url: 'https://rudolff.bitbucket.io/converter/'
  - label: LPB1 — режим HQ и замеры
    url: 'https://bitbucket.org/rudolff/z80-tester/src/master/audio/lib/lp20/LPB1.md'
  - label: Z80 — речевой ROM и проверка
    url: 'https://bitbucket.org/rudolff/z80-tester/src/master/audio/sound/speech/asimov-lpb1-example/README.md'
---
#### MicroMusic — запись целиком, сжатие в браузере

За **18–27 ноября** в [MicroMusic](https://witali.github.io/MicroMusic/) появился [браузерный конвертер в LPX](https://witali.github.io/MicroMusic/web-player/lpx/), который принимает WAV, MP3, FLAC и другие аудиофайлы и обрабатывает их локально, без отправки на сервер.
Длинные записи для веб-плеера и ПК теперь сохраняются **одним непрерывным файлом V9 Long**, с возможностью перемотки, повтора и экспорта в WAV.

Добавил профили **P3/P4/P6/P8**, нормализацию громкости и выбор оценки качества под **ШИМ AVR или обычный PCM**, чтобы подбирать сжатие под будущий способ прослушивания.
В контрольном замере от 22 ноября с речью **P6/12 кГц** на Ryzen 5 5600X в Node 22 режим SIMD сократил кодирование **с 384 до 94 мс**, сохранив побайтно тот же LPX-файл.

[![Конвертер MicroMusic: загрузка аудио, выбор профиля, частоты, SIMD, оценки качества и потоковой обработки](/assets/posts/2026-11-27-audio-tools/lpx-converter.jpg)](https://witali.github.io/MicroMusic/web-player/lpx/)

---

#### Z80 Lab — больше речи в 64 КиБ

В [Z80 Lab](https://rudolff.bitbucket.io/) расширил [конвертер аудио в прошивку](https://rudolff.bitbucket.io/converter/): **LPD1** декодирует сжатый звук прямо из ПЗУ, а **LPB1** позволяет выбрать предел **8 или 10 кбит/с для файла вместе со словарём**.
Для LPB1 добавил режим **HQ**: на 46 тестовых речевых фрагментах суммарная квадратичная ошибка декодированного PCM снизилась на **8,02% при прежнем размере файлов**.

Для **Z80 20 МГц без ОЗУ** подготовил [речевой пример — открыть в плеере](https://rudolff.bitbucket.io/?rom=asimov-around-sun-lpb1), в котором **55,84 секунды речи вместе с проигрывателем помещаются в 64 КиБ ПЗУ**.
В полном эмуляторном прогоне NMOS и CMOS не обнаружено записей в ОЗУ, потерянных событий или отклонений от расчётных моментов вывода звука.

Заодно исправил синхронизацию браузерного эмулятора с потреблением звука, чтобы короткие задержки планировщика не обрезали аудиоочередь.

[![Конвертер Z80 Lab: LPB1, ограничение размера файла, выход PWM D0 и поиск словаря HQ](/assets/posts/2026-11-27-audio-tools/z80-lpb-converter.jpg)](https://rudolff.bitbucket.io/converter/)
