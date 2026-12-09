---
title: "Startup Life with DevOps at Sensible Weather"
date: 2022-05-10T19:40:22
slug: "startup-life-with-devops-at-sensible-weather"
description: "During my time so far at Sensible Weather, I've built an infrastructure pipeline which moves code from Github to an EKS cluster via Argo CD, a project lovingly named…"
categories: ["devops"]
---

During my time so far at [Sensible Weather](https://www.sensibleweather.com/), I've built an infrastructure pipeline which moves code from Github to an EKS cluster via Argo [CD](https://argo-cd.readthedocs.io/en/stable/), a project lovingly named Margaritaville, since once you're done with it you can go sip margaritas ... :) This project leveraged Terraform in Github Actions to deploy Helm applications onto the cluster. The only gap here was the management of secrets, which I initially deployed using [Velero](https://velero.io/) as a stopgap. Velero is a powerful tool which allows you to back up Kubernetes resources from a cluster and then restore them either to the same or a different cluster. Using it for secrets management didn't make sense in the long term however, so as soon as I was able I migrated us to the External Secrets [project](https://external-secrets.io/), which enables the syncing of Kubernetes secrets to an external secrets provider. In this case we used AWS Parameter Store since we didn't need cross-region or cross-account secrets sync ( and hey, free ).

Once this was all set up we needed centralized metrics, logging, and tracing, so I made use of the excellent Grafana open source LGTM [stack](https://grafana.com/oss/) . I used [Pomerium](https://www.pomerium.com/) to provide SSO for these tools which I covered in a [post](https://www.sensibleweather.com/blog/fun-easy-sso) featured on Sensible Weather's official [blog](https://www.sensibleweather.com/blog).

Next steps - setting up an official on call with integrations into our comms. #StartupLife !
