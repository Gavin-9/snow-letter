'use strict';
// Reader revision 2. Reinstall the empty page when the renderer changes.
// This opt-in offline copy covers only the empty file reader. The original
// greeting page, personal links and imported files never enter this cache.
const page=new URL('./open.html',self.location.href);
const version='snow-letter-reader-1';
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const response=await fetch(page.href,{credentials:'omit',cache:'no-cache',redirect:'error',referrerPolicy:'no-referrer'});
  if(!response.ok||!(response.headers.get('Content-Type')||'').includes('text/html'))throw Error('Reader unavailable');
  const cache=await caches.open(version);
  await cache.put(page.href,response);
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.mode!=='navigate'||req.method!=='GET')return;
 const dest=new URL(req.url);
 if(dest.origin!==page.origin||dest.pathname!==page.pathname)return;
 event.respondWith((async()=>{
  const original=await caches.match(page.href,{cacheName:version});
  if(original)return original;
  return fetch(req);
 })());
});
