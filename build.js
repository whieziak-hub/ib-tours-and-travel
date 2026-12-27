const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "content", "blog");
const out = path.join(dir, "index.json");
function parseFrontmatter(source) {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) return {};
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return meta;
}
const posts = fs.readdirSync(dir).filter(f => f.endsWith(".md")).map(file => {
  const source = fs.readFileSync(path.join(dir, file), "utf8");
  const meta = parseFrontmatter(source);
  return {
    title: meta.title || file.replace(/\.md$/, "").replace(/-/g, " "),
    date: meta.date || "",
    description: meta.description || "",
    thumbnail: meta.thumbnail || "",
    url: "/blog/" + file.replace(/\.md$/, "") + ".html"
  };
}).sort((a,b) => String(b.date).localeCompare(String(a.date)));
fs.mkdirSync(path.join(__dirname, "blog"), {recursive:true});
for (const post of posts) {
  const file = post.url.split("/").pop();
  const source = fs.readFileSync(path.join(dir, file.replace(/\.html$/, ".md")), "utf8");
  const body = source.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, "");
  const paragraphs = body.split(/\r?\n\s*\r?\n/).filter(Boolean).map(p => {
    const safe = p.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    return "<p>" + safe.replace(/\r?\n/g,"<br>") + "</p>";
  }).join("\n");
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${post.title}</title><meta name="description" content="${post.description}"><style>body{font:17px/1.75 Arial,sans-serif;max-width:820px;margin:40px auto;padding:0 20px;color:#172033}img{max-width:100%;border-radius:12px}a{color:#0B1836}h1{line-height:1.2} .back{display:inline-block;margin-bottom:24px}</style></head><body><a class="back" href="/">← Back to IB Tours and Travels</a><h1>${post.title}</h1><p>${post.date}</p>${post.thumbnail ? `<img src="${post.thumbnail}" alt="">` : ""}${paragraphs}</body></html>`;
  fs.writeFileSync(path.join(__dirname, "blog", file), page);
}
fs.writeFileSync(out, JSON.stringify(posts, null, 2));
console.log(`Prepared ${posts.length} blog article(s).`);
