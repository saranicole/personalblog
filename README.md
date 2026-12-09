# sarajarjoura.com

**Making invisible computers appear and disappear since 2014.**

This is the source for [sarajarjoura.com](https://sarajarjoura.com), the personal blog of
Sara Jarjoura, a DevOps engineer and tinkerer near Boston.

## What you'll find there

- **DevOps and cloud:** Kubernetes on Oracle Cloud's free tier with Terraform, PromQL quirks,
  game days and on-call, and a decade of lessons from cloud engineering.
- **Tinkering:** Raspberry Pi 5 projects, controlling a Pi from a Meta Quest 3, modded Minecraft
  servers, and Minecraft in VR (yes, including a trip to Disney).
- **The archives:** posts going back to 2007, from early social media and "newbie vs geek" musings to
  jQuery, Django and Android.
- **The occasional thought** on work, family, belief and life.

Start with the [latest posts](https://sarajarjoura.com/posts/) or browse by
[topic](https://sarajarjoura.com/categories/).

## A few things to try on the site

- The `sara@sarajarjoura.com:~$` prompt in the header is a search box. Type after the `$`, or
  press <kbd>/</kbd> anywhere.
- Once you start typing, **Ask AI** answers questions about the blog and about me, using only
  what's published on the site.
- There may be a dysentery-related surprise or two.

## How it's built

A static site generated with [Hugo](https://gohugo.io), using a small custom theme with no external
dependencies. It's hosted on GitHub Pages behind Cloudflare. The Ask AI box is a small
[Cloudflare Worker](worker/) running on Workers AI.

The posts were migrated from WordPress, so some older ones may have broken links or missing images.

## Say hi

Find me on [GitHub](https://github.com/saranicole) or email `sara@sarajarjoura.com`.
Spotted a typo or a broken link? Issues and pull requests are welcome.

## Reuse

Unless noted otherwise, the writing and photos are © Sara Jarjoura; please ask before reusing them.
