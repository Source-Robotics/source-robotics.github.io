---
description: Calibrate, activate and command an MSG or SSG-48 gripper in Motor GUI.
---

# Run a gripper

Follow the [MSG](https://docs.source-robotics.com/MSG-gripper-docs/latest/05-setup/motor-gui/) or [SSG-48](https://docs.source-robotics.com/SSG48-gripper-docs/latest/05-setup/motor-gui/) guide to prepare the gripper. For a self-built unit, use its product guide to apply the right preset and calibrate the motor first.

## Connect and calibrate the jaws

1. [Connect over CAN](connect.md#connect-your-hardware).
2. Select the gripper's node and switch to **Gripper** in the header.
3. Wait for position and current feedback. Deactivate the gripper if it is active.
4. Remove any object from the jaws. Click **Calibrate**, then **Start calibration** and keep the travel clear.
5. Wait for **Calibrated**, then click **Activate**.

If the panel keeps waiting for feedback, check [the connection](troubleshooting.md#connection-problems) and confirm the drive is configured for gripper mode.

## Move and inspect the gripper

Set the position, speed and current limit in **Commands**. Position runs from **0** (open) to **255** (closed). Each **Set** sends that row's value along with the other last-sent values. **Open** and **Close** use the speed and current shown in the controls. **Stop** requests idle. For a latched stop, use **STOP** in the header.

<figure class="gui-shot" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The activated mock SSG-48 showing gripper state, commands, live plots and jaw opening](../assets/motor-gui/gripper-light.webp){ width=1440 height=830 loading=lazy decoding=async }](../assets/motor-gui/gripper-light.webp){ .gui-shot__light }
[![The activated mock SSG-48 showing gripper state, commands, live plots and jaw opening](../assets/motor-gui/gripper-dark.webp){ width=1440 height=830 loading=lazy decoding=async }](../assets/motor-gui/gripper-dark.webp){ .gui-shot__dark }

<span class="gui-shot__mark" style="--x:11%;--y:11.8%" aria-hidden="true">1</span>
<span class="gui-shot__mark" style="--x:13%;--y:38.5%" aria-hidden="true">2</span>
<span class="gui-shot__mark" style="--x:33.2%;--y:13.7%" aria-hidden="true">3</span>
<span class="gui-shot__mark" style="--x:83%;--y:10.6%" aria-hidden="true">4</span>

</div>
<figcaption markdown="1">

The mock SSG-48 in **Gripper** view. The MSG uses the same controls.

1. **Gripper** shows calibration, activation and fault state.
2. **Commands** holds the position, speed and current settings.
3. **Live plots** show measured position and current. Use **Record** and **Export CSV** to capture a run.
4. **Grip** shows jaw opening and estimates grip force from motor current.

</figcaption>
</figure>

## Read jaw opening and grip force

Check the model shown at the top of **Grip**. If the drive cannot identify the gripper, **Auto** may guess from the controller. Pick the installed model yourself. For an MSG, match both the rail length and the stepper size.

With the jaws clear, close the fitted fingers on empty space. Click **Zero** to measure from where those fingers meet. When the drive detects an object, **Object width** uses that reference. **Grip force** estimates newtons from the motor current and the selected model while gripping.

## Repeat a movement

1. Set **Position A** and **Position B** in **Repeat-cycle test**.
2. Set the speed, current, number of cycles, dwell and move timeout.
3. Keep the workspace clear and the Motor GUI tab visible, then click **Start test**.
4. Use **Stop test** to cancel. A cancelled test must be started again manually.

<figure class="gui-shot" style="--shot-width:420px" markdown="1">
<div class="gui-shot__image" markdown="1">

[![The Repeat-cycle test card with positions A and B, limits, dwell, timeout and start and stop controls](../assets/motor-gui/gripper-cycle-light.webp){ width=331 height=322 loading=lazy decoding=async }](../assets/motor-gui/gripper-cycle-light.webp){ .gui-shot__light }
[![The Repeat-cycle test card with positions A and B, limits, dwell, timeout and start and stop controls](../assets/motor-gui/gripper-cycle-dark.webp){ width=331 height=322 loading=lazy decoding=async }](../assets/motor-gui/gripper-cycle-dark.webp){ .gui-shot__dark }

</div>
<figcaption>One cycle travels from A to B. The test stops on contact, a fault, lost feedback or a move timeout.</figcaption>
</figure>
