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
