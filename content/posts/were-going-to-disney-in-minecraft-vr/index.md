---
title: "We're going to Disney! ... in Minecraft VR"
date: 2026-05-10T03:06:58
lastmod: 2026-05-11T13:07:32
slug: "were-going-to-disney-in-minecraft-vr"
description: "Disclaimer: This guide involves sideloading apks onto your Meta Quest 3. This is not officially supported by Meta and can go horribly wrong such that you may have to factory reset…"
categories: ["minecraft", "technology", "virtual reality"]
---

{{< figure src="697112500_35263383299975931_8462637521422146424_n-scaled.jpg" alt="" caption="Welcome to Disney in Minecraft in Virtual Reality!" >}}

Disclaimer: This guide involves sideloading apks onto your Meta Quest 3. This is not officially supported by Meta and can go horribly wrong such that you may have to factory reset your device - if you are not comfortable with this stop here!

Requirements:

- A purchased Java edition of Minecraft
- A Meta Quest 2, 3 or 3s
- Access to [QuestCraft](https://questcraft.org/) at the most recent version, at the time of writing 1.21.11
- [SideQuest](https://sidequestvr.com/setup-howto) installed on your PC, and possibly a usb cable if you want to connect your Quest to your PC in order to install apk files

In April our family went to Disneyworld and had a blast. When we came back, my young daughter was gloomy that the trip was over. Not to worry, with Disney in Minecraft I was able to bring our vacation to her!

While she is too young to wear a Meta Quest 3, she enjoys riding on the virtual rides on her PC in [Imagine Fun](https://imagineeringfun.net/), a family friendly, extremely detailed and faithful replica of Disneyland in Minecraft. Lucky me, I get to join her in virtual reality via QuestCraft.

To join the server, I use the current version of QuestCraft which I sideload onto the Quest using [SideQuest](https://sidequestvr.com/) . If you have not sideloaded an Android package (apk file), I recommend following SideQuest's setup [guide](https://sidequestvr.com/setup-howto). QuestCraft shows up under "Unknown Sources" in the Application launcher after it is installed.

{{< figure src="689820475_27336618672608561_5654790398292879368_n-scaled.jpg" alt="" caption="Unknown Sources in the application launcher" >}}

{{< figure src="690641737_26097065186635518_1543316158523619864_n-scaled.jpg" alt="" caption="My unknown sources applications" >}}

I subscribe to the QuestCraft [Patreon](https://www.patreon.com/c/QuestCraftXR/posts) so I benefit from more frequent and recent updates. You do not have to do this to enjoy Imagine Fun, so long as you have a version of QuestCraft that includes 1.21.11 or higher.

## How to join the Imagine Fun server

Once you have opened QuestCraft on your headset, selected the most recent version supported by QuestCraft and clicked "Play", the game will load.

{{< figure src="696143519_35604153055896031_3695750299302692642_n-scaled.jpg" alt="" caption="The default will be the most recent" >}}

Click "Multiplayer" and you will have to add the server.

{{< figure src="695906138_26900397926238905_1567713604401279424_n-scaled.jpg" alt="" caption="Click Multiplayer" >}}

The server address is

```
mc.imaginefun.net
```

{{< figure src="695092767_26970549399298015_3069843483053147864_n-scaled.jpg" alt="" caption="Enter a friendly name at the top like 'Imagine Fun'" >}}

{{< figure src="690130832_26490240360598582_6895145326624510484_n-scaled.jpg" alt="" caption="Enter the server address on the bottom" >}}

{{< figure src="696151377_26977485875180078_902731954199665423_n-scaled.jpg" alt="" caption="Click Join Server to join" >}}

Add the server and click "Join Server" to join.

{{< figure src="695472258_27085237424435804_6013119321215971010_n-scaled.jpg" alt="" caption="Accept the Resource pack in order to enter Imagine Fun" >}}

You will have to click "Proceed" for it to accept the prompt for it to download a resource pack for you. Make sure you have the resource pack setting set to prompt or auto-download.

It will take about a minute to join the server and the scene may freeze. Don't worry, this is perfectly normal!

{{< figure src="694652610_36051576337758926_8148189261227940406_n-scaled.jpg" alt="" caption="Waiting to load ..." >}}

Once you join the server, you may want to tweak a few settings to maximize your experience. I turn my rotation increment to "Smooth" to disable snap turning and avoid a jerky spin when I turn my view. To do this, use the settings button on the left controller to open the Minecraft menu.

{{< figure src="689500590_28895882916678106_5444663362018842547_n-scaled.jpg" alt="" caption="Left controller, flat settings button.  Also Calibrate Height" >}}

Click Options, then use the trigger button on the right controller to select VR Settings then Locomotion Settings.

{{< figure src="689879816_27373093638975281_8451776195739084975_n-scaled.jpg" alt="" caption="VR Settings" >}}

{{< figure src="690182864_35744847701796114_5294012359113183849_n-scaled.jpg" alt="" caption="Locomotion Settings and World Scale" >}}

{{< figure src="695723789_27802021866054594_709701862514286265_n-scaled.jpg" alt="" caption="Set Rotation Increment to Smooth to disable snap turning" >}}

I also calibrate my height to my elevation while sitting down - this is the button on the very first Minecraft menu below the Options and above "Come back soon."

Finally, I adjust the world size which is under the VR Settings. I enjoy the server while seated - of course, you are welcome to experience while standing too!

## Advanced: How to enable Audio through the Headset

I was frustrated with the default audio experience on the headset which is that you have to generate an audio streaming link through the chat with the /audio command. When on a PC this is a natural flow since you can click the link and it will open a tab in your browser that you can use to pair your movements with audio from your in-game location. Pretty cool right? Well not so cool on the Quest since trying to paste this into a browser there will freeze your game.

I came up with a workaround for this that uses my Android phone as a relay for the audio. For what it's worth I do not know if this would work on a non-Android phone or a PC.

For the record while you get used to it and it's a much better quality audio experience, there is the definite possibility that the Imagine Fun folks will add in-server audio any time now and this method will become unnecessary. It will probably take you some time to get it working for you - so only dive in if you're like me, you're relatively tech savvy and really would prefer an elaborate workaround to typing in the address into a browser every time!

I sideloaded [KDE Connect](https://www.apkmirror.com/apk/kde-community/kde-connect/) and [AudioRelay](https://apkpure.com/audiorelay-stream-audio-mic/com.azefsw.audioconnect) onto the Quest using the same approach as I did with QuestCraft. Note that to use this approach you need the actual apk files. You can't install Android apps from the Google Play store directly onto the Quest, you need to find and download the apk files from an apk mirror and sideload them. On the Android phone however, you definitely can and should install these apps via the Google Play store.

KDE Connect allows you to send clipboard contents from the Quest to your Android phone so you don't have to type out the audio link on your phone every time you get one.

AudioRelay allows your Android phone to mirror its sound to the Quest. The idea is you copy the audio link from the Quest to the phone, then transfer the phone's audio back to the Quest. Note that only the default browser, not Chrome, appeared to work with AudioRelay.

But how to set this up exactly once in game?

First you must pair the Quest and the phone in both KDE Connect and Audio Relay. This part is a one time setup.

{{< figure src="693818101_27799930066262004_2508014088209159775_n-scaled.jpg" alt="" caption="KDE Connect - pair with phone" >}}

{{< figure src="690676751_26816728571355017_6827724704060813706_n-scaled.jpg" alt="" caption="AudioRelay in player mode - pair with phone which will act as audio server" >}}

After installing KDE Connect and AudioRelay on both the Quest and the phone, join the Imagine Fun server and move to the side so you can see what you're doing. Everyone spawns in the same location, which gets crowded quickly.

To generate the audio link, the easiest way is to use the "IFone". You can also use a Magic band, which is what I use in the screenshots. The difference is purely cosmetic.

{{< figure src="695963989_27051606937802668_1579252445462847924_n-scaled.jpg" alt="" caption="The Magic Band or IFone interface" >}}

This "IFone" object auto-spawns in your inventory. This is your way to interact with the park. Press the Y key on the left controller to bring up your inventory. Use the controller grip keys to highlight the IFone, then use the left trigger to open the interface. This will be an inventory-like menu. Use the right controller to click the "volume" icon, and this will create the link in your chat.

{{< figure src="695929544_26740782452272604_676619466298148187_n-scaled.jpg" alt="" caption="The Audio icon" >}}

Quickly since it will scroll up, press and hold the "B" key on the right controller to open your radial menu. You should have an "Open Chat" option, so click that with a right trigger button press.

{{< figure src="690678846_35863629533235642_2374774508132331119_n-scaled.jpg" alt="" caption="Open Chat in the radial menu" >}}

Use the right controller to click the "here" in the audio link where it says "Click \*here\* to open the web client". They mean the audio web client.

{{< figure src="694601560_27139662855628865_7045056189267885506_n-scaled.jpg" alt="" caption="Click the word 'here'" >}}

Click "Copy to Clipboard", not yes or cancel.

{{< figure src="695230092_26501210056217851_594351476646938971_n-scaled.jpg" alt="" caption="Copy to Clipboard" >}}

At this point make sure you have exited the chat - click the chat input and then click "Esc" on your floating keyboard to close the chat before moving to the next step.

{{< figure src="694684258_26996048590006405_7488156249039597415_n-scaled.jpg" alt="" caption="Floating Keyboard" >}}

Now that you have the link on your clipboard, use the Meta button to open the Quest interface. This will temporarily freeze your QuestCraft game. Don't worry, once you exit the Meta menu the QuestCraft game will resume.

Click the nine-dot application launcher and choose "Unknown sources", then click "KDE Connect". Click the three dots on the top right corner. Click "Send clipboard".

{{< figure src="690639316_27085411047761554_4830522791279209377_n-scaled.jpg" alt="" caption="Meta key on the right controller brings up the application launcher, KDE Connect -> Send Clipboard" >}}

Without taking off your headset, lifting it up slightly or however you need to do it, paste the link from the Quest that should now have been transferred to the phone into the default browser on your Android phone.

![](screenshot_20260509_221343_samsung-browser.jpg)

It will bring up an audio connection, click the big button to confirm the connection and the phone will start playing the in-game audio. First part achieved!

Now to send the audio back to the Quest ...

On your phone, open AudioRelay and click the Server tab.

![](screenshot_20260509_221409_audiorelay.jpg)

Click the "Apps" section, and share the browser window you opened.

![](screenshot_20260509_221414_one-ui-home.jpg)

Now it should be available for the Quest to pick up.

Back on the Quest, if you need to hit the Meta Quest button to reopen the Meta menu again do so, then open the Unknown Sources applications again and open AudioRelay.

{{< figure src="690677638_26674459515509519_6411233646504294945_n-1-scaled.jpg" alt="" caption="Unknown Sources to AudioRelay" >}}

{{< figure src="696115936_35446940364950386_8264423624372751462_n-scaled.jpg" alt="" caption="Phone will broadcast the audio to the Quest" >}}

In the Player tab, select the phone. You should now hear the audio coming through the Quest speakers! Click the X on the bar below the AudioRelay application to close it, and the audio will continue playing while you are in the world of Imagine Fun.

Stay on top of keeping the phone from locking - extend the inactive time as much as you can and keep it handy to unlock it if needed.

One more nugget of advice - the Disneyland park map spawns in your offhand which is surprisingly difficult to remove due to the Minecraft keybinds not mapping perfectly to the controller buttons. If you do not remove it it will constantly remain in your offhand, which can be distracting on rides.

To fix this without a keybind, aim your right controller at your hotbar displayed along your in-game left arm and hold down the trigger button to focus the individual squares in the hotbar. Play with it until you highlight the offhand square, then you can drag the map away from your offhand. Weird how the simplest things can be the hardest to accomplish ...

Playing with my daughter in Minecraft from VR is fun already, but spicing it up with a trip to Disney makes it all the more magical! Hope this helps you make some memories too!
