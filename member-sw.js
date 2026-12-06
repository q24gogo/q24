/* Q24 회원 · 홈 화면 앱 + 알림 받기
   · 화면은 저장하지 않음 (항상 최신 화면)
   · 알림: 본사 클라우드가 "새 알림 있음" 신호를 보내면 → 클라우드에서 내용을 받아 보여 줌 */
const API=(new URL(self.location.href).searchParams.get('api')||'https://api.q24.co.kr').replace(/\/+$/,'');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
self.addEventListener('push',e=>{e.waitUntil((async()=>{
 let list=[];
 try{const d=e.data&&e.data.json();if(d&&d.title)list=[d]}catch{}
 if(!list.length){try{const sub=await self.registration.pushManager.getSubscription();
  const r=await fetch(API+'/api/push/inbox',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub&&sub.endpoint}),cache:'no-store'});
  const j=await r.json();list=j.list||[]}catch{}}
 if(!list.length)list=[{id:'q24',title:'Q24',body:'새 소식이 있습니다. 눌러서 확인하세요.'}];
 for(const m of list.slice(-3))await self.registration.showNotification(m.title||'Q24',{body:m.body||'',tag:'q24-'+(m.id||Date.now()),icon:'icons/member-192.png',badge:'icons/member-192.png',data:{url:m.url||'member.html'}});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data&&e.notification.data.url||'member.html',self.registration.scope).href;
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cs){if(c.url.includes('member.html')){try{await c.focus();return}catch{}}}await self.clients.openWindow(url)})())});
