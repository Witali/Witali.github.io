---
title: QEMU проверяет сетевые сбои
date: '2026-10-14'
tags:
  - Эмуляция
  - ESP32
  - QEMU
sources:
  - label: QEMU-ESP32
    url: 'https://github.com/Witali/QEMU-ESP32'
---

В QEMU-ESP32 добавил управление временем NTP и воспроизводимыми сетевыми отказами.
Подготовил HTTP-клиент для проверки UTF-8 и сетевые профили с адресами сервисов.
Расширил qtest для RISC-V и проверки служебных пакетов Wi-Fi в CI.
