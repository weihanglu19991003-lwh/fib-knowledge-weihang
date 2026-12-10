import { readdir, readFile, access } from 'node:fs/promises'
import { resolve, dirname, join } from 'node:path'
const root = resolve('docs/.vitepress/dist')
async function walk(dir) { const entries = await readdir(dir,{withFileTypes:true}); return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):join(dir,e.name)))).flat() }
const pages = (await walk(root)).filter(f=>f.endsWith('.html'))
let count=0; const errors=[]
for(const page of pages) {
  const html=await readFile(page,'utf8')
  for(const [,raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if(/^(?:https?:|mailto:|data:|javascript:)/.test(raw)) continue
    const [path,hash] = raw.replace(/&amp;/g,'&').split('#')
    let dest
    if(path.startsWith('/')) {
      if(!path.startsWith('/fib-knowledge-weihang/')) { errors.push(`${page}: base missing: ${raw}`); continue }
      dest=resolve(root,decodeURI(path.slice('/fib-knowledge-weihang/'.length)))
    } else dest=path?resolve(dirname(page),decodeURI(path)):page
    if(path?.endsWith('/')) dest=join(dest,'index.html')
    else if(!/\.[a-z\d]+$/i.test(dest)) dest+='.html'
    try { await access(dest) } catch { errors.push(`${page}: missing ${raw}`); continue }
    if(hash && dest.endsWith('.html')) {
      const text=await readFile(dest,'utf8'); const id=decodeURIComponent(hash)
      if(!text.includes(`id="${id}"`)) errors.push(`${page}: missing anchor ${raw}`)
    }
    count++
  }
}
if(errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`Validated ${count} local links/assets and anchors across ${pages.length} HTML pages with Pages base.`)
const lab=await readFile(join(root,'labs.html'),'utf8')
if(!lab.includes('mjx-container') || !lab.includes('data-lab="damage"')) throw Error('MathJax or SSR lab missing')
console.log('MathJax output and SSR lab content found.')
