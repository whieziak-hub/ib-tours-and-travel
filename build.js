// Build script for Netlify. No dependencies.
// 1. Copies the site into /dist
// 2. Turns every article in content/blog/*.json into a real page (/blog/<slug>/)
// 3. Writes content/blog-index.json (used by the homepage), sitemap.xml and robots.txt
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.URL || '').replace(/\/$/, '');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const readJSON = f => JSON.parse(read(f));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function copyDir(src, dest, skip = () => false) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name), d = path.join(dest, name);
    if (skip(s)) continue;
    if (fs.statSync(s).isDirectory()) copyDir(s, d, skip);
    else fs.copyFileSync(s, d);
  }
}

// ---------- clean + copy static files
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyDir(path.join(ROOT, 'images'), path.join(DIST, 'images'), p => path.basename(p) === '.gitkeep');
copyDir(path.join(ROOT, 'admin'), path.join(DIST, 'admin'));
copyDir(path.join(ROOT, 'content'), path.join(DIST, 'content'), p => p.endsWith(path.join('content', 'blog')));
if (fs.existsSync(path.join(ROOT, '404.html'))) fs.copyFileSync(path.join(ROOT, '404.html'), path.join(DIST, '404.html'));

const settings = readJSON('content/settings.json');
const siteName = settings.business_name || 'Our site';

// ---------- homepage: SEO tags from settings (so they work without JavaScript)
let home = read('index.html');
const seoTitle = settings.seo_title || siteName;
const seoDesc = settings.seo_description || '';
home = home.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(seoTitle) + '</title>');
home = home.replace(/<meta name="description"[^>]*>/, '<meta name="description" content="' + esc(seoDesc) + '">');
home = home.replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="' + esc(seoTitle) + '">');
home = home.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="website">\n<meta property="og:description" content="' + esc(seoDesc) + '">');
if (SITE_URL) home = home.replace('content="/images/founder.jpg"', 'content="' + SITE_URL + '/images/founder.jpg"');
fs.writeFileSync(path.join(DIST, 'index.html'), home);

// ---------- markdown (small, safe subset: headings, lists, quotes, links, images, bold, italic)
function safeUrl(u) {
  u = String(u).trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '#';
  return u;
}
function inline(t) {
  t = esc(t);
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (m, a, u) => '<img src="' + safeUrl(u) + '" alt="' + a + '" loading="lazy">');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, (m, a, u) => '<a href="' + safeUrl(u) + '">' + a + '</a>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  return t;
}
function markdown(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { const lv = Math.min(6, m[1].length + 1); out.push('<h' + lv + '>' + inline(m[2]) + '</h' + lv + '>'); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(line)) { const b = []; while (i < lines.length && /^>\s?/.test(lines[i])) { b.push(lines[i].replace(/^>\s?/, '')); i++; } out.push('<blockquote>' + inline(b.join(' ')) + '</blockquote>'); continue; }
    if (/^\s*[-*+]\s+/.test(line)) { const b = []; while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) { b.push('<li>' + inline(lines[i].replace(/^\s*[-*+]\s+/, '')) + '</li>'); i++; } out.push('<ul>' + b.join('') + '</ul>'); continue; }
    if (/^\s*\d+[.)]\s+/.test(line)) { const b = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { b.push('<li>' + inline(lines[i].replace(/^\s*\d+[.)]\s+/, '')) + '</li>'); i++; } out.push('<ol>' + b.join('') + '</ol>'); continue; }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>|\s*[-*+]\s|\s*\d+[.)]\s|-{3,}\s*$)/.test(lines[i])) { p.push(lines[i].trim()); i++; }
    const html = inline(p.join(' '));
    out.push(/^<img [^>]*>$/.test(html) ? '<figure>' + html + '</figure>' : '<p>' + html + '</p>');
  }
  return out.join('\n');
}

// ---------- blog
const blogDir = path.join(ROOT, 'content', 'blog');
const posts = [];
if (fs.existsSync(blogDir)) {
  for (const f of fs.readdirSync(blogDir)) {
    if (!f.endsWith('.json')) continue;
    let d;
    try { d = JSON.parse(fs.readFileSync(path.join(blogDir, f), 'utf8')); } catch (e) { console.warn('Skipping ' + f + ': not valid JSON'); continue; }
    if (d.draft) continue;
    const slug = f.replace(/\.json$/, '');
    posts.push({ slug, title: d.title || slug, date: d.date || '', image: d.image || '', summary: d.summary || '', author: d.author || '', body: d.body || '' });
  }
}
posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));
fs.writeFileSync(path.join(DIST, 'content', 'blog-index.json'),
  JSON.stringify({ posts: posts.map(({ slug, title, date, image, summary }) => ({ slug, title, date, image, summary })) }));

// CSS is shared with the homepage so the blog always matches it
const css = (home.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1] + `
.page{padding:42px 0 72px}
.article{max-width:740px;margin:0 auto}
.article h1{font-size:clamp(1.8rem,4.6vw,2.7rem);line-height:1.12;margin:6px 0 10px}
.article .meta{color:var(--muted);font-size:.9rem}
.article .cover{margin:24px 0;border-radius:14px;overflow:hidden;aspect-ratio:16/9;background:var(--navy-mid)}
.article .cover img{width:100%;height:100%;object-fit:cover}
.prose{font-size:1.06rem;line-height:1.75}
.prose>*+*{margin-top:1.1em}
.prose h2{font-size:1.6rem;margin-top:1.8em}.prose h3{font-size:1.3rem;margin-top:1.5em}.prose h4{font-size:1.1rem}
.prose a{color:var(--orange-deep);text-decoration:underline;text-underline-offset:3px}
.prose img{border-radius:12px;margin-inline:auto}
.prose ul,.prose ol{padding-left:1.3em}.prose li+li{margin-top:.4em}
.prose blockquote{border-left:4px solid var(--orange);padding:4px 0 4px 18px;color:var(--muted);font-style:italic}
.prose hr{border:0;border-top:1px solid var(--line)}
.prose code{background:#EEF1F6;padding:2px 6px;border-radius:5px;font-size:.92em}
.backlink{display:inline-block;margin-bottom:18px;font-weight:700;color:var(--navy)}
.pagehead{margin-bottom:8px}.pagehead h1{font-size:clamp(1.8rem,4vw,2.5rem)}
.blog-grid{margin-top:26px}
@media(min-width:700px){.blog-grid.big{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1000px){.blog-grid.big{grid-template-columns:repeat(3,1fr)}}
`;

const fmtDate = d => { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
const abs = u => (SITE_URL && u && u.startsWith('/')) ? SITE_URL + u : u;

function shell({ title, description, image, canonical, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0B1836">
<link rel="icon" href="/images/logo.png">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="article">
${image ? '<meta property="og:image" content="' + esc(abs(image)) + '">' : ''}
${canonical ? '<link rel="canonical" href="' + esc(canonical) + '">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,900&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="/">
      <img src="/images/logo.png" alt="" width="46" height="62">
      <span class="brand-txt"><b>${esc(siteName)}</b><span>${esc(settings.tagline || '')}</span></span>
    </a>
    <nav class="mainnav" aria-label="Main">
      <a href="/">Home</a><a href="/#packages">Tour Packages</a><a href="/#gallery">Gallery</a><a href="/blog/">Blog</a><a href="/#contact">Contact Us</a>
    </nav>
    <div class="hdr-cta"><a class="btn btn-orange btn-sm" href="/#contact">Enquire Now</a></div>
  </div>
</header>
<main class="page"><div class="wrap">
${body}
</div></main>
<footer class="foot">
  <div class="wrap">
    <div class="fbrand"><img src="/images/logo.png" alt=""><b>${esc(siteName)}</b></div>
    <p style="max-width:52ch;font-size:.9rem">${esc(settings.footer_text || '')}</p>
    <small>&copy; ${new Date().getFullYear()} ${esc(settings.legal_name || siteName)}. All rights reserved. <a href="/" style="text-decoration:underline">Back to home</a></small>
  </div>
</footer>
</body>
</html>`;
}

const card = p => `<article class="bpost">${p.image ? '<div class="bimg"><img src="' + esc(p.image) + '" alt="" loading="lazy"></div>' : ''}<div class="bbody"><time datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time><h3><a class="stretch" href="/blog/${esc(p.slug)}/">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p></div></article>`;

// blog index
fs.mkdirSync(path.join(DIST, 'blog'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'blog', 'index.html'), shell({
  title: 'Blog — ' + siteName,
  description: 'Travel notes, tips and news from ' + siteName + '.',
  canonical: SITE_URL ? SITE_URL + '/blog/' : '',
  body: `<div class="pagehead"><a class="backlink" href="/">&larr; Back to home</a><h1>Blog</h1><p style="color:var(--muted);margin-top:8px">Travel notes, tips and news.</p></div>` +
    (posts.length ? `<div class="blog-grid big">${posts.map(card).join('')}</div>` : '<p style="margin-top:24px;color:var(--muted)">No articles yet. Check back soon.</p>')
}));

// each article
for (const p of posts) {
  const dir = path.join(DIST, 'blog', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  const body = `<article class="article">
  <a class="backlink" href="/blog/">&larr; All articles</a>
  <h1>${esc(p.title)}</h1>
  <p class="meta">${esc(fmtDate(p.date))}${p.author ? ' &middot; ' + esc(p.author) : ''}</p>
  ${p.image ? '<div class="cover"><img src="' + esc(p.image) + '" alt=""></div>' : ''}
  <div class="prose">${markdown(p.body)}</div>
  <div style="margin-top:36px;padding:22px;background:#fff;border:1px solid var(--line);border-radius:14px">
    <b style="font-family:var(--serif);font-size:1.15rem">Planning a trip?</b>
    <p style="color:var(--muted);margin:6px 0 14px">Tell us your dates and group size and we will reply on WhatsApp.</p>
    <a class="btn btn-orange" href="/#contact">Enquire Now</a>
  </div>
</article>`;
  fs.writeFileSync(path.join(dir, 'index.html'), shell({
    title: p.title + ' — ' + siteName,
    description: p.summary || p.title,
    image: p.image,
    canonical: SITE_URL ? SITE_URL + '/blog/' + p.slug + '/' : '',
    body
  }));
}

// ---------- sitemap + robots
if (SITE_URL) {
  const urls = ['/', '/blog/', ...posts.map(p => '/blog/' + p.slug + '/')];
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url><loc>' + SITE_URL + u + '</loc></url>').join('\n') + '\n</urlset>\n');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /admin/\nSitemap: ' + SITE_URL + '/sitemap.xml\n');
}

console.log('Built site: ' + posts.length + ' blog post(s) -> dist/');
