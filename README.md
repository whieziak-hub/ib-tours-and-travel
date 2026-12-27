# IB Tours and Travels — Netlify + Decap CMS

A fast static website with a built-in editor at `/admin`. You edit the hero slider, tour cards, gallery, services, reviews, blog articles and contact details in a browser. Each save updates the site in about a minute.

## What is in this folder

| Path | What it is |
|---|---|
| `index.html` | The homepage (HTML, CSS and JavaScript in one file) |
| `content/*.json` | All editable content (hero, packages, gallery, services, reviews, settings) |
| `content/blog/*.json` | One file per blog article |
| `images/` | Logo, founder photo, and `images/uploads/` for photos you upload in the editor |
| `admin/` | The Decap CMS editor (`index.html` and `config.yml`) |
| `build.js` | Runs on Netlify. Builds the blog pages, sitemap and SEO tags. No installs needed |
| `netlify.toml` | Tells Netlify how to build |

## Put the site online (about 15 minutes)

### 1. Put the files on GitHub
1. Create a free account at github.com, then click **New repository**. Name it `ib-tours-site`. Keep it Private or Public, your choice.
2. Unzip this folder. On the new repository page click **uploading an existing file**, drag in everything from inside the folder (including the `admin`, `content` and `images` folders and the hidden `.gitignore`), and click **Commit changes**.
3. Open `admin/config.yml` on GitHub, click the pencil icon, and change this line to your own account and repository name:
   `repo: YOUR-GITHUB-USERNAME/ib-tours-site`
   Commit the change.

### 2. Deploy on Netlify
1. Sign in at netlify.com (you can use your GitHub account).
2. Click **Add new project** then **Import an existing project** then **GitHub**, and choose your `ib-tours-site` repository.
3. The build settings come from `netlify.toml`, so leave them as they are and click **Deploy**.
4. When it finishes you get a link like `https://something.netlify.app`. Open it to see your site.
5. Back in `admin/config.yml`, replace `https://YOUR-SITE.netlify.app` on the `site_url` line with your real address.

### 3. Let the editor log in with GitHub
1. On GitHub go to **Settings, Developer settings, OAuth Apps, New OAuth App**.
   - Homepage URL: your Netlify site address
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. Click **Register application**, then **Generate a new client secret**. Keep the Client ID and the secret open.
3. In Netlify open your site, then **Project configuration, Access & security, OAuth** (menu names move around now and then). Click **Install provider**, choose **GitHub**, and paste the Client ID and secret.
4. Open `https://your-site/admin/` and click **Login with GitHub**.

Anyone who edits needs a GitHub account that has write access to the repository. Add people under the repository's **Settings, Collaborators**.

### 4. Your own web address (optional)
In Netlify go to **Domain management, Add a domain** and follow the steps. Then update `site_url` in `admin/config.yml` and the OAuth app's Homepage URL.

## Using the editor

Open `/admin/`. The left menu has:

- **Hero section**: change the slide photos and words and the button.
- **Tour packages (cards)**: add, edit, reorder or delete packages. Add a card photo, price, itinerary and inclusions.
- **Gallery**: upload photos and captions. The first ones appear on the homepage, all of them on the gallery page.
- **Services (cards)**, **Reviews**, **Site settings** (phone, WhatsApp, email, address, about card, social links, footer).
- **Blog articles**: write articles with headings, lists, links and photos. Use the **Draft** switch to keep one hidden.

Click **Publish** (or **Save**) and wait about a minute for Netlify to rebuild. Every change is saved in GitHub, so you can always go back to an older version.

## Things to replace before you promote the site

- **Social links.** Instagram is real. The Facebook, X and TikTok addresses are placeholders. Fix them in Site settings.
- **Photos.** The hero and gallery use free stock photos from Unsplash as stand-ins. Upload your own tour photos in the editor.
- **Prices.** Only the first Badagry package is from your rate card. The other three show an "Example price" label. Update them, then turn off the "Example price" switch.
- **Reviews.** The three reviews are placeholders marked "Sample review". Replace them with real ones, then turn off "Sample review".
- **Blog.** Two starter articles are included. Edit or delete them.
- **Figures.** "8+ years", "5,000+ travellers" and "4.9 rated" come from the brief. Change them if they are not accurate.

## Preview on your own computer (optional)

You need Node.js installed.

```
node build.js
npx serve dist
```

Open the address it prints. To use the editor locally, also run `npx decap-server` in this folder in a second window, then open `/admin/` on the local address. No GitHub login is needed in that mode.

The homepage loads its content from the `content` folder, so it will not show your content if you simply double-click `index.html`. Use the steps above or the live site.
