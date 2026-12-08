---
description: Set up Source Robotics motor drivers and grippers in Motor GUI. Find illustrated guides to connecting, calibrating, tuning and updating firmware.
---

# Motor GUI

Set up STEPFOC and Spectral Micro drives, operate MSG and SSG-48 grippers, and update firmware from your browser.

[Open Motor GUI](https://motorgui.com/){ .md-button .md-button--primary }

<div class="grid cards" markdown>

-   :material-usb-port:{ .lg .middle } **[Connect and try the demo](connect.md)**

    Pick CAN or UART, find the right serial port, or try the mock motor and gripper.

-   :material-cog-outline:{ .lg .middle } **[Calibrate a motor](calibration.md)**

    Start with a new board or a used drive, apply the motor preset and calibrate over CAN or UART.

-   :material-chart-line:{ .lg .middle } **[Control, tune and record](tuning.md)**

    Send a setpoint, adjust gains and record telemetry to CSV.

-   :material-robot-industrial:{ .lg .middle } **[Run a gripper](grippers.md)**

    Calibrate the jaws, set a grip and run a repeat-cycle test.

-   :material-chip:{ .lg .middle } **[Update firmware](firmware.md)**

    Select a driver and release, confirm the target and flash the firmware.

-   :material-wrench-outline:{ .lg .middle } **[Troubleshoot](troubleshooting.md)**

    Find a missing port or node, read a drive fault and capture the signals around it.

</div>

## The workspace

The screenshots follow the theme selected in the docs header. Select a screenshot to enlarge it with its numbered key. On a small screen, select **Actual size** and scroll across the image to read the controls.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![Motor GUI with a connected mock motor, section menu, live plots and drive panel](../assets/motor-gui/workspace-light.webp){ width=1440 height=830 loading=lazy decoding=async }](../assets/motor-gui/workspace-light.webp){ .gui-shot__light }
[![Motor GUI with a connected mock motor, section menu, live plots and drive panel](../assets/motor-gui/workspace-dark.webp){ width=1440 height=830 loading=lazy decoding=async }](../assets/motor-gui/workspace-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:11.5%;--y:3.6%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:10%;--y:12.9%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:36%;--y:33.5%" aria-hidden="true">3</span>
<span class="gui-shot__mark" style="--x:83.5%;--y:10%" aria-hidden="true">4</span>

</div>
<figcaption markdown="1">

Motor GUI with **Mock CAN (demo)**.

1. **Connection bar** for the transport, device and CAN node.
2. **Section menu** for control, setup, inspection and configuration.
3. **Live telemetry** for position, speed and current.
4. **Drive panel** for health, voltage, temperature and device information.

</figcaption>
</figure>

## Product manuals

Use the product manual for wiring, mounting and device limits.

- [STEPFOC](https://docs.source-robotics.com/STEPFOC-docs/)
- [Spectral Micro](https://docs.source-robotics.com/Spectral-BLDC-docs/)
- [MSG gripper](https://docs.source-robotics.com/MSG-gripper-docs/)
- [SSG-48 gripper](https://docs.source-robotics.com/SSG48-gripper-docs/)
