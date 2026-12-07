import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root = path.resolve('dist');
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? files(path.join(dir, e.name)) : path.join(dir, e.name)))).flat();
}
const paths = (await files(root)).filter(p => !p.endsWith('sw.js'));
const hash = createHash('sha256');
for (const p of paths.sort()) hash.update(await readFile(p));
const cacheName = `mach-gioi-${hash.digest('hex').slice(0, 12)}`;
const assets = paths.map(p => './' + path.relative(root, p).replaceAll('\\', '/'));
await writeFile(path.join(root, 'sw.js'), `const CACHE=${JSON.stringify(cacheName)};const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mach-gioi-')&&key!==CACHE).map(key=>caches.delete(key))))));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;event.respondWith(caches.open(CACHE).then(async cache=>{const cached=await cache.match(event.request);if(cached)return cached;try{return await fetch(event.request)}catch(error){if(event.request.mode==='navigate'){const page=await cache.match('./index.html');if(page)return page}throw error}}))});
`);
console.log(`Offline cache: ${assets.length} assets, ${cacheName}`);
