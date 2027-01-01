'use strict';
// Cloudflare Pages build step; no dependencies. The checkout is disposable.
// Use the release commit for asset URLs, never for document URLs or SEO canonicals.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(process.cwd());
const raw = process.env.CF_PAGES_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
if (!/^[a-f0-9]{7,64}$/i.test(raw)) throw new Error('Missing or invalid release SHA');
const release = raw.slice(0, 12).toLowerCase();
if (!fs.existsSync(path.join(root, 'index.html')) || !fs.existsSync(path.join(root,'assets','site.js'))) {
  throw new Error('Run this build from the website root');
}
const skip = new Set(['node_modules', 'scripts', 'dist', 'build', 'functions', 'vendor']);
const rootIcons = new Set(['/favicon.ico','/favicon.svg','/apple-touch-icon.png']);
let assets = 0, pages = 0;
const escapeQuery = s => s.replace(/&amp;/gi,'&');
function versionUrl(original, htmlFile) {
  if (!original || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(original)) return original;
  const pagePath = '/' + path.relative(root, htmlFile).split(path.sep).join('/');
  let url;
  try { url = new URL(escapeQuery(original), 'https://local.invalid' + pagePath); } catch { return original; }
  if (url.origin !== 'https://local.invalid' || (!url.pathname.startsWith('/assets/') && !rootIcons.has(url.pathname))) return original;
  let file;
  try { file=path.resolve(root,'.'+decodeURIComponent(url.pathname)); } catch { return original; }
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return original;
  const before = original.split(/[?#]/,1)[0];
  const query = url.searchParams;
  query.set('v',release);
  assets++;
  return before+'?'+query.toString().replace(/&/g,'&amp;')+url.hash;
}
function rewriteHtml(text, file) {
  return text.replace(/<(script|link|img|source|video|audio)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,(tag, kind)=>{
    kind=kind.toLowerCase();
    if (kind==='link' && !/\brel\s*=\s*["'](?:stylesheet|icon|shortcut icon|apple-touch-icon|preload|modulepreload)["']/i.test(tag)) return tag;
    return tag.replace(/(\s)(src|href|poster|srcset)(\s*=\s*)(["'])(.*?)\4/gi,(all,space,key,eq,quote,value)=>{
      const attr=key.toLowerCase();
      if (attr==='href' && kind!=='link') return all;
      if (attr==='srcset') {
        if (/data:/i.test(value)) return all;
        value = value.split(',').map(part=>part.replace(/^(\s*)(\S+)/,(m,prefix,url)=>prefix+versionUrl(url,file))).join(',');
      } else value=versionUrl(value,file);
      return space+key+eq+quote+value+quote;
    });
  });
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || skip.has(entry.name)) continue;
    const file=path.join(dir,entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && /\.html$/i.test(entry.name)) {
      const initial=fs.readFileSync(file,'utf8');
      const final=rewriteHtml(initial,file);
      if (initial!==final) {fs.writeFileSync(file,final); pages++;}
    }
  }
}
require('./contact-ctas.cjs').applyContactCtas(root);
walk(root);
// Apply the release to the existing versioned, dynamically chosen logo URLs and favicon.
// Keep the original application code and all other string literals unchanged.
const shared=path.join(root,'assets','site.js');
const old=fs.readFileSync(shared,'utf8');
const updated=old.replace(/20270101-meridian-logo/g, release);
if (updated!==old) fs.writeFileSync(shared,updated);
// Browser cache revalidation; existing custom headers, if added later, are respected.
const headers=path.join(root,'_headers');
if (!fs.existsSync(headers)) fs.writeFileSync(headers, '/*\n  Cache-Control: public, max-age=0, must-revalidate\n  X-Meridian-Release: '+release+'\n');
console.log('Meridian SEO release '+release+': '+pages+' HTML documents, '+assets+' asset references versioned.');
