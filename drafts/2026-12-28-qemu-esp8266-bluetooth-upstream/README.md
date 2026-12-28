# Review and source record

This article is an unapproved local draft dated 2026-12-28. Keep `draft: true` until the user has reviewed and explicitly approved the rendered Russian and English versions. Do not push or deploy it before approval.

Public visibility was independently verified without authentication using the GitHub repository API on 2026-12-28 for `Witali/QEMU-ESP32` and `espressif/qemu`; both returned `private: false` and `visibility: public`.

The article uses public documentation retrieved at QEMU-ESP32 main snapshot `b3f2621c9d48266a3d884540b9784ea43e525bd6`, committed on 2026-12-28. The local Git log independently confirms upstream integration on 2026-12-27 and ESP8266 integration on 2026-12-28. No fetching or source-repository changes were required.

Evidence used:

- `docs/ESP8266_INTEGRATION_QUALIFICATION.md`: 52 C positives, 252 SPI transfers, 17 controller cases, NMI/RFI3 coverage, retained timing debt and unconfirmed application restart.
- `docs/ESP8266_HELLO_WORLD_STATUS.md`: unchanged SDK v3.4, explicit RTC/ROM options, first greeting and countdown, guest-time tolerance and restart limits.
- `docs/BT_DEVICE_PROFILES_QUALIFICATION_RESULT_20261227.md`: optional Classic keyboard/mouse and BLE sensor/data profiles, 26 admitted notifications and backpressure.
- `docs/BT_BLE_KEYBOARD_QUALIFICATION_RESULT_20261227.md`: 71 accepted logical invocations, real NimBLE host and pre-provisioned fixture lifecycle; first pairing and RF interoperability remain outside scope.
- `docs/BT_KEYBOARD_TEST.md`: HCI H4/UART2 transport and separate firmware adapter, distinct from the vendor integrated-controller path.
- `docs/UPSTREAM_MIGRATION_RESULT_20261227.md`: 111-commit review, 35 overlaps, 675 of 677 local-only paths unchanged, focused timer/MPP/CLIC fixes and 1,539 LX6 runs.

Only these public functional results are summarized. Private firmware identities, hardware fingerprints, raw logs, credentials and unrelated project details are excluded. The post does not link individual commits or commit-pinned files.

The QEMU logo in `images/qemu.svg` comes from the public project's `pc-bios/qemu_logo.svg` at the verified snapshot. Its embedded CC BY 3.0 license and public creator/publisher attribution are preserved. The SVG editor's document-name attribute is normalized to the local filename; visible artwork is unchanged.

The English version is `content/en/posts/2026-12-28-qemu-esp8266-bluetooth-upstream.md`; publication metadata is inherited from this draft.

## Requested revision and real gameplay illustration

The user requested a shorter, clearer Russian article, a Russian spelling check, and a closing note about I²C/SPI displays (explicitly confirming I²C rather than I²S). The public `README-modular-esp.md` verifies SSD1306 on I²C and ST7789/ILI9341 on SPI.

The user also specifically authorized mentioning the PowerManga port and illustrating it with real gameplay and its separate QEMU button window. Public access to the port repository could not be independently confirmed, so the post links only the original game's public TLK Games page. No port repository URL, private firmware identity, source path, raw log or hardware data appears in the post.

`images/powermanga-qemu.png` contains two complete real graphical-console captures from the same paused QEMU process: the 320×284 game console (including RESET/BOOT/HOLD) and the 768×300 PCF8575 button panel. Both were captured using QMP `screendump` after entering ordinary gameplay with the normal Select key. The image is a lossless arrangement of those captures; the game pixels use integer 2× scaling. No content was generated, redrawn or removed. The screenshot contains the complete HUD, playfield and control panel.

The screenshot session used existing packaged game/QEMU inputs, silent audio, no network, snapshot media and a ten-minute ownership bound. It exited with status zero and all source executable/Flash/SD inputs unchanged. No source build or physical-device operation was performed.

The PowerManga icon is the original game's `images_for_menu_entry/powermanga_32x32.png`; its original sources and graphics are credited to TLK Games and contributors under GNU GPL v3 or later. The public original-game page is linked alongside the icon and in the article text.

Russian spelling was checked locally with nspell 2.1.5 and the Russian Hunspell dictionary `dictionary-ru` 3.0.0, including the title, description, reference labels, image text and body. The final check reports no unknown Russian words. The draft text was not sent to an external spelling service. Manual editing also replaced awkward literal translations and roughly halved the original 644-word body. The user subsequently requested removal of the technical image caption; it is omitted in both languages, with provenance retained only in this review record.
