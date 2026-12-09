# Deploying to GitHub Pages behind Cloudflare

The site is plain static HTML built by Hugo. GitHub Actions builds it on every push to `main` and
publishes it to GitHub Pages; Cloudflare sits in front for DNS, TLS and caching.  

```
git push ──▶ GitHub Actions (hugo build) ──▶ GitHub Pages ◀── Cloudflare (DNS + CDN) ◀── visitors
```

## 1. Create the GitHub repository

```bash
cd ~/PERSONAL/personalblog
git remote add origin git@github.com:saranicole/<repo-name>.git
git push -u origin main
```

Any repo name works. If you name it `saranicole.github.io` it also gets the user-site URL
`https://saranicole.github.io/`; any other name serves at `https://saranicole.github.io/<repo-name>/`
until the custom domain is attached. The workflow passes the right `--baseURL` either way.

The repository can be public or private (private Pages needs a paid GitHub plan). The WordPress
export and the `_unpublished/` drafts are git-ignored so they will not be pushed.

## 2. Turn on GitHub Pages

1. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Re-run the **Build and deploy** workflow from the **Actions** tab (or push any commit).
3. Check the site at the `github.io` URL shown on the Pages settings screen.

## 3. Verify the domain with GitHub (recommended)

This stops anyone else from claiming `sarajarjoura.com` on GitHub Pages if the DNS ever points
there without a repo attached.

**Your profile → Settings → Pages → Add a domain** → `sarajarjoura.com`. GitHub shows a TXT record
(`_github-pages-challenge-saranicole`). Add it in Cloudflare DNS (step 4) and click **Verify**.

## 4. Move DNS to Cloudflare

Today `sarajarjoura.com` uses **Bluehost** nameservers, the site is the WordPress install at
`162.241.224.146`, and **mail is handled by `mail.sarajarjoura.com` (Bluehost)**. Keep that mail
working.

1. Cloudflare dashboard → **Add a domain** → `sarajarjoura.com` → Free plan.
2. Cloudflare scans the existing records. **Before switching nameservers, make the mail records
   match this table exactly** (values from a lookup on 2026-12-09). Every one is **DNS only
   (grey cloud)**: Cloudflare cannot proxy mail.

   | Type  | Name                       | Content                                           | Notes |
   |-------|----------------------------|---------------------------------------------------|-------|
   | MX    | `@`                        | `mail.sarajarjoura.com` (priority 0)              | Where incoming mail goes |
   | A     | `mail`                     | `162.241.224.146`                                 | The Bluehost mail server |
   | TXT   | `@`                        | `v=spf1 mx include:websitewelcome.com ~all`       | SPF. Drop the old `a`: after the move `a` would mean GitHub's servers |
   | TXT   | `default._domainkey`       | `v=DKIM1; k=rsa; p=MIIBIj…` (copy the whole value as imported) | DKIM signing key |
   | A     | `autodiscover`             | `162.241.224.146`                                 | Mail app auto-setup |
   | SRV   | `_autodiscover._tcp`       | `0 0 443 cpanelemaildiscovery.cpanel.net`          | Mail app auto-setup |
   | A     | `webmail`                  | `162.241.224.146`                                 | **Change this.** Today it is a CNAME to `sarajarjoura.com`, which would send it to GitHub |
   | A     | `ftp`, `cpanel` (if used)  | `162.241.224.146`                                 | Same reason as `webmail` |

   Optional but recommended: add DMARC (none exists today) so receivers trust your mail more:
   TXT `_dmarc` → `v=DMARC1; p=none; rua=mailto:sara@sarajarjoura.com`.

   Check Cloudflare is answering correctly **before** you switch, using one of the nameservers it assigned you:

   ```bash
   dig +short MX sarajarjoura.com @<your-cloudflare-ns>.ns.cloudflare.com
   dig +short A mail.sarajarjoura.com @<your-cloudflare-ns>.ns.cloudflare.com
   ```

   They should print `0 mail.sarajarjoura.com.` and `162.241.224.146`.
3. Replace the website records with GitHub Pages:

   | Type  | Name  | Content                  | Proxy               |
   |-------|-------|--------------------------|---------------------|
   | A     | `@`   | `185.199.108.153`        | DNS only (to start) |
   | A     | `@`   | `185.199.109.153`        | DNS only (to start) |
   | A     | `@`   | `185.199.110.153`        | DNS only (to start) |
   | A     | `@`   | `185.199.111.153`        | DNS only (to start) |
   | AAAA  | `@`   | `2606:50c0:8000::153`    | DNS only (to start) |
   | AAAA  | `@`   | `2606:50c0:8001::153`    | DNS only (to start) |
   | AAAA  | `@`   | `2606:50c0:8002::153`    | DNS only (to start) |
   | AAAA  | `@`   | `2606:50c0:8003::153`    | DNS only (to start) |
   | CNAME | `www` | `saranicole.github.io`   | DNS only (to start) |

   (Addresses from GitHub's [apex domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).)
4. At your domain registrar (Bluehost, if the domain was registered there), change the nameservers to the two Cloudflare gives you.
   Propagation can take a few hours.

> Want a no-risk dry run first? Skip step 4 and point a subdomain such as `beta.sarajarjoura.com`
> at GitHub instead (CNAME `beta` → `saranicole.github.io` at Bluehost), set that as the custom
> domain, and switch the apex later. Change `baseURL` in `hugo.toml` while you do.

## 5. Attach the custom domain in GitHub

1. Repo **Settings → Pages → Custom domain** → `sarajarjoura.com` → **Save**.
   (With the Actions workflow no `CNAME` file is needed in the repo.)
2. Wait for the DNS check to pass and the certificate to be issued, then tick **Enforce HTTPS**.

GitHub's certificate is issued while the records are **DNS only** (grey cloud). Do this step before
turning the proxy on.

## 6. Turn on the Cloudflare proxy

Once GitHub shows the certificate as issued and HTTPS works:

1. Switch the `@` and `www` records to **Proxied** (orange cloud).
2. **SSL/TLS → Overview → Full (strict)**.
3. **SSL/TLS → Edge Certificates → Always Use HTTPS: On**.
4. **Security → Settings → Email Address Obfuscation: On** (usually on by default). It only works
   on proxied traffic, and hides the address in the site header from scrapers.
5. Optional niceties: **Speed → Optimization → Brotli**, **Caching → Tiered Cache**, and
   **Web Analytics** (privacy-friendly, no cookie banner needed).

If GitHub's certificate ever fails to renew behind the proxy (rare, but reported), the site will
show a 526 error. Grey-cloud the records for a few minutes, let GitHub renew, and turn the proxy back on.

## 7. Old WordPress URLs

Post URLs are unchanged (`https://sarajarjoura.com/<slug>/`), so links and search results keep working.
`/about-2/` redirects to `/about/`. WordPress-only URLs such as `/?p=123`, `/feed/` and
`/wp-content/uploads/...` will 404. If that matters, add Cloudflare **Rules → Redirect Rules**, for example:

- `/feed/` → `/index.xml` (301)
- `/wp-login.php`, `/xmlrpc.php` → block (Security → WAF custom rule) to cut bot noise

## 8. Retire WordPress

Your mailbox lives on the Bluehost hosting account, not in DNS: **cancelling Bluehost hosting
deletes your email**. After the switch, send a test message to `sara@sarajarjoura.com` from another
account and reply to it, to check both directions. Keep the Bluehost hosting until the new site has been live for a while and email is confirmed to
work through the Cloudflare DNS. If you later cancel Bluehost hosting, move email first.
