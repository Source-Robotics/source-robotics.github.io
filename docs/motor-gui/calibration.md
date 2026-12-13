---
description: Choose a motor preset and run calibration over CAN or UART in Motor GUI.
---

# Calibrate a motor

Calibration belongs to the motor and encoder fitted to the drive. Use the procedure for your driver to prepare the motor and check its limits.

- [STEPFOC calibration](https://docs.source-robotics.com/STEPFOC-docs/latest/05-setup/calibration/)
- [Spectral Micro calibration](https://docs.source-robotics.com/Spectral-BLDC-docs/latest/05-setup/calibration/)

## Start with a bootloader-only board

1. [Flash the matching STEPFOC or Spectral Micro application](firmware.md).
2. Exit firmware mode and [connect over UART](connect.md#connect-your-hardware).
3. Open **Console** and send `#Info`. Check that the application answers and identifies the expected drive.

On a new board with blank configuration memory (EEPROM), the current firmware initializes the motor settings at first boot. Go straight to the matching preset, then run full calibration. Skip the **#Default** button in **Calibration** on this path.

On an unprovisioned board, `#Info` can show `-1` for the hardware version or batch date. Those fields describe the board and can be blank even when its motor settings are valid.

## If the drive has been used before

Flashing the application leaves the separate EEPROM in place. If you have fitted another motor, calibrate for it. A preset writes the listed settings. Other settings and compensation tables may still belong to the previous motor.

!!! warning "What restoring defaults erases"

    `#Default` overwrites the saved calibration, tuning, encoder correction and anti-cogging tables. It also resets the stored serial number, hardware version and batch date to factory values.

If you intend to discard an old setup, record its hardware version and batch date from `#Info`. Use the board label or provisioning record for its serial number.

For a deliberate reset, open **Calibration** over UART, click **#Default** and confirm. Do this before applying the new preset. The equivalent terminal command is `#Default`, with a capital **D**. Use the same sequence if older firmware left implausible motor settings, such as a negative pole-pair count.

## Enter the motor parameters

1. Open **Presets**.
2. Choose your **Product** and **Variant**. For a motor without a product preset, choose **Generic motor**.

    On **STEPFOC**, select the motor's pole-pair count. Enter one phase's resistance in ohms and inductance in millihenries.
    On **Spectral Micro**, calibration measures these values. Check the motor against the Spectral Micro calibration limits linked above.

3. Review the settings before you click **Apply preset**. Check any CAN ID the preset will write before applying it to a drive on a shared bus.
4. Review the read-back from the drive. Check any setting the app marks as different.

If you already applied a preset over CAN, check its results for rows marked **UART only**. Apply those settings over UART before calibration.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The Presets section with product and variant selectors and a preset read-back](../assets/motor-gui/presets-light.webp){ width=913 height=513 loading=lazy decoding=async }](../assets/motor-gui/presets-light.webp){ .gui-shot__light }
[![The Presets section with product and variant selectors and a preset read-back](../assets/motor-gui/presets-dark.webp){ width=913 height=513 loading=lazy decoding=async }](../assets/motor-gui/presets-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:35%;--y:24%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:85.5%;--y:24%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:31%;--y:36%" aria-hidden="true">3</span>

</div>
<figcaption markdown="1">

1. **Product** and **Variant** identify the motor setup, here a PAR6 base joint.
2. **Apply preset** sends the listed settings to the drive.
3. The **read-back** marks the values the drive reports after the write.

</figcaption>
</figure>

## Run calibration

!!! warning "The motor turns"

    Calibration spins the motor in both directions. Fix the motor to the bench and leave the shaft free to turn.

Locate **STOP** before starting. Its action over UART depends on the detected firmware. See [Before the first move](tuning.md#before-the-first-move).

On firmware 112, a speed error threshold (**Speed error ticks/s** in [Tuning](tuning.md#settings-for-firmware-112)) also watches the encoder table, the offset check and anti-cogging. A threshold below their speeds stops the motor with a velocity error. Set it to 0 while you calibrate.

=== "CAN"

    Calibration over CAN needs firmware 111 or newer.

    1. Select the motor's node. If the motor is holding or moving, click **Idle** in **Control**.
    2. Open **Calibration** and click **Run full calibration**.
    3. Check the node in the warning. This is the motor that will spin. Click **Start full calibration**.
    4. Follow the steps in the panel for about two minutes. **Stop** ends the run.
    5. Read the result. After **Calibrated and saved** the motor holds its position. Click **Idle** to release it.

    Keep the page open until the run ends. Motor GUI stays on that node and holds back other commands to it.

    **Run motor only** skips the encoder table, the offset check and anti-cogging. Use **Save config** to keep a successful motor-only result.

    If the result says the drive is not calibrated, click **Restart the drive** to get the last saved calibration back. Saving before the restart would overwrite it.

    <figure class="gui-shot" style="--shot-width:456px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![CAN calibration panel showing a simulated run at the encoder table, with a Stop button](../assets/motor-gui/calibration-can-light.webp){ width=456 height=252 loading=lazy decoding=async }](../assets/motor-gui/calibration-can-light.webp){ .gui-shot__light }
    [![CAN calibration panel showing a simulated run at the encoder table, with a Stop button](../assets/motor-gui/calibration-can-dark.webp){ width=456 height=252 loading=lazy decoding=async }](../assets/motor-gui/calibration-can-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:77%;--y:51%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:4.5%;--y:86%" aria-hidden="true">2</span>

    </div>
    <figcaption markdown="1">

    1. The **current step** of the run. The demo drive is faster than a real one.
    2. **Stop** ends the run.

    </figcaption>
    </figure>

=== "UART"

    1. Open **Calibration**.
    2. Choose **Run full calibration** for the normal setup. The console shows each step and the result.
    3. Wait for any encoder table and anti-cogging runs to finish. Their progress appears in the calibration panel on supported firmware.
    4. Click **#Save** if Motor GUI reports that calibration succeeded and still needs saving.

    **Run motor only** skips the encoder table and anti-cogging on firmware that supports this option. Use **#Save** to keep a successful motor-only result.

    <figure class="gui-shot" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![UART calibration panel beside the command log after a successful simulated calibration](../assets/motor-gui/calibration-light.webp){ width=928 height=708 loading=lazy decoding=async }](../assets/motor-gui/calibration-light.webp){ .gui-shot__light }
    [![UART calibration panel beside the command log after a successful simulated calibration](../assets/motor-gui/calibration-dark.webp){ width=928 height=708 loading=lazy decoding=async }](../assets/motor-gui/calibration-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:32%;--y:9.8%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:21%;--y:55.5%" aria-hidden="true">2</span>
    <span class="gui-shot__mark" style="--x:59.5%;--y:5.1%" aria-hidden="true">3</span>
    <span class="gui-shot__mark" style="--x:15.1%;--y:82.3%" aria-hidden="true">4</span>

    </div>
    <figcaption markdown="1">

    1. The **result** shows success and whether the drive saved the calibration. This simulated run shows **Done · saved**.
    2. **Run full calibration** starts the complete routine.
    3. The **console** shows the driver's messages and progress.
    4. **#Default** clears the saved setup. Clicking it after a successful calibration would erase that result.

    </figcaption>
    </figure>

!!! success "Check the result"

    Confirm the drive reports **Calibrated** before you move it. If the run failed, read the result in the panel over CAN or the first failed step in the log over UART. Then use the matching driver guide above.

## Check the electrical offset

A wrong electrical offset costs torque. Full calibration on firmware 111 checks it for you. You can also check a calibrated motor on its own over CAN. The motor turns here too, so leave the shaft free.

1. Open **Calibration** and find **Offset check**.
2. Click **Measure**, check the node and click **Start measuring**.
3. Read **Offset error**. Up to 2° is good.
4. If it is more, run **Measure and correct**. Click **Save config** to keep the correction.

Continue to [Control, tune and record](tuning.md) for your first test and live plots.
