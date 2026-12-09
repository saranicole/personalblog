---
title: "Resiliency and Game Day Exercises at Acquia"
date: 2017-05-30T23:29:14
slug: "resiliency-at-acquia"
description: "In March of 2017 I came across the idea of \"Game Day\" in the DevOps Handbook by Gene Kim and others. Game Day is brilliantly advocated by Jesse Robbins in his presentation from…"
categories: ["code", "devops", "geek"]
---

In March of 2017 I came across the idea of "Game Day" in the [DevOps Handbook](https://www.amazon.com/DevOps-Handbook-World-Class-Reliability-Organizations-ebook/dp/B01M9ASFQ3) by [Gene Kim](https://www.amazon.com/Gene-Kim/e/B00AERCJ9E/ref=dp_byline_cont_ebooks_1) and others. Game Day is brilliantly advocated by [Jesse Robbins](https://www.linkedin.com/in/jesserobbins/) in his [presentation](https://www.slideshare.net/jesserobbins/ameday-creating-resiliency-through-destruction) from 2011. It's the idea that deliberately staging periodic system outages forces engineers to think about and design for resiliency in those systems. The extreme programming example is Chaos Monkey, which operates under only the one constraint that the outages should happen during working hours. Other than that, the outages caused by Chaos Monkey can happen anywhere in the system (even production!) and at any time.

Game Day is a step removed from Chaos Monkey, conceived of as a planned activity for engineers to resolve systemic outages. The resiliency exercises held at [Acquia](https://www.acquia.com/) were yet another step away from the extreme towards the approachable. Our exercise included two activities, one geared for non-support engineers and the other for support. The non-support engineers had to bring back up a down site, and the support engineers had to attack and compromise an insecure site. The idea was to challenge engineers to step outside their comfort zone, and attempt to resolve technical challenges beyond the requirements of their every-day work.

**The Team**
The personalities involved in Game Day were a strong influence on the event. There's [Amin Astaneh](https://www.linkedin.com/in/aminastaneh/), an Ops manager with the temperament of the proverbial town crier, faithfully and urgently supporting us in our DevOps transformation. Then there's [Apollo Clark](https://www.linkedin.com/in/apolloclark/), expert in secure systems who contributed the idea of doing a security vulnerability exercise. Finally there's [James Goin](https://www.linkedin.com/in/jamesgoin/), seasoned Ops warrior relentlessly invested in the improvement of systems administration, including resiliency and disaster recovery training.

**Constraints**
It just so happened that the idea for Game Day came two months in advance of Acquia's annual engineering-wide event called Build Week, a truly awesome gathering of the entire team at Acquia HQ in Boston (read more on Dries' [blog](https://www.acquia.com/blog/dries/imagination-augmented-reality-48-hours/01/06/2017/3304861)!). Holding our Game Day at the same time would allow it to reach a broader audience across the company, so we requested a slot on the calendar. We ended up with 8-9pm on the Tuesday during Build Week. We had our opportunity!

Build Week imposed two constraints that had a significant and positive influence on our interpretation of Game Day. The whole event needed to fit in a single hour, and the event had to be accessible to engineers other than just the Ops subject matter experts. A Game Day exercise typically involves only the core engineering team which works directly with critical systems, and it takes however long they need to bring the systems back up. These constraints made the whole thing more approachable, and inspired the introduction of an Easy Mode and a Hard Mode.

**Game Day as Exercise**
The original idea was to have a trouble-shooting session with an Acquia development installation of a [Drupal](https://www.drupal.org/) site (managed Enterprise-grade Drupal being the chief product of Acquia). The site would have some failure that either smaller teams or the whole group would have to resolve. Since we needed to accommodate varying levels and areas of expertise in the product, we settled on two "modes", Easy Mode and Hard Mode, that participants would opt into based on their familiarity with troubleshooting techniques. The difference between the modes would only be in the level of difficulty. Easy Mode would be for those who don't handle troubleshooting support calls as part of their regular day-job, Hard Mode for those who do.

**The Identity Crisis**
At this point, it hit home for me that the exercise was not going to be what I had originally intended - it wasn't going to be a cookie-cutter Game Day. Although this seemed disappointing at the time, looking back it was a blessing in disguise, since it motivated us to create a new idea instead of copying someone else's.

Apollo's suggestion which we ended up following was to stage a Hard Mode Capture the Flag exercise instead of a site outage. Capture the Flag in a security context is an exercise where teams gain access to privileged resources in a system by leveraging security vulnerabilities. We could hide hashes - randomized strings of a fixed length - throughout the site. The winner of the competition would be the team that found all the hashes first.

The exercise would demonstrate that a site that works from a user perspective can still need work to become secure and performant. We would have Easy Mode to include some troubleshooting, which would then flow directly into the Capture the Flag exercise.

**Trying It Out**
We ran through the whole event a few weeks before Build Week. Easy Mode troubleshooting took up the first half hour, transitioning to Hard Mode Capture the Flag for the second half hour. This was pure thought experiment at this stage, and shockingly for me, it worked really really well.

During Easy Mode, non-Ops engineers drove the resolution with Ops experts only acting as consultants. Once the site was back up, we switched over to Capture the Flag. For this run through we only had one shared site for all the Hard Mode participants. One mischievous participant who found the site credentials deliberately locked out everyone else. This incident motivated much of the end-game setup for prevention of cross-site hacking.

**Game Day!**
Our Game Day-inspired exercise followed the flow established in our run through, with the addition of the isolated environments for Capture the Flag.

The Easy Mode troubleshooting took less time than we had allowed for, putting the start of Hard Mode right on time. The teams dove in, probing their environment - a Drupal site - for weaknesses. The narrative revolved around a fictional user submitting a question to the forum about how to enable the PHP module in Drupal, which would allow access to the bash shell on the server. The fictional admin replied that she had enabled the module for him, and reset his login to a "temporary password". These were the credentials the participants were expected to use to hack the site. Since the user had access to the PHP module, they could also use it to gain shell access. Using this shell access to the server, they had easy access to the privileged resources and opportunities to discover the hashes.

When time ran out at 8:55, three of our twelve teams and forty participants had found all five of their hashes. The first team with all five hashes won the grand prize, an invitation for morning coffee with our resident tech celebrity, [Drupal](https://www.drupal.org/) founder and Acquia CTO [Dries Buytaert](http://buytaert.net/). As an aside, when I thanked Dries for agreeing to have coffee with our winners, he graciously replied, "No, thank you - now I get to have coffee!"

**Epilogue**
The decision to pivot from the established Game Day resulted in a new kind of learning in the spirit of Game Day. This learning was more accessible for our engineers and bridged the gap between where we are and where we are headed. While this isn't the end of the story, I think it's a fantastic start. Game Day, Day 2, here we come ...
