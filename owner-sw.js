/* Q24 업주 · 홈 화면 앱 + 사장님 폰 알림 (입장·신규 등록·퇴실 요청)
   · 화면은 저장하지 않음 · 알림 내용은 본사 클라우드에서 받아 보여 줌 */
const API=(new URL(self.location.href).searchParams.get('api')||'https://api.q24.co.kr').replace(/\/+$/,'');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
self.addEventListener('push',e=>{e.waitUntil((async()=>{let list=[];
 try{const sub=await self.registration.pushManager.getSubscription();const r=await fetch(API+'/api/push/inbox',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub&&sub.endpoint}),cache:'no-store'});list=(await r.json()).list||[]}catch{}
 if(!list.length)list=[{id:'q24o',title:'Q24 매장',body:'새 소식이 있습니다. 눌러서 확인하세요.'}];
 for(const m of list.slice(-4))await self.registration.showNotification(m.title||'Q24',{body:m.body||'',tag:'q24o-'+(m.id||Date.now()),icon:'icons/owner-192.png',badge:'icons/owner-192.png',data:{url:'owner.html'}});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('owner.html',self.registration.scope).href;
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cs){if(/\/owner(\.html)?([?#]|$)/.test(c.url)){try{await c.focus();return}catch{}}}await self.clients.openWindow(url)})())});
