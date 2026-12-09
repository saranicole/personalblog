# sarajarjoura.com

Personal blog of Sara Jarjoura: DevOps, Kubernetes, Raspberry Pis, VR, Minecraft servers and life.
Built with [Hugo](https://gohugo.io), deployed to GitHub Pages, fronted by Cloudflare.

## Write a post

```bash
hugo new content posts/my-new-post/index.md
```

Put images for the post in the same folder and reference them by file name:
`![Alt text](screenshot.png)`. They are resized to WebP automatically at build time.

Front matter you will use most:

```yaml
---
title: "My new post"
date: 2026-12-09T10:00:00-05:00
description: "One sentence for search results and link previews."
categories: ["devops"]        # broad topics, shown on the Topics page
tags: ["kubernetes", "terraform"]
draft: true                   # remove when ready to publish
---
```

## Preview locally

```bash
hugo server -D
```

Open http://localhost:1313. `-D` includes drafts.

## Publish

Commit and push to `main`. GitHub Actions builds and deploys (see `.github/workflows/hugo.yaml`).
First-time setup of GitHub Pages and Cloudflare is in [DEPLOYMENT.md](DEPLOYMENT.md).

## Layout

| Path | What |
|------|------|
| `content/posts/<slug>/index.md` | Posts (page bundles, images alongside). URL is `/<slug>/`. |
| `content/about/` | About page |
| `content/categories/<name>/_index.md` | Optional nicer display names for topics |
| `assets/images/avatar.jpg`, `favicon.png` | Portrait and site icon |
| `themes/terminal-notebook/` | The theme: layouts, CSS, JS. No external dependencies. |
| `hugo.toml` | Site settings: title, tagline, menu, social links |
| `tools/wp2hugo.py` | One-off WordPress export converter (kept for reference) |
| `_unpublished/` | Drafts and private posts from WordPress. Git-ignored. Move one into `content/posts/` and remove `draft: true` to publish it. |

## Re-running the WordPress import

```bash
python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/wp2hugo.py path/to/export.WordPress.xml
```

This overwrites `content/posts/` bundles with the same slugs, so commit first.
