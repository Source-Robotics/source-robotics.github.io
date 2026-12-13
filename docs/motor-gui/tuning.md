---
description: Send motor setpoints, tune the drive with live plots and export recorded telemetry from Motor GUI.
---

# Control, tune and record

Start with a [calibrated motor](calibration.md) and the limits from your [product manual](index.md#product-manuals). You can practise these controls first with [Mock CAN (demo)](connect.md#try-it-without-hardware).

## Before the first move

!!! warning "Support a load before stopping"

    Both **STOP** and **Clear errors** can release a load the motor is holding.

Find **STOP** in the header. **Esc** also sends it while Motor GUI has focus. Close any Help menu or dialog and leave search fields before using the shortcut.

On CAN, **STOP** latches an E-stop on the selected node. On UART, hover over **STOP** to see which command the app will send. If the drive reports support for `#Estop`, the stop latches. With older or unidentified firmware, Motor GUI sends `#Idle` during motion and `#Reset` during motor calibration.

After correcting the cause, use **Clear errors** to release a latched stop. The drive goes idle.

## Send a setpoint

1. Select the intended drive. On CAN, check its node in the connection bar.
2. Open **Control** and choose **Position**, **Speed**, **Current** or **PD**.
3. Enter a setpoint in the units shown on the card.
4. Click **Send setpoint** and compare the command with the measured response.

On CAN, the jog slider is a second way to enter a command. **Live stream while dragging** sends changes as you move it. On UART, use the setpoint field.

<figure class="gui-shot" style="--shot-width:350px" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The Position control card with mode tabs, setpoint field, Send setpoint and jog slider](../assets/motor-gui/control-light.webp){ width=317 height=391 loading=lazy decoding=async }](../assets/motor-gui/control-light.webp){ .gui-shot__light }
[![The Position control card with mode tabs, setpoint field, Send setpoint and jog slider](../assets/motor-gui/control-dark.webp){ width=317 height=391 loading=lazy decoding=async }](../assets/motor-gui/control-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:94%;--y:9.8%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:47%;--y:19%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:95%;--y:64%" aria-hidden="true">3</span>

</div>
<figcaption markdown="1">

The **Control** card in the CAN demo.

1. Choose the **control mode**.
2. The **position setpoint** is in encoder ticks in this mode.
3. The **jog slider** changes the target interactively.

</figcaption>
</figure>

## Start the UART plots

1. Open **Control** and find **Stream** above the plots.
2. Choose the period in milliseconds and click **Start · #Cyc**.
3. Wait for **Receiving** and a count in lines per second. Restart the stream after each reconnect.

<figure class="gui-shot" style="--shot-width:570px" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Active UART telemetry stream showing its period, stop button, receive rate and Setup steps](../assets/motor-gui/uart-stream-light.webp){ width=570 height=75 loading=lazy decoding=async }](../assets/motor-gui/uart-stream-light.webp){ .gui-shot__light }
[![Active UART telemetry stream showing its period, stop button, receive rate and Setup steps](../assets/motor-gui/uart-stream-dark.webp){ width=570 height=75 loading=lazy decoding=async }](../assets/motor-gui/uart-stream-dark.webp){ .gui-shot__dark }

</div>
<figcaption markdown="1">

The simulated drive is sending samples. **Stop · #Cyc 0** ends the stream.

</figcaption>
</figure>

If the badge says **No data arriving**, open **Setup steps**. Check **Console** for incoming lines that start with `$`. These carry the samples Motor GUI plots.

## Tune with live plots

1. Open **Tuning** and wait for the table to read the values in force.
2. Change one gain or limit and click **Write** on that row.
3. Compare the response on the live plots. The **Test signal** card can run a short, repeatable test on a setpoint you choose.
4. Use **Save config** over CAN or **#Save** over UART to store the settings the drive can keep. Settings marked **RAM** reset when the drive restarts.

Use the [STEPFOC tuning guide](https://docs.source-robotics.com/STEPFOC-docs/latest/05-setup/tuning/) or the [Spectral Micro tuning guide](https://docs.source-robotics.com/Spectral-BLDC-docs/latest/05-setup/tuning/) for the order to tune the loops and the device limits.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The tuning table and a position test signal with its tracking results](../assets/motor-gui/tuning-light.webp){ width=913 height=455 loading=lazy decoding=async }](../assets/motor-gui/tuning-light.webp){ .gui-shot__light }
[![The tuning table and a position test signal with its tracking results](../assets/motor-gui/tuning-dark.webp){ width=913 height=455 loading=lazy decoding=async }](../assets/motor-gui/tuning-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:31.5%;--y:21.5%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:93.4%;--y:33%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:53%;--y:56%" aria-hidden="true">3</span>

</div>
<figcaption markdown="1">

1. **In force** is the value on the drive. Enter an edit in **New**.
2. Pick the **test signal** shape, target, amplitude and duration.
3. **Tracking** shows how closely the simulated motor followed the test.

</figcaption>
</figure>

### Settings for firmware 111

These rows appear in **Tuning** on a drive with firmware 111 or newer.

| Row | What it sets | After a restart |
| --- | --- | --- |
| **PD, torque ticks/s** | A speed limit for the PD and torque modes. It is not a safety function. | Kept if saved |
| **Overcurrent mA** | The current that stops the drive with an error. The motor then no longer holds. | Off |
| **Setpoint run-on ms** | How long a position setpoint keeps moving between two commands, for smoother motion. | Off |
| **In PD and torque** | Anti-cogging in the PD and torque modes too. | Kept if saved |
| **Offset 0.1°** | The electrical offset. Change it only for a motor that cannot be calibrated where it is. | Kept if saved |

The [STEPFOC](https://docs.source-robotics.com/STEPFOC-docs/latest/06-operation/motor-gui/#the-settings-of-firmware-111) and [Spectral Micro](https://docs.source-robotics.com/Spectral-BLDC-docs/latest/06-operation/motor-gui/#the-settings-of-firmware-111) manuals explain each one.

### Settings for firmware 112

These rows appear in **Tuning** on a drive with firmware 112 or newer, from Motor GUI 0.9.0. All three are off by default.

| Row | What it sets | After a restart |
| --- | --- | --- |
| **Anti-windup** | In the velocity loop: off or on. When on, the loop's integral stops growing while a motor is held at its current limit by a hand or a collision, so it goes less far past its position when it is let go. Motion that never reaches the current limit is unchanged. Position and velocity modes. Parameter 105. | Kept if saved |
| **Load d current mA/A** | A d current that follows the load: this many mA of d current for every A of q current the drive asks for, on top of the d current setpoint. It helps a motor near its current limit hold steadily. It costs heat under load and none at rest. Parameter 104: 0 to 500. | Kept if saved |
| **Speed error ticks/s** | A speed limit that stops the drive with a velocity error when the motor stays above it for 1 ms, in any mode except idle. Parameter 103: 0, or 2000 to 2,000,000. | Kept if saved |

!!! warning "A speed error lets the motor go"

    After a speed error the motor no longer holds until you click **Clear errors**. A STEPFOC brakes or coasts as **When idle** says. A Spectral Micro coasts. Set the threshold above every speed you use, the calibration's runs included. Do not use it where a load would fall when the motor lets go.

On firmware 112 the drive panel and **Tables** over CAN also show whose encoder table is in force: the drive's own, or one written by a host such as the Python library.

## Record and export telemetry

1. Wait for live data. On UART, [start the stream](#start-the-uart-plots) first.
2. Click **Record** or **New recording** and run the test move.
3. Click **Stop recording**.
4. Click **Export CSV** to save the samples and setpoints.

Use **Setpoints** to show the command alongside the measured curve. **Pause** freezes the plots while recording continues. Double-click a zoomed plot to return to the newest samples.

Export before starting **New recording**, which replaces the previous samples. Motor recording stops automatically at 180,000 samples.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Live telemetry toolbar with a completed recording, Export CSV, time window and Pause](../assets/motor-gui/recording-light.webp){ width=616 height=238 loading=lazy decoding=async }](../assets/motor-gui/recording-light.webp){ .gui-shot__light }
[![Live telemetry toolbar with a completed recording, Export CSV, time window and Pause](../assets/motor-gui/recording-dark.webp){ width=616 height=238 loading=lazy decoding=async }](../assets/motor-gui/recording-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:75.5%;--y:22.5%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:18.8%;--y:29.5%" aria-hidden="true">2</span>

</div>
<figcaption markdown="1">

1. The **sample count** shows that the recording has data.
2. **Export CSV** saves the recording.

</figcaption>
</figure>

For an event too brief to see in the live plots, use [Capture over CAN](troubleshooting.md#capture-a-short-fault).
