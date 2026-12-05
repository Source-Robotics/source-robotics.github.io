---
description: Select and flash the correct driver firmware in Motor GUI over CAN or UART.
---

# Update firmware

Check the update instructions for the drive you are about to flash. Park the mechanism before you begin. The motor loses holding torque during the update.

- [STEPFOC update and recovery](https://docs.source-robotics.com/STEPFOC-docs/latest/07-firmware/update/)
- [Spectral Micro update and recovery](https://docs.source-robotics.com/Spectral-BLDC-docs/latest/07-firmware/update/)

## Open firmware mode

- **UART** can flash with the 24 V motor supply disconnected. The Source Robotics adapter powers the drive logic at 3.3 V through the UART cable. [USB to Serial Adapter](https://source-robotics.com/products/usb-to-serial-adapter)
- **CAN** requires the drive's normal motor supply, typically 24 V. Turn it on before opening the CAN connection.

1. Click **Update firmware** in the Motor GUI header.
2. Choose the transport for the target drive.
3. Click **Open port** and choose the adapter in the browser's port picker. The link rate is set by the bootloader.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The firmware update view showing the CAN transport, bootloader bitrate and Open port button](../assets/motor-gui/firmware-port-light.webp){ width=876 height=183 loading=lazy decoding=async }](../assets/motor-gui/firmware-port-light.webp){ .gui-shot__light }
[![The firmware update view showing the CAN transport, bootloader bitrate and Open port button](../assets/motor-gui/firmware-port-dark.webp){ width=876 height=183 loading=lazy decoding=async }](../assets/motor-gui/firmware-port-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:22%;--y:50%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:41.5%;--y:54.5%" aria-hidden="true">2</span>

</div>
<figcaption markdown="1">

1. Pick **CAN** or **UART**. The fixed bootloader rate appears beside the transport.
2. Use **Open port** in firmware mode before choosing a file.

</figcaption>
</figure>

## Choose the firmware and target

1. Select **Latest stable**, **Specific version** or **Upload your own (.bin)**.
2. For a release, pick the matching **Driver** and pull the file. Motor GUI checks the size and SHA-256 from the release manifest. For a local file, use the bootloader-compatible image for your driver.
3. Check **Bootloader ID** on either transport. Use **Scan bootloaders** if the target is already waiting in its bootloader.
4. On CAN, also set **App node ID** to the running drive's CAN ID. Motor GUI uses it to request the reset into the bootloader.
5. Click **Flash firmware**. Read the file and target in the confirmation before you approve erasing the board.

Over CAN, Motor GUI blocks a product mismatch when it can identify both the running drive and the image. Over UART, check the board model and the image yourself. Make the same check if CAN reports an unknown image or cannot identify the drive.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Firmware source options, selected driver and bootloader controls in a simulated UART session](../assets/motor-gui/firmware-source-light.webp){ width=876 height=464 loading=lazy decoding=async }](../assets/motor-gui/firmware-source-light.webp){ .gui-shot__light }
[![Firmware source options, selected driver and bootloader controls in a simulated UART session](../assets/motor-gui/firmware-source-dark.webp){ width=876 height=464 loading=lazy decoding=async }](../assets/motor-gui/firmware-source-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:56%;--y:18.5%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:23.5%;--y:34.5%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:19.5%;--y:78%" aria-hidden="true">3</span>
<span class="gui-shot__mark" style="--x:81.2%;--y:93.3%" aria-hidden="true">4</span>

</div>
<figcaption markdown="1">

1. **Firmware source** selects a release or a local file.
2. **Driver** identifies the product for the release download.
3. **Bootloader ID** selects the board.
4. **Flash firmware** starts the final checks. You confirm before the board is erased.

</figcaption>
</figure>

## Check the update

Keep the drive powered and the adapter connected until the update completes. When the app reports success, select **Exit firmware mode** and reconnect to the drive.

!!! success "Check the firmware version"

    Confirm the new version in the drive panel before using the motor. Review the release notes for any calibration or configuration steps the update requires.

For a new board that previously had only its bootloader, continue to [its first motor calibration](calibration.md#start-with-a-bootloader-only-board).

If the flash log says the board is waiting in its bootloader with no app, keep it powered. Check the image and target, then click **Flash firmware** again. For other failures, follow the recovery steps in the matching driver guide above.
