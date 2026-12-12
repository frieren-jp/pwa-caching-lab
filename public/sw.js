const CACHE_VERSION = 'v2';
const STATIC = 'static-' + CACHE_VERSION;
const RUNTIME = 'runtime-' + CACHE_VERSION;
const SHELL = ['/','/index.html','/offline.html','/styles.css','/app.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(STATIC);
  await cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (/^(static|runtime)-v\d+$/.test(key) && key!==STATIC && key!==RUNTIME) await caches.delete(key);
  }
  await self.clients.claim();
})()));
async function fetchAndStore(request, cacheName) {
  const response = await fetch(request);
  if(response.ok) {
    const cache = await caches.open(cacheName);
    try { await cache.put(request,response.clone()); } catch(error) {console.warn('Ошибка записи в кэш',error);}
  }
  return response;
}
function unavailable(){
  return Response.json({offline:true,items:[]},{status:503});
}
async function networkFirst(request,navigation){
  const name=navigation?STATIC:RUNTIME;
  try { return await fetchAndStore(request,name); }
  catch {
    const cache=await caches.open(name);
    return await cache.match(request) || (navigation ? await cache.match('/offline.html') : unavailable());
  }
}
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!['https:','http:'].includes(url.protocol)) return;
  if(request.mode==='navigate') event.respondWith(networkFirst(request,true));
  else if(url.pathname==='/api/news') event.respondWith(networkFirst(request,false));
  else if(url.pathname==='/api/tips'){
    const cached=caches.open(RUNTIME).then(cache=>cache.match(request));
    const refresh=fetchAndStore(request,RUNTIME).catch(unavailable);
    event.waitUntil(refresh.then(()=>undefined));
    event.respondWith(cached.then(response=>response || refresh));
  } else {
    event.respondWith(caches.open(STATIC).then(async cache=>await cache.match(request) || fetchAndStore(request,STATIC)));
  }
});

