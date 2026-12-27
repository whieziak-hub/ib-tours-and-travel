IB TOURS AND TRAVELS — NETLIFY + DECAP CMS PACKAGE

WHAT IS INCLUDED
- index.html: your supplied website, with one CMS loader script added before </body>.
- assets/cms-content.js: reads editable content and inserts it into the existing page styles.
- admin/index.html and admin/config.yml: Decap CMS editor.
- content/homepage.json: editable hero slides, about card, services, package cards, gallery and blog heading.
- content/blog/index.json: blog card index (empty until articles are added).
- netlify.toml: publish and /admin routing settings.

DEPLOY
1. Unzip this package.
2. Create a GitHub repository and upload ALL files/folders in this package to the repository root.
3. In Netlify, choose Add new site > Import an existing project, connect GitHub and select this repository.
4. Set branch to main. The included netlify.toml runs npm run build and publishes the site root.
5. In Netlify Site configuration, enable Identity (if available on your Netlify account), then enable Git Gateway under Identity services.
6. Invite yourself as a CMS user in the Netlify Identity area. Use the invitation email to set your password.
7. Replace YOUR-SITE-NAME in admin/config.yml with your real Netlify subdomain or custom domain.
8. Visit https://YOUR-SITE-NAME.netlify.app/admin/ and sign in.

EDIT CONTENT
- Website Content > Homepage Sections: update hero, about, services, package cards and gallery.
- Blog Articles: create and publish travel articles.
- Upload photos using the image fields; Decap stores them in assets/uploads.

IMPORTANT NOTES
- Keep the existing index.html and CSS. The CMS loader is an additive script; it does not replace your design.
- The CMS version of package cards sends enquiries to WhatsApp. The original package-detail popup is intentionally bypassed for CMS-managed cards so newly added packages do not point to hard-coded package IDs.
- Blog articles are managed as Markdown files. For the blog cards to appear on the homepage, publish a JSON index at content/blog/index.json containing objects with title, description, thumbnail and url fields. The supplied editor creates Markdown posts; Netlify does not automatically generate this JSON index without a build step. A later enhancement can add a build plugin/function to generate it automatically.
- Netlify Identity / Git Gateway availability can vary by Netlify account and may require enabling the Identity feature. If unavailable, configure Decap with a supported GitHub OAuth backend instead of changing your site HTML.
- Test the site on the Netlify preview URL before connecting your domain.
