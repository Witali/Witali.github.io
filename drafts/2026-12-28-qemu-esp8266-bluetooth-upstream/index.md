---
title: 'QEMU-ESP32: ESP8266, Bluetooth и синхронизация с upstream'
date: '2026-12-28'
draft: true
format: article
tags: [QEMU, ESP32, ESP8266, Bluetooth, Эмуляция]
description: Экспериментальная модель ESP8266, виртуальные Bluetooth-устройства и перенос изменений Espressif с проверкой существующей периферии.
sources:
  - label: QEMU-ESP32 — моя ветка
    url: https://github.com/Witali/QEMU-ESP32
    icon: images/qemu.svg
  - label: ESP8266 — результаты интеграции
    url: https://github.com/Witali/QEMU-ESP32/blob/main/docs/ESP8266_INTEGRATION_QUALIFICATION.md
  - label: ESP8266 — запуск SDK Hello World
    url: https://github.com/Witali/QEMU-ESP32/blob/main/docs/ESP8266_HELLO_WORLD_STATUS.md
  - label: Bluetooth — профили устройств
    url: https://github.com/Witali/QEMU-ESP32/blob/main/docs/BT_DEVICE_PROFILES_QUALIFICATION_RESULT_20261227.md
  - label: BLE-клавиатура — результаты проверки
    url: https://github.com/Witali/QEMU-ESP32/blob/main/docs/BT_BLE_KEYBOARD_QUALIFICATION_RESULT_20261227.md
  - label: Синхронизация с Espressif upstream
    url: https://github.com/Witali/QEMU-ESP32/blob/main/docs/UPSTREAM_MIGRATION_RESULT_20261227.md
  - label: Дисплеи и подключаемая периферия
    url: https://github.com/Witali/QEMU-ESP32/blob/main/README-modular-esp.md
  - label: PowerManga — оригинальная игра
    url: https://linux.tlk.fr/games/Powermanga/
    icon: images/powermanga.png
---

В моей ветке [QEMU-ESP32](https://github.com/Witali/QEMU-ESP32) появились экспериментальная поддержка ESP8266 и виртуальные Bluetooth-устройства для проверки прошивок. Заодно обновил базу эмулятора, объединив свои изменения с [upstream Espressif](https://github.com/espressif/qemu).

Эту ветку использую и при переносе [PowerManga](https://linux.tlk.fr/games/Powermanga/) на ESP32. На снимке — настоящий игровой процесс в QEMU и отдельная панель кнопок управления.

![PowerManga в QEMU: полное игровое поле и панель кнопок](images/powermanga-qemu.png)

*Снимки двух окон одного запуска объединены без изменения содержимого.*

<!-- more -->

## ESP8266: отдельная модель и первый Hello World

Добавил отдельную модель ESP8266 на ядре Xtensa LX106, с собственной памятью и периферией. Обычный пример Hello World из ESP8266 RTOS SDK v3.4 уже загружается из Flash, запускает FreeRTOS, печатает приветствие и обратный отсчёт. Для этого пока нужны экспериментальные опции `rtc-power-approx` и `rom-zero-clear`; точность задержек и штатный перезапуск ещё требуют доработки.

Модель прошла **52 теста на C и проверку 252 передач по SPI**. Одновременно проверил, что изменения не нарушили работу UART, таймеров, Flash и памяти у ESP32, ESP32-C3 и ESP32-S3.

## Bluetooth: проверка стека

Для проверки Bluetooth-стека добавил виртуальный контроллер, с которым прошивка общается по HCI H4 через UART2. Он воспроизводит работу клавиатуры и мыши Classic Bluetooth, BLE-датчика или устройства с обменом данными через GATT. Это позволяет повторять одни и те же подключения, ввод и ошибки без настоящего устройства.

BLE-клавиатуру проверил с настоящим стеком NimBLE из SDK: работают нажатия и отпускания клавиш, восстановление заранее подготовленного состояния связи и повторное подключение. Вместе с проверками существующих моделей прошёл **71 тестовый запуск**. Первичное сопряжение и совместимость с настоящими Bluetooth-устройствами ещё не подтверждены.

## Обновление из upstream

27 декабря перенёс изменения из ветки `esp-develop`, разобрав **111 изменений из upstream** и 35 пересечений со своими правками. При объединении сохранил локальные модели периферии и исправил обнаруженные расхождения в таймерах, прерываниях и работе SPI/Flash.

После сборки Windows-версий для Xtensa и RISC-V проверил существующие устройства, звук и сетевые сценарии. Только для LX6 прошли **1539 запусков: 513 случаев в трёх режимах исполнения**.

В ветке уже поддерживаются и дисплеи: **SSD1306 по I²C, ST7789 и ILI9341 по SPI**. Это позволяет отлаживать вывод изображения прямо на компьютере, без постоянного подключения платы.
