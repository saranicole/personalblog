---
title: "How to play Pokemon in VR Minecraft"
date: 2026-04-11T20:48:39
slug: "how-to-play-pokemon-in-vr-minecraft"
description: "My young daughter is enjoying Minecraft, but somehow the vanilla game doesn't cut it anymore. I am a gamer and a techie, which motivates me to find ways to spice up my own…"
categories: ["devops", "virtual reality"]
---

My young daughter is enjoying [Minecraft](https://www.minecraft.net/en-us), but somehow the vanilla game doesn't cut it anymore. I am a gamer and a techie, which motivates me to find ways to spice up my own Minecraft experience while joining her in a game.

For her, the answer (on Java Minecraft at least) is to catch and train up [Pokemon](https://www.pokemon.com/us) in the context of Minecraft. This makes the game way more fun for her, and makes it a more interesting challenge for me. Particularly since my client of choice is a [Meta Quest 3](https://www.meta.com/quest/quest-3/?srsltid=AfmBOoohZf3uCEg6aeSxi3sb_yfWWIu50ZDRW0qRpIZb7R0gmQwdl2Rg), and I play Minecraft in VR via [QuestCraft](https://questcraft.org/).

Not only that, but we had been utilizing [Aternos](https://aternos.org/) for free servers, and while they are a solid choice for trying out Minecraft in multiplayer, they decidedly aren't the right fit for a long term server. So I invested some time in finding a free solution that would be reliable and easy to maintain.

I resolved all of my pain points with the following architecture.

Server side:

A [Kubernetes](https://kubernetes.io/) cluster on the [Oracle](https://www.oracle.com/cloud/free/) free tier, with the [itzg minecraft chart](https://github.com/itzg/minecraft-server-charts/tree/master/charts/minecraft) installed and modded with [Fabric](https://fabricmc.net/) and [Cobblemon](https://cobblemon.com/en), all applied using [Terraform](https://developer.hashicorp.com/terraform)

Client side:

PC-side - [Modrinth](https://modrinth.com) client for my daughter (playing Java edition Minecraft on an Ubuntu PC) also modded with Fabric and Cobblemon

Meta Quest (VR) - Sideloaded Questcraft with the patched Fabric installer

And for good measure, I also discovered how to battle wild Pokemon in VR with this mod <https://modrinth.com/mod/quest-rebound> (which needs this mod <https://modrinth.com/mod/owo-lib> as a dependency).

Want to try your hand at this yourself? Check out this three part tutorial series!

[Create a Kubernetes Cluster on Oracle Cloud for free using Terraform](/create-a-kubernetes-cluster-on-oracle-cloud-for-free-using-terraform/)

[Create a Modded Minecraft Server on a hosted Kubernetes Cluster](/create-a-modded-minecraft-server-on-a-hosted-kubernetes-cluster/)

[Connecting to a Cobblemon Minecraft Java Server in VR](/connecting-to-a-cobblemon-minecraft-java-server-in-vr/)
