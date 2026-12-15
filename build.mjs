// Builds the static site (plain HTML + CSS, no framework) into this folder.
// Usage: node build.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const cfg = JSON.parse(await readFile('site.config.json', 'utf8'));
const legal = JSON.parse(await readFile('data/legal.json', 'utf8'));
const help = JSON.parse(await readFile('data/help.json', 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mail = cfg.supportEmail;

const contactBox = () =>
  mail
    ? `<div class="contact"><h2>Still stuck?</h2><p>Write to us and we will reply as soon as we can.</p><a class="btn" href="mailto:${esc(mail)}">${esc(mail)}</a></div>`
    : `<div class="contact"><h2>Still stuck?</h2><p>Our support email is being set up and will appear here very soon.</p></div>`;

const contactText = mail
  ? `You can write to us at ${mail}. We will reply as soon as we can.`
  : 'Our support email is being set up and will be shown on the Support page very soon.';

const css = `
:root{--bg:#fff;--card:#fff;--line:#E5E7EB;--ink:#1F2937;--muted:#626673;--soft:#F5F6F7;--green:#0AB769;--greenText:#0A9A55;--greenSoft:#E6F8F1;--greenDark:#089455}
@media (prefers-color-scheme:dark){:root{--bg:#131F24;--card:#1C2B33;--line:#2C4048;--ink:#F1F7FA;--muted:#9FB0B8;--soft:#1C2B33;--greenText:#2FD07F;--greenSoft:#17432F}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
a{color:var(--greenText)}
.flag{height:6px;background:linear-gradient(#000 0 33.3%,#DD0000 33.3% 66.6%,#FFCE00 66.6%)}
header.top{background:var(--green);color:#fff}
header.top .in{max-width:760px;margin:0 auto;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:900;font-size:19px}
.brand img{width:38px;height:38px;border-radius:10px;background:#fff}
nav a{color:#fff;text-decoration:none;font-weight:800;font-size:14px;margin-left:14px;opacity:.95}
nav a:hover{text-decoration:underline}
@media (max-width:520px){header.top .in{flex-direction:column;align-items:flex-start;gap:6px}nav a{margin:0 14px 0 0}}
main{max-width:760px;margin:0 auto;padding:28px 20px 56px}
h1{font-size:30px;line-height:1.2;margin:0 0 8px;font-weight:900}
h2{font-size:19px;margin:30px 0 8px;font-weight:900}
.lead{color:var(--muted);font-size:17px;margin:0 0 24px}
.updated{color:var(--muted);font-size:13px;font-weight:700;margin:0 0 20px}
.hero{text-align:center;padding:18px 0 8px}
.hero img{width:120px;height:120px;border-radius:28px;background:#fff;border:2px solid var(--line);border-bottom-width:5px}
.hero h1{font-size:34px;margin-top:16px}
.grid{display:grid;gap:12px;margin-top:22px}
.tile{display:block;text-decoration:none;color:var(--ink);background:var(--card);border:2px solid var(--line);border-bottom-width:5px;border-radius:18px;padding:16px 18px}
.tile b{display:block;font-size:17px;font-weight:900}
.tile span{color:var(--muted);font-size:14px}
.tile:hover{border-color:var(--green)}
details{background:var(--card);border:2px solid var(--line);border-bottom-width:5px;border-radius:18px;padding:0 16px;margin:0 0 10px}
details[open]{background:var(--greenSoft);border-color:var(--greenText)}
summary{cursor:pointer;list-style:none;padding:14px 0;font-weight:800;display:flex;justify-content:space-between;gap:10px}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";color:var(--greenText);font-size:22px;line-height:1;font-weight:900}
details[open] summary::after{content:"\\2013"}
details p{margin:0 0 14px}
.group{color:var(--muted);font-size:12px;font-weight:900;letter-spacing:1px;margin:26px 0 10px}
.contact{margin-top:28px;background:var(--greenSoft);border-radius:18px;padding:20px;text-align:center}
.contact h2{margin:0 0 6px}.contact p{margin:0;color:var(--muted)}
.btn{display:inline-block;margin-top:14px;background:var(--green);color:#fff;text-decoration:none;font-weight:900;border-radius:14px;padding:12px 22px;border-bottom:4px solid var(--greenDark)}
ul{padding-left:22px}li{margin:6px 0}
ol.steps{padding-left:0;list-style:none;counter-reset:s}
ol.steps li{counter-increment:s;background:var(--card);border:2px solid var(--line);border-bottom-width:5px;border-radius:18px;padding:14px 16px 14px 56px;position:relative;margin:0 0 10px}
ol.steps li::before{content:counter(s);position:absolute;left:14px;top:12px;width:30px;height:30px;border-radius:50%;background:var(--green);color:#fff;font-weight:900;display:grid;place-items:center}
.note{background:var(--soft);border-radius:14px;padding:14px 16px;color:var(--muted);font-size:14.5px}
footer{border-top:2px solid var(--line);color:var(--muted);font-size:13.5px;text-align:center;padding:22px 20px}
footer a{color:var(--muted);margin:0 8px;font-weight:700}
`;

const page = ({ path, title, description, body }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#0AB769">
<link rel="icon" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="canonical" href="https://${cfg.domain}${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="https://${cfg.domain}/assets/logo.png">
<style>${css}</style></head><body>
<div class="flag"></div>
<header class="top"><div class="in"><a class="brand" href="/"><img src="/assets/logo.png" alt="ForeverGerman logo" width="38" height="38">ForeverGerman</a>
<nav><a href="/support/">Support</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav></div></header>
<main>${body}</main>
<footer><div><a href="/support/">Support</a><a href="/privacy/">Privacy Policy</a><a href="/terms/">Terms of Use</a><a href="/delete-account/">Delete account</a></div><div style="margin-top:8px">&copy; ${new Date().getFullYear()} ForeverGerman</div></footer>
</body></html>
`;

const renderDoc = (doc) => `<h1>${esc(doc.title)}</h1><p class="updated">Last updated: ${esc(legal.updated)}</p><p class="lead">${esc(doc.intro)}</p>` +
  doc.sections.map((s) => {
    const paras = s.heading === 'Contact us' ? [contactText] : (s.paragraphs ?? []);
    return `<h2>${esc(s.heading)}</h2>` + paras.map((p) => `<p>${esc(p)}</p>`).join('') + (s.bullets ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '');
  }).join('');

const out = async (path, html) => { const dir = path === '/' ? '.' : path.slice(1); await mkdir(dir, { recursive: true }); await writeFile(`${dir}/index.html`, html); };

await out('/', page({ path: '/', title: 'ForeverGerman – Learn German with lessons, audio and tests', description: 'ForeverGerman helps you learn German from A1 to C1 with video lessons, audios, practice tests and study tools. Help, privacy and terms.',
  body: `<div class="hero"><img src="/assets/logo.png" alt="ForeverGerman logo"><h1>ForeverGerman</h1><p class="lead">Learn German from A1 to C1 with video lessons, audios, practice tests and study tools.</p></div>
<div class="grid"><a class="tile" href="/support/"><b>Help and support</b><span>Answers to common questions and how to reach us.</span></a>
<a class="tile" href="/privacy/"><b>Privacy Policy</b><span>What the app uses and why, in simple words.</span></a>
<a class="tile" href="/terms/"><b>Terms of Use</b><span>The simple rules for using ForeverGerman.</span></a>
<a class="tile" href="/delete-account/"><b>Delete your account</b><span>How to remove your account and data.</span></a></div>` }));

await out('/support/', page({ path: '/support/', title: 'Support – ForeverGerman', description: 'Help for ForeverGerman: password, account deletion, levels, saved words and reminders.',
  body: `<h1>Support</h1><p class="lead">Quick answers to the questions we hear most.</p>` +
  help.map((g) => `<div class="group">${esc(g.title.toUpperCase())}</div>` + g.questions.map((q) => `<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join('')).join('') + contactBox() }));

await out('/privacy/', page({ path: '/privacy/', title: 'Privacy Policy – ForeverGerman', description: 'What information the ForeverGerman app uses and why.', body: renderDoc(legal.privacy) }));
await out('/terms/', page({ path: '/terms/', title: 'Terms of Use – ForeverGerman', description: 'The terms for using the ForeverGerman app.', body: renderDoc(legal.terms) }));

await out('/delete-account/', page({ path: '/delete-account/', title: 'Delete your account – ForeverGerman', description: 'How to delete your ForeverGerman account and what happens to your data.',
  body: `<h1>Delete your account</h1><p class="lead">You can delete your ForeverGerman account yourself, at any time, inside the app.</p>
<ol class="steps"><li>Open the ForeverGerman app and sign in.</li><li>Go to the <b>Account</b> tab.</li><li>Scroll to the bottom and tap <b>Delete my account</b>.</li><li>Confirm once. Your account is deleted right away.</li></ol>
<h2>What is deleted</h2><ul><li>Your account: name, email address and avatar.</li><li>Your learning data: streak, study time, attendance, favourites, video progress and practice scores.</li><li>Your settings.</li></ul>
<p>This is permanent and cannot be undone. Lessons you downloaded and app settings stored only on your phone are removed when you uninstall the app.</p>
<h2>Cannot open the app?</h2><p class="note">${mail ? `Write to <a href="mailto:${esc(mail)}">${esc(mail)}</a> from the email address of your account and we will delete it for you.` : 'Our support email is being set up. Once it is live it will be shown here, and you will be able to ask us to delete your account from the email address you signed up with.'}</p>` }));

await writeFile('404.html', page({ path: '/404.html', title: 'Page not found – ForeverGerman', description: 'Page not found.', body: '<div class="hero"><h1>Page not found</h1><p class="lead">Try the <a href="/">home page</a> or <a href="/support/">Support</a>.</p></div>' }));
await writeFile('CNAME', cfg.domain + '\n');
await writeFile('.nojekyll', '');
await writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: https://${cfg.domain}/sitemap.xml\n`);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/support/', '/privacy/', '/terms/', '/delete-account/'].map((p) => `<url><loc>https://${cfg.domain}${p}</loc></url>`).join('')}</urlset>\n`);
console.log('built');
