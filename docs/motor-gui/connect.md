---
description: Try Motor GUI without hardware or connect a drive or gripper through CAN or UART.
---

# Connect and try the demo

Use desktop Chrome or Edge for Web Serial. Read your [product manual](index.md#product-manuals) before wiring and powering the hardware.

## Try it without hardware

1. Open [Motor GUI](https://motorgui.com/).
2. Choose **Mock CAN (demo)** in the transport menu.
3. Click **Connect**. The app shows a simulated motor and live plots.
4. In the demo's **Control** section, choose **Position**. Enter **1000** ticks and click **Send setpoint**.
5. With **Setpoints** selected, watch the position trace approach the dashed target.
6. Select **Gripper** to try the simulated SSG-48. Select **Motor** to switch back.
7. Open **Calibration** to try a run. The simulated one takes about 15 seconds.

If the browser shows a Web Serial notice, select **Use the mock CAN demo**, then click **Connect**.

The [workspace overview](index.md#the-workspace) shows where to find the controls and drive state.

## Connect your hardware

At power-on, the bootloader listens for updates for about two seconds. Give the application a few seconds to start before connecting or rescanning. If the board only has a bootloader, [flash the application](firmware.md) first.

=== "CAN"

    Use CAN for live control and tuning on a bus of drives, or to run a gripper. From firmware 111 you can also calibrate over CAN. We recommend the [CANvas USB to CAN adapter](https://source-robotics.com/products/canvas-usb-to-can-adapter).

    1. Plug in your CANvas adapter or a CANable running slcan firmware.
    2. Choose **CAN (slcan)** in Motor GUI.
    3. Match the bus bitrate. The factory default is **1 Mbps**.
    4. Click **Connect** and choose the adapter in the browser's port picker.
    5. Select the node for the device you want to use. Click **Rescan** if the bus has changed.

    Each drive on the bus needs its own [CAN ID](#give-a-drive-its-own-can-id).

    <figure class="gui-shot" style="--shot-width:680px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![Motor GUI header with CAN transport, bitrate and Connect controls](../assets/motor-gui/connect-can-light.webp){ width=680 height=60 loading=lazy decoding=async }](../assets/motor-gui/connect-can-light.webp){ .gui-shot__light }
    [![Motor GUI header with CAN transport, bitrate and Connect controls](../assets/motor-gui/connect-can-dark.webp){ width=680 height=60 loading=lazy decoding=async }](../assets/motor-gui/connect-can-dark.webp){ .gui-shot__dark }

    </div>
    <figcaption>Choose CAN and set the bus bitrate before opening the adapter.</figcaption>
    </figure>

=== "UART"

    Use UART for first-time motor setup, calibration and the serial console. We recommend the 3.3 V [USB to Serial Adapter](https://source-robotics.com/products/usb-to-serial-adapter) with the matching [UART cable](https://source-robotics.com/products/uart-cable).

    1. Plug in the 3.3 V USB-to-UART adapter wired to the drive.
    2. Choose **UART** in Motor GUI.
    3. Match the drive's baud rate. The factory default is **256 000** baud.
    4. Click **Connect** and choose the adapter in the browser's port picker.

    <figure class="gui-shot" style="--shot-width:680px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![Motor GUI header with UART transport, baud rate and Connect controls](../assets/motor-gui/connect-uart-light.webp){ width=680 height=60 loading=lazy decoding=async }](../assets/motor-gui/connect-uart-light.webp){ .gui-shot__light }
    [![Motor GUI header with UART transport, baud rate and Connect controls](../assets/motor-gui/connect-uart-dark.webp){ width=680 height=60 loading=lazy decoding=async }](../assets/motor-gui/connect-uart-dark.webp){ .gui-shot__dark }

    </div>
    <figcaption>Choose UART and set the drive's baud rate before opening the adapter.</figcaption>
    </figure>

!!! success "Check the connection"

    Confirm that Motor GUI shows the intended device before sending a command. If the adapter opens and the drive fails to respond, see [Connection problems](troubleshooting.md#connection-problems).

For a new motor, continue to [calibration](calibration.md). With a configured gripper, go to [Run a gripper](grippers.md).

## Give a drive its own CAN ID

Choose an unused ID from **0** to **13** so the drive can be updated over CAN. The bootloader reserves **14** and **15**.

If two drives already share an ID, address one at a time over UART or connect only one to the CAN bus while assigning IDs.

=== "CAN"

    1. In **Motor** view, select the drive's current node.
    2. Open **System** and find the **CAN ID** card.
    3. Enter the new ID in **New CAN ID**. Click **Change CAN ID** and confirm.
    4. Check that Motor GUI selects the new node in the header. Click **Rescan** if needed.
    5. Open **Control** and click **Save config** to keep the new ID after a restart.

    <figure class="gui-shot" style="--shot-width:443px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![CAN System card with New CAN ID set to 3 beside the Change CAN ID button](../assets/motor-gui/can-system-id-light.webp){ width=443 height=138 loading=lazy decoding=async }](../assets/motor-gui/can-system-id-light.webp){ .gui-shot__light }
    [![CAN System card with New CAN ID set to 3 beside the Change CAN ID button](../assets/motor-gui/can-system-id-dark.webp){ width=443 height=138 loading=lazy decoding=async }](../assets/motor-gui/can-system-id-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:61%;--y:61%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:84%;--y:37%" aria-hidden="true">2</span>

    </div>
    <figcaption markdown="1">

    1. Enter an unused **New CAN ID**. This demo uses **3**.
    2. **Change CAN ID** writes the change. Motor GUI then scans for the new node.

    </figcaption>
    </figure>

=== "UART"

    1. Connect the target drive over UART and open **System**.
    2. Under **Change CAN ID**, click **Read current**.
    3. Enter the new ID in **New CAN ID** and click **Set & save**.
    4. Reconnect over CAN and select the new node. If the old ID is still active, support the mechanism and restart the drive. Wait for it to boot, then click **Rescan**.

    <figure class="gui-shot" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![UART System panel showing current CAN ID 0, proposed ID 1, Read current and Set & save](../assets/motor-gui/can-id-light.webp){ width=912 height=238 loading=lazy decoding=async }](../assets/motor-gui/can-id-light.webp){ .gui-shot__light }
    [![UART System panel showing current CAN ID 0, proposed ID 1, Read current and Set & save](../assets/motor-gui/can-id-dark.webp){ width=912 height=238 loading=lazy decoding=async }](../assets/motor-gui/can-id-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:38%;--y:45%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:55.5%;--y:57%" aria-hidden="true">2</span>

    </div>
    <figcaption markdown="1">

    1. **Read current** asks the connected drive for its existing ID. The simulated drive reports **0**.
    2. **Set & save** writes the new ID to the drive's EEPROM.

    </figcaption>
    </figure>

On current firmware, saving the CAN ID also copies it to the bootloader. If the IDs differ, check both when you [update firmware](firmware.md#choose-the-firmware-and-target).
