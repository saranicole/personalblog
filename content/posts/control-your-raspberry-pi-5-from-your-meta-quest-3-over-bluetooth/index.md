---
title: "Control your Raspberry Pi 5 from your Meta Quest 3 over Bluetooth"
date: 2024-07-15T22:50:29
lastmod: 2024-07-16T01:24:26
slug: "control-your-raspberry-pi-5-from-your-meta-quest-3-over-bluetooth"
description: "The Meta Quest 3 is capable of so much since it is an Android based device and can leverage the existing Android app ecosystem - if you know how to do it! Let's control our…"
categories: ["raspberry pi", "technology", "virtual reality"]
---

The Meta Quest 3 is capable of so much since it is an Android based device and can leverage the existing Android app ecosystem - if you know how to do it! Let's control our Raspberry Pi 5 from within virtual reality over Bluetooth.

Keep in mind that using Bluetooth to pair these two devices limits our ability to connect from a physically distant location. I personally prefer this since exposing it over say, SSH, would open it up to potential exploits over the Internet. I personally wouldn't trust an SSH private key to an Android app - if you see one asking you for that, I would recommend against using it. For my use case, Bluetooth works perfectly well since I always use my Pi when I'm in close proximity to my Quest.

Disclaimer:

In this tutorial I endorse the use of [Bluedot](https://bluedot.readthedocs.io/), an Android [app](http://play.google.com/store/apps/details?id=com.stuffaboutcode.bluedot) by the tech rockstar [Martin O'Hanlon](https://www.ohanlonweb.com/). The app is MIT [licensed](https://github.com/martinohanlon/BlueDot/blob/master/LICENSE) which means you are free to use it for private or commercial use, and you can even distribute it, but you don't have any warranty or liability claims when using it.

Prerequisites:

- Follow this [video tutorial](https://sidequestvr.com/space/142/p/2690/how-to-set-up-sidequest-step-by-step-video-guide) or this [pdf tutorial](https://cdn-learn.adafruit.com/downloads/pdf/sideloading-on-oculus-quest.pdf) and have SideQuest downloaded, installed and connected to your Quest 3. Note that you will need the "advanced" version of SideQuest in order to install apk files not distributed by the SideQuest store.
- You will need to download the apk file from the Bluedot Github repository - click [here](https://github.com/martinohanlon/BlueDot/raw/master/clients/android/app/release/app-release.apk) for the direct download link, or [here](https://github.com/martinohanlon/BlueDot) for the repository link
- You should be familiar with how to sideload an apk file (not from the SideQuest store). See page 7 of the [pdf tutorial](https://cdn-learn.adafruit.com/downloads/pdf/sideloading-on-oculus-quest.pdf) for a refresher
- [Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/) with appropriate accessories
  - an SD card with the Raspberry Pi OS and enough space for this exercise – 50 GB or more should be plenty
  - a power supply that outputs 27W that connects via USB-C
  - a micro HDMI cable with an output compatible with a monitor of your choice
  - a mouse and keyboard that can connect via USB type A (the standard big type) or Bluetooth

If you are brand new to the Raspberry Pi, there is a great “Getting Started” tutorial at <https://www.raspberrypi.com/documentation/computers/getting-started.html> . This tutorial assumes you have already gone through these steps and have your Pi powered, booted up, configured with your login details, and connected to Wifi .

Steps:

1. Sideload the Bluedot [apk](https://github.com/martinohanlon/BlueDot/raw/master/clients/android/app/release/app-release.apk) onto the Meta Quest 3

![](screenshot-2024-07-15-at-5.13.54-pm.png)

2. Boot up your Pi and ensure that Bluetooth is enabled - on mine it came up enabled automatically.

3. Create a Python script on your Pi to listen for Bluedot button presses. Here is a simple one from the Bluedot [docs](https://bluedot.readthedocs.io/en/latest/recipes.html) that says "Hello World" when the button is pressed

```
from bluedot import BlueDot
from signal import pause

def say_hello():
    print("Hello World")

bd = BlueDot()
bd.when_pressed = say_hello

pause()
```

4. Install the dependencies `bluedot` and `signal`, using a virtual environment as described in [this](https://learn.adafruit.com/python-virtual-environment-usage-on-raspberry-pi/overview) tutorial. Keep in mind that using pip to install packages in the Pi environment directly may break system packages.

5. Run the Python script on the Pi. Unless this script is active and running Bluedot on the Pi will not be able to pair with the Bluedot app on the Quest 3

```
(myenv)pi@raspberrypi:~ $ python3 myrecipe.py
```

6. Back on the Quest, turn on Settings &gt; Bluetooth. It should automatically begin scanning for available devices

![](bluetooth_quest-1024x544.png)

7. On the Pi, click the Bluetooth icon and click "Make Discoverable".

![](bluetooth_pi_discoverable.png)

The icon should begin flashing

![](bluetooth_pi_flashing.png)

8. On the Quest you should see "raspberrypi" as an available device. When you click it, it will give you a pairing code. Back on the Pi, click the pop-up for pairing. On the Quest, click "Pair" as well. I found it easier to click the pairing pop-up on the Pi first and then on the Quest. If you happen to do it in the reverse order clicking "Pair" on the Quest first, you will need to click "Stop Discovery" on the Pi to get it to recognize the pairing.

The Quest and Pi should be paired via Bluetooth at this point.

9. Open the Bluedot app from App Library &gt; Unknown Sources

![](bluedot_quest.png)

10. Select the raspberrypi from the list of devices.

![](bluedot_pi-1.png)

It should pop up with a screen that says "Connected" and a big blue dot

![](bluedot_bigblue.png)

11. Click the dot, and check the Pi to see if it says "Hello World"

![](bluedot_to_pi-1024x576.png)

12. If it does, congratulations, you have connected your Quest 3 to your Pi 5!

In this tutorial we learned how to connect a Raspberry Pi 5 to a Quest 3 over Bluetooth, and click a button to execute an action on the Pi from with virtual reality.

Enjoy!
