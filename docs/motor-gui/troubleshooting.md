---
description: Fix connection problems, read driver faults and collect a usable Motor GUI bug report.
---

# Troubleshoot Motor GUI

## Connection problems

| Symptom | What to check |
| --- | --- |
| The port picker is missing | Open motorgui.com in desktop Chrome or Edge. Use **Mock CAN (demo)** to check that the app itself opens. |
| The adapter is missing from the picker | Check that the operating system sees it as a serial port. On Windows, look under **Ports (COM & LPT)** in Device Manager. |
| The port appears but will not open | Close any serial monitor, Python script or other browser tab using the adapter. |
| CAN connects but no nodes reply | Wait a few seconds after power-on for the application to start, then click **Rescan**. Check drive power, bitrate, termination and slcan firmware. |
| Two drives share a CAN ID | Connect to one drive at a time to [assign a unique ID](connect.md#give-a-drive-its-own-can-id), then rescan the bus. |
| UART opens but the drive does not reply | Check the baud rate, shared ground and that adapter TX goes to drive RX and vice versa. |
| UART replies but the plots are empty | [Start the UART plots](tuning.md#start-the-uart-plots) and look for the **Receiving** badge. |
| The gripper view waits for feedback | Confirm the selected CAN node and check that its drive is configured for gripper mode. |

See [Connect your hardware](connect.md#connect-your-hardware) for the controls and default rates.

## Calibration problems

| Symptom | What to check |
| --- | --- |
| **Calibrating over CAN needs firmware 111** | [Update the drive](firmware.md) or calibrate over UART. |
| **Not started** | Read the reason under it. Over CAN the drive starts only when it is idle, has no fault and is outside gripper mode. |
| **Off in gripper mode** | This section calibrates the motor on its own. To calibrate the jaws, use [Gripper view](grippers.md#connect-and-calibrate-the-jaws). |
| **Node … is calibrating. Stop it first.** | Wait for the run to end, or click **Stop** in **Calibration**. |
| **Not calibrated** after a stopped or failed run | Click **Restart the drive** in the result, or power-cycle it, to get the last saved calibration back. Do not save first. |

See [Run calibration](calibration.md#run-calibration) for the steps.

## Read a drive fault

Over **CAN**, Motor GUI reads the selected drive's fault flags automatically. Over **UART**, click **Pull info** at the top of the drive panel to refresh them. **Health** shows the flags from the last pull.

1. Look at **Health** in the drive panel and read the explanation beside the highlighted fault.
2. Check the power, wiring or device setting the fault points to. See the [product manual](index.md#product-manuals) for the recovery procedure.
3. Support any held load before using **Clear errors**. Clearing the fault also sets the drive idle. The fault returns if the drive still detects the problem.

On firmware 112, a **Velocity** fault can come from the speed error threshold set in [Tuning](tuning.md#settings-for-firmware-112) (parameter 103). The explanation under the lights then says so. Find out what drove the motor that fast, or raise the threshold above every speed you use, then click **Clear errors**.

=== "CAN"

    <figure class="gui-shot" style="--shot-width:340px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![CAN drive panel with a simulated E-stop fault, its explanation, bus voltage and temperature](../assets/motor-gui/drive-fault-light.webp){ width=297 height=571 loading=lazy decoding=async }](../assets/motor-gui/drive-fault-light.webp){ .gui-shot__light }
    [![CAN drive panel with a simulated E-stop fault, its explanation, bus voltage and temperature](../assets/motor-gui/drive-fault-dark.webp){ width=297 height=571 loading=lazy decoding=async }](../assets/motor-gui/drive-fault-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:59%;--y:5.6%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:91%;--y:29.2%" aria-hidden="true">2</span>

    </div>
    <figcaption markdown="1">

    1. **Health** shows the live fault count and status lights.
    2. This demo shows a latched **E-stop**. The note below the lights explains the fault.

    </figcaption>
    </figure>

=== "UART"

    <figure class="gui-shot" style="--shot-width:340px" markdown="1">
    <div class="gui-shot__image" markdown="1">

    [![UART drive panel with Pull info, a latched E-stop and the time of the last pull](../assets/motor-gui/drive-fault-uart-light.webp){ width=296 height=474 loading=lazy decoding=async }](../assets/motor-gui/drive-fault-uart-light.webp){ .gui-shot__light }
    [![UART drive panel with Pull info, a latched E-stop and the time of the last pull](../assets/motor-gui/drive-fault-uart-dark.webp){ width=296 height=474 loading=lazy decoding=async }](../assets/motor-gui/drive-fault-uart-dark.webp){ .gui-shot__dark }

    <span class="gui-shot__mark" style="--x:45%;--y:3%" aria-hidden="true">1</span>
    <span class="gui-shot__mark" style="--x:50%;--y:12.4%" aria-hidden="true">2</span>

    </div>
    <figcaption markdown="1">

    1. **Pull info** requests a fresh reading from the drive.
    2. **Health** reports the state at the last pull. The simulated E-stop lights both **General** and **E-stop**.

    </figcaption>
    </figure>

## Capture a short fault

Use **Capture** over CAN when a fault occurs between samples in the live plots. On supported drives, the controller records 1,024 samples per channel inside its control loop.

1. In **Motor**, select the intended CAN node and open **Capture**.
2. Choose the three signals to record in **Channel A**, **B** and **C**.
3. Set **Trigger** to **An error (a watchdog trip too)**. Set **Pre-trigger samples** to keep the lead-up to the event.
4. Click **Capture** before the next fault. To practise in **Mock CAN (demo)**, use **Now** for an immediate capture.
5. Once the three traces appear, click **Export CSV**. Time zero marks the trigger.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Completed mock capture with the error trigger, 100 pre-trigger samples, three plots and Export CSV](../assets/motor-gui/drive-capture-light.webp){ width=912 height=559 loading=lazy decoding=async }](../assets/motor-gui/drive-capture-light.webp){ .gui-shot__light }
[![Completed mock capture with the error trigger, 100 pre-trigger samples, three plots and Export CSV](../assets/motor-gui/drive-capture-dark.webp){ width=912 height=559 loading=lazy decoding=async }](../assets/motor-gui/drive-capture-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:35.8%;--y:40.7%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:49.4%;--y:22.3%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:32.3%;--y:65%" aria-hidden="true">3</span>

</div>
<figcaption markdown="1">

1. This **Mock CAN** example uses the **error** trigger with 100 pre-trigger samples.
2. The vertical line marks the trigger. Samples to its left show what happened beforehand.
3. **Export CSV** saves all three channels and their times relative to the trigger.

</figcaption>
</figure>

## Report a problem

1. Open **Help and feedback**, then choose **Report a bug**.
2. Include the drive model, firmware version, transport and CAN node if applicable.
3. Describe what you did and what the app showed. Choose whether to attach the available diagnostics in the form.

If you are collecting evidence separately, use **Frame log** on CAN, **Console** on UART or **Connection diagnostics** in Gripper view.

<figure class="gui-shot" style="--shot-width:355px" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Open Motor GUI Help menu with Documentation, Report a bug and Keyboard shortcuts](../assets/motor-gui/help-light.webp){ width=260 height=352 loading=lazy decoding=async }](../assets/motor-gui/help-light.webp){ .gui-shot__light }
[![Open Motor GUI Help menu with Documentation, Report a bug and Keyboard shortcuts](../assets/motor-gui/help-dark.webp){ width=260 height=352 loading=lazy decoding=async }](../assets/motor-gui/help-dark.webp){ .gui-shot__dark }

</div>
<figcaption>Open the question-mark menu in the header for documentation, reporting and keyboard shortcuts.</figcaption>
</figure>
