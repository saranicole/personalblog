# Ask AI worker

The small [Cloudflare Worker](https://developers.cloudflare.com/workers/) behind the **Ask AI**
button on [sarajarjoura.com](https://sarajarjoura.com).

When you ask a question, it reads the site's public `index.json` (every post plus the About page),
picks the few posts that best match your words, and asks a
[Workers AI](https://developers.cloudflare.com/workers-ai/) model to answer from that text only. It
links the posts it used. The Worker doesn't save your questions, and each visitor is limited to a
few questions a minute.

AI answers can be wrong. The posts themselves are the source of truth.
