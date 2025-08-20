# TTY Watcher

When frequently connecting and disconnecting devices, sometimes they fail to enumerate properly, making them inaccessible. To provide better transparency regarding which serial devices and ST-Link debuggers are connected, I created this applet some time ago and perhaps it could be useful for someone else.

This applet is designed for the Cinnamon desktop environment and is compatible with Linux Mint and other distributions that use Cinnamon.


This applet dynamically displays connected `ttyACM`, `ttyUSB`, and `stlink` devices in real-time.

![TTY Watcher in Action](resources/images/tty.gif)

In the image above, you can see the applet in action, displaying the connected devices in real-time. At the end, `ttyACM0`, `ttyACM1`, `ttyUSB0`, and an `STlink` are connected.

## Installation

1. Download the applet from the Cinnamon applet repository (coming soon) or from this repository.
2. Extract the downloaded archive.
3. Copy the extracted folder to the Cinnamon applets directory (`~/.local/share/cinnamon/applets/ttywatcher@aleks`).
4. Open the Cinnamon applets settings.
5. Find "TTY Watcher" in the list of available applets.
6. Drag and drop the applet to the desired location on your panel.

## Usage

Once the applet is installed and added to your panel, it will automatically detect and display connected `ttyACM`, `ttyUSB`, and `stlink` devices. The applet shows the device names and types in a compact format.

## License

This applet is released under the MIT License. You are free to modify and distribute it under the terms of the license.


