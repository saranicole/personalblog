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

## 8. Move email to Gmail (Cloudflare Email Routing + "Send mail as")

Goal: mail to `sara@sarajarjoura.com` lands in your Gmail inbox, and you can reply from Gmail as
`sara@sarajarjoura.com`. Cloudflare Email Routing is free and only forwards incoming mail; Gmail does
the sending. Your old mail is copied out of Bluehost before Bluehost goes away.

Do the steps in this order. Until step 8.3, Bluehost keeps receiving your mail as it does today.

### 8.1 Copy your existing mail into Gmail (while Bluehost still works)

Gmail → ⚙️ **See all settings → Accounts and Import → Import mail and contacts**, and enter:

- Email: `sara@sarajarjoura.com` and your Bluehost mailbox password
- If asked for server details: IMAP server `mail.sarajarjoura.com`, port `993`, SSL on

Tick "Add label to all imported mail" (for example `sarajarjoura.com`) so the old mail is easy to find.
The import runs in the background and can take hours or days; you can carry on meanwhile.

If Gmail no longer offers that import for your account, use Thunderbird instead: add both
accounts over IMAP and drag the folders from the Bluehost account into the Gmail account.

### 8.2 Move DNS to Cloudflare with Bluehost mail still in place

Do step 4 above exactly as written, including the Bluehost mail table. Wait until Cloudflare shows the
domain as **Active**. Email Routing can only be turned on for an active zone.

### 8.3 Turn on Cloudflare Email Routing

1. Cloudflare dashboard → `sarajarjoura.com` → **Email → Email Routing → Get started / Enable**.
2. Cloudflare will want to replace the mail records. Let it **delete the old Bluehost records**:
   the `MX` to `mail.sarajarjoura.com`, the old SPF `TXT`, and `default._domainkey`. It then adds its
   own `MX` records (`route1/2/3.mx.cloudflare.net`), its SPF and its DKIM record.
3. **Routing rules → Create address**: custom address `sara` → action *Send to an email* →
   destination: your Gmail address. Cloudflare emails Gmail a verification link: click it.
4. Optional: turn on the **Catch-all** rule → your Gmail, so `anything@sarajarjoura.com` also arrives.

From now on new mail goes to Gmail. For a day or so, some senders may still deliver to Bluehost
from their DNS cache; the final import in 8.6 picks those up.

### 8.4 Let Gmail send as sara@sarajarjoura.com

1. Your Google account must have **2-Step Verification** on. Then create an **app password** at
   <https://myaccount.google.com/apppasswords> (name it "sarajarjoura send-as"). Copy the 16 characters.
2. Gmail → ⚙️ **See all settings → Accounts and Import → Send mail as → Add another email address**:
   - Name: `Sara Jarjoura`, Email: `sara@sarajarjoura.com`, tick **Treat as an alias**
   - SMTP server `smtp.gmail.com`, port `587`, username: your full Gmail address,
     password: the app password, **TLS**
3. Gmail sends a confirmation code to `sara@sarajarjoura.com`. It arrives in your Gmail through the
   rule from 8.3. Enter the code.
4. Under **When replying to a message**, choose **Reply from the same address the message was sent
   to**, so replies to `sara@sarajarjoura.com` go out from it automatically.

### 8.5 Fix SPF and add DMARC

Your mail now comes in through Cloudflare and goes out through Google. In Cloudflare DNS, edit the SPF
`TXT` record on `@` that Email Routing created so it covers both (there must be only one SPF record):

```
v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all
```

Add a DMARC record so receivers can see a policy (keep it at `p=none`: mail sent through Gmail's
servers is signed for gmail.com, so a stricter policy would send your own mail to spam):

| Type | Name     | Content                                              |
|------|----------|------------------------------------------------------|
| TXT  | `_dmarc` | `v=DMARC1; p=none; rua=mailto:sara@sarajarjoura.com` |

### 8.6 Test, then do a final sweep

1. From a different account (a phone, a work address), send to `sara@sarajarjoura.com`. It should land
   in Gmail.
2. Reply from Gmail. The other account should see it from `sara@sarajarjoura.com`, not your Gmail
   address. Check the spam folder there too.
3. A few days later, run the import from 8.1 once more to catch anything that still reached Bluehost.

## 9. Retire WordPress and Bluehost

Your old mailbox lives on the Bluehost hosting account. Cancel Bluehost hosting **only after** step 8.6
is done and the second import has finished. Once it is cancelled:

- In Cloudflare DNS, delete the leftover Bluehost records (`mail`, `webmail`, `autodiscover`,
  `_autodiscover._tcp`, `ftp`, `cpanel`). Nothing should point at `162.241.224.146` any more.
- If the **domain registration** is also at Bluehost, keep paying for that (or transfer it to
  Cloudflare Registrar) — the hosting plan and the domain are billed separately.

## 10. Redirect sarastreeter.com to sarajarjoura.com

`sarastreeter.com` (registered at GoDaddy, DNS at Bluehost as of 2026-12-09) should send every URL to
the same path on `sarajarjoura.com`. Post slugs did not change, so old links keep working.

1. Cloudflare → **Add a domain** → `sarastreeter.com` → Free plan.
2. DNS: delete the imported A records to `162.241.224.146`; add `AAAA @ 100::` and `AAAA www 100::`,
   both **Proxied**. (`100::` is a placeholder; Cloudflare answers the requests itself.)
3. **Rules → Redirect Rules → Create rule**: when *Hostname* is in `sarastreeter.com`,
   `www.sarastreeter.com`, dynamic redirect to
   `concat("https://sarajarjoura.com", http.request.uri.path)`, **301**, preserve query string.
4. Email: if `@sarastreeter.com` is used, enable Email Routing and forward to Gmail. If not, delete
   the MX and add `TXT @ "v=spf1 -all"` and `TXT _dmarc "v=DMARC1; p=reject;"`.
5. At GoDaddy, switch nameservers to the two Cloudflare assigns.
6. Check: `curl -I https://sarastreeter.com/two-months-in/` returns `301` to
   `https://sarajarjoura.com/two-months-in/`.
