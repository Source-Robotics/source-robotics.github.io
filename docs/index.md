---
hide:
  - navigation
  - toc
---

# Source Robotics documentation

Find setup instructions, commands and troubleshooting guides for our robots, grippers and motor controllers.

## Robot arms

<div class="grid cards products" markdown>

-   ![PAROL6 desktop robotic arm](assets/products/parol6.webp){ .product-photo }

    **PAROL6** <small class="product-updated"><!-- updated: PAROL-docs --></small>

    ---

    The 3D-printed desktop robot arm: the robot manual, the control board, the end effectors, the GUIs,
    programming with the Python API and ROS 2, and the build guide from the printed parts to the first run.

    [:octicons-arrow-right-24: PAROL6 documentation](https://docs.source-robotics.com/PAROL-docs/)

-   :material-robot-industrial:{ .lg .middle } **PAR6**

    ---

    The collaborative robot arm for education, research and AI: the arm, the Robot Control Box, programming and the
    real-time interface.

    :material-clock-outline: Coming soon

    [:octicons-arrow-right-24: Assembly manual in 3D](https://docs.source-robotics.com/assembly/par6/)

-   ![RAFT force-feedback teleoperation arm](assets/products/raft.webp){ .product-photo }

    **RAFT** <small class="product-updated"><!-- updated: RAFT-teleoperation-arm --></small>

    ---

    The open-source teleoperation arm with force feedback, in beta: a scaled-down PAR6 on seven serial servos,
    run by an ESP32 on one PoE cable, with its own web GUI. The build guide, the parts list and the firmware
    are on GitHub.

    [:octicons-arrow-right-24: RAFT on GitHub](https://github.com/Source-Robotics/RAFT-teleoperation-arm)

    [:octicons-arrow-right-24: Assembly manual in 3D](https://docs.source-robotics.com/assembly/raft/)

</div>

## Grippers

<div class="grid cards products" markdown>

-   ![MSG compliant AI stepper gripper](assets/products/msg.webp){ .product-photo }

    **MSG gripper** <small class="product-updated"><!-- updated: MSG-gripper-docs --></small>

    ---

    The compliant stepper gripper on the STEPFOC driver: three stepper sizes, three strokes up to 155 mm,
    force and position control over CAN, open source from the printed body to the firmware.

    [:octicons-arrow-right-24: MSG documentation](https://docs.source-robotics.com/MSG-gripper-docs/)

    [:octicons-arrow-right-24: Assembly manual in 3D](https://docs.source-robotics.com/assembly/msg/)

-   ![SSG-48 adaptive electric gripper](assets/products/ssg48.webp){ .product-photo }

    **SSG-48 gripper** <small class="product-updated"><!-- updated: SSG48-gripper-docs --></small>

    ---

    The adaptive electric gripper on the Spectral Micro driver: 48 mm stroke, fin-ray or solid fingers, force
    feedback, a 3D configurator to try the fingers and the colours.

    [:octicons-arrow-right-24: SSG-48 documentation](https://docs.source-robotics.com/SSG48-gripper-docs/)

    [:octicons-arrow-right-24: Assembly manual in 3D](https://docs.source-robotics.com/assembly/ssg-48/)

</div>

## Motor controllers

<div class="grid cards products" markdown>

-   ![STEPFOC stepper motor FOC driver](assets/products/stepfoc.webp){ .product-photo }

    **STEPFOC** <small class="product-updated"><!-- updated: STEPFOC-docs --></small>

    ---

    Field-oriented control for stepper motors on the back of a NEMA 17: position, speed, torque and impedance
    modes, CAN and UART, Motor GUI in the browser, a Python library.

    [:octicons-arrow-right-24: STEPFOC documentation](https://docs.source-robotics.com/STEPFOC-docs/)

-   ![Spectral Micro BLDC controller](assets/products/spectral.webp){ .product-photo }

    **Spectral Micro** <small class="product-updated"><!-- updated: Spectral-BLDC-docs --></small>

    ---

    The compact field-oriented controller for brushless and gimbal motors: STEPFOC's sister, with similar hardware
    and firmware and practically the same commands and tools.

    [:octicons-arrow-right-24: Spectral Micro documentation](https://docs.source-robotics.com/Spectral-BLDC-docs/)

</div>

## Assembly manuals

<div class="grid cards" markdown>

-   :material-rotate-3d-variant:{ .lg .middle } **Assembly manuals in 3D**

    ---

    Build the arms and grippers step by step: turn the model, play each step and tick off the parts, in the
    browser on a computer or a phone.

    [:octicons-arrow-right-24: All assembly manuals](https://docs.source-robotics.com/assembly/)

</div>

## Software manuals

<div class="grid cards" markdown>

-   :material-chart-line:{ .lg .middle } **Motor GUI**

    ---

    Set up and tune motor drivers, run grippers and update firmware from your browser.

    [:octicons-arrow-right-24: Motor GUI guide](motor-gui/index.md)

</div>

## Software and integrations

<div class="grid cards" markdown>

-   :material-code-braces:{ .lg .middle } **Develop**

    ---

    ROS 2, Python libraries, simulation models, teleoperation devices and tools for every product, with what
    each one works with and how far along it is.

    [:octicons-arrow-right-24: Software and integrations](develop.md)

</div>

## What's new

The latest releases of the products, from their repositories on GitHub:

<!-- releases -->

Each site's release notes say what changed in the firmware or the product, and the version selector in each
site's header switches between the releases it documents.

## Help, comments and source code

- **Comments:** every page of every site ends with a comments box. The threads live in the
  [Discussions of this repository](https://github.com/Source-Robotics/source-robotics.github.io/discussions),
  one per page, and a GitHub account is all it takes to write.
- **Questions and discussion:** the [Source Robotics Discord](https://discord.gg/prjUvjmGpZ).
- **A mistake in a manual:** every page has a link to edit it on GitHub or to report the problem.
- **Hardware designs, firmware and software:** [github.com/Source-Robotics](https://github.com/Source-Robotics).
- **For AI tools:** every page of every site is also served as Markdown, and each site publishes an index for
  language models: [PAROL6](https://docs.source-robotics.com/PAROL-docs/latest/llms.txt),
  [MSG](https://docs.source-robotics.com/MSG-gripper-docs/latest/llms.txt),
  [SSG-48](https://docs.source-robotics.com/SSG48-gripper-docs/latest/llms.txt),
  [STEPFOC](https://docs.source-robotics.com/STEPFOC-docs/latest/llms.txt),
  [Spectral Micro](https://docs.source-robotics.com/Spectral-BLDC-docs/latest/llms.txt).
