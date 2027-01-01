// 껍데기(tr-버전)와 엔진 파일(tr-eng, 내용 해시로 구분)을 따로 둔다. 앱 문구만 바뀌면 엔진은 다시 받지 않는다.
const V='tr-89105c4b4f',K='tr-eng',A=['./','manifest.json','icon192.png','icon512.png'],ENG={"engine/asr.js": ["4dc1938e73fc700d", 58340], "engine/aud.json": ["e5beabe2710e4252", 2177282], "engine/cmvn.json": ["44e455d337799ff5", 23220], "engine/dl.js": ["cd97f78a36e8f6a9", 1681], "engine/mt.js": ["db9350fc37229e29", 2538], "engine/mt.wasm": ["95a2b58dd6773bf1", 5174294], "engine/mtglue.js": ["748b2418418a2ffc", 80474], "engine/ort-wasm-simd-threaded.mjs": ["30ed0b5cd1182ede", 24738], "engine/ort-wasm-simd-threaded.wasm": ["4b884c203b0fa48d", 14848852], "engine/silero.onnx": ["a4a068cd6cf1ea83", 2243022], "engine/tokens.json": ["0e5c79ba743175e7", 251841], "engine/wllama.js": ["2ecbe275d43cfcfb", 117737], "engine/wllama.wasm": ["4479bbad00e1d88b", 10126184]};
const H=r=>{if(!r.status||r.type==='opaque'||r.type==='opaqueredirect'||r.type==='error')return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});};
const key=p=>new URL(p+'?h='+ENG[p][0],registration.scope).href,wait=t=>new Promise(r=>setTimeout(r,t));
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');
async function again(f,n){for(let i=0;;i++){try{return await f();}catch(x){if(i>=n)throw x;await wait(1000*(i+1));}}}
const shell=u=>again(async()=>{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw new Error(u);await(await caches.open(V)).put(new URL(u,registration.scope).href,r);},4);
const eng=p=>again(async()=>{const r=await fetch(p,{cache:'no-cache'}),b=r.ok&&await r.arrayBuffer();if(!b||await hash(b)!==ENG[p][0])throw new Error(p);await(await caches.open(K)).put(key(p),new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}}));},4);
oninstall=e=>e.waitUntil((async()=>{await Promise.all(A.map(shell));
 // 이미 엔진을 쓰던 휴대폰이면 새 판의 엔진 파일까지 갖춘 뒤에만 새 판으로 바꾼다. 처음 여는 휴대폰은 껍데기만 받고 끝낸다.
 const c=await caches.open(K),old=(await caches.keys()).filter(x=>x.startsWith('tr-')&&x!==V&&x!==K),had=new Set((await c.keys()).map(r=>new URL(r.url).pathname));
 for(const o of old)for(const r of await(await caches.open(o)).keys())had.add(new URL(r.url).pathname);
 const any=x=>[...had].some(y=>x.test(y));
 for(const p in ENG){if(await c.match(key(p)))continue;const u=new URL(p,registration.scope);let need=any(/\/mt/.test(p)?/\/mt/:/wllama|aud/.test(p)?/wllama/:/asr/),ok=false;
  for(const o of old){const r=await(await caches.open(o)).match(u.href);if(!r)continue;const b=await r.arrayBuffer();if(await hash(b)===ENG[p][0]){await c.put(key(p),new Response(b,{headers:r.headers}));ok=true;break;}}
  if(!ok&&need)await eng(p);}
 await skipWaiting();})());
onactivate=e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tr-')&&k!==V&&k!==K)await caches.delete(k);const c=await caches.open(K),ok=new Set(Object.keys(ENG).map(key));for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r);await clients.claim();})());
onfetch=e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const b=new URL(registration.scope).pathname,p=u.pathname.startsWith(b)?u.pathname.slice(b.length):'';
 e.respondWith((ENG[p]?caches.open(K).then(c=>c.match(key(p))):caches.open(V).then(c=>c.match(p===''||p==='index.html'?new URL('./',registration.scope).href:u.origin+u.pathname))).then(r=>r||fetch(e.request).catch(async x=>{const s=e.request.mode==='navigate'&&await(await caches.open(V)).match(new URL('./',registration.scope).href);if(s)return s;throw x;})).then(H));};
