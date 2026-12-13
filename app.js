/* Sonu Sugandh — single-page store: instant page switching, customer accounts, admin panel.
   DATA LAYER: everything is read/written through `Store` below. Today it saves in the browser (localStorage).
   To go live for real customers, replace the Store functions with calls to a backend (e.g. Supabase) — nothing else needs to change. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PHONE='916352142432', PHONE_TXT='+91 6352 142 432', EMAIL='sonusugandh.com@gmail.com';
/* Paste your Razorpay Key ID here when ready (e.g. 'rzp_live_xxxxx'). */
const RAZORPAY_KEY='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Math.round(+n||0).toLocaleString('en-IN');
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const dt=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const okImg=u=>/^data:image\/(png|jpe?g|webp|gif);base64,/.test(u||'');

/* ---------- default catalogue (sample) ---------- */
const TYPE={dhoop:'Dhoop Sticks',incense:'Incense Sticks',agarbatti:'Agarbatti',combo:'Combo Pack'};
const CATS=[
 {k:'dhoop',n:'Dhoop Sticks',d:'Rich, bambooless dhoop',col:'#8e0f30',fl:'#e0405f'},
 {k:'incense',n:'Incense Sticks',d:'Fine, long-burning sticks',col:'#4b2f78',fl:'#a785d8'},
 {k:'agarbatti',n:'Agarbatti',d:'For everyday pooja',col:'#14555c',fl:'#f29a2e'},
 {k:'combo',n:'Combos',d:'More fragrance, more savings',col:'#6a300c',fl:'#f6c453'},
 {k:'bestsellers',n:'Bestsellers',d:'Most-loved fragrances',col:'#5a1218',fl:'#f6d77a'},
 {k:'gift',n:'Gift Boxes',d:'For festivals & loved ones',col:'#3a0a0d',fl:'#f2b5c4'}];
const DEF=[
 {id:1,n:'Gulab Dhoop Sticks',hi:'गुलाब',c:'dhoop',col:'#b3123f',p:99,m:129,best:1,notes:['Fresh rose','Soft & sweet'],sz:'20 sticks',stock:60},
 {id:2,n:'Chandan Dhoop Sticks',hi:'चंदन',c:'dhoop',col:'#b97a2c',p:99,m:129,best:1,notes:['Sandalwood','Calm & woody'],sz:'20 sticks',stock:60},
 {id:3,n:'Mogra Dhoop Sticks',hi:'मोगरा',c:'dhoop',col:'#2f7a52',p:99,m:129,best:1,notes:['Jasmine','Fresh floral'],sz:'20 sticks',stock:45},
 {id:4,n:'Loban Dhoop Sticks',hi:'लोबान',c:'dhoop',col:'#5d3a2a',p:99,m:129,notes:['Benzoin resin','Purifying'],sz:'20 sticks',stock:40},
 {id:5,n:'Guggal Dhoop Sticks',hi:'गुग्गल',c:'dhoop',col:'#7a3b12',p:109,m:139,best:1,notes:['Guggal resin','Traditional havan'],sz:'20 sticks',stock:40},
 {id:6,n:'Kesar Dhoop Sticks',hi:'केसर',c:'dhoop',col:'#d4660a',p:109,m:139,isNew:1,notes:['Saffron','Warm & royal'],sz:'20 sticks',stock:30},
 {id:7,n:'Lavender Incense Sticks',hi:'लैवेंडर',c:'incense',col:'#6b4b9a',p:89,m:119,notes:['Lavender','Relaxing'],sz:'100 g',stock:35},
 {id:8,n:'Nag Champa Incense Sticks',hi:'नाग चंपा',c:'incense',col:'#8a1f4a',p:89,m:119,best:1,notes:['Champa flower','Rich & classic'],sz:'100 g',stock:50},
 {id:9,n:'Oudh Incense Sticks',hi:'ऊद',c:'incense',col:'#3b2a4a',p:119,m:149,isNew:1,notes:['Agarwood','Deep & luxurious'],sz:'100 g',stock:6},
 {id:10,n:'Rajnigandha Agarbatti',hi:'रजनीगंधा',c:'agarbatti',col:'#1f6f78',p:79,m:99,notes:['Tuberose','Evening floral'],sz:'120 g',stock:40},
 {id:11,n:'Kewda Agarbatti',hi:'केवड़ा',c:'agarbatti',col:'#4f7a1f',p:79,m:99,notes:['Kewda','Fresh & green'],sz:'120 g',stock:40},
 {id:12,n:'Pooja Mix Agarbatti',hi:'पूजा मिक्स',c:'agarbatti',col:'#a0262c',p:79,m:99,best:1,notes:['Assorted','Daily pooja'],sz:'120 g',stock:70},
 {id:13,n:'Trio Combo — Gulab, Chandan, Mogra',hi:'त्रिवेणी',c:'combo',col:'#b3123f',cols:['#b3123f','#b97a2c','#2f7a52'],p:269,m:387,best:1,notes:['3 dhoop packs'],sz:'3 × 20 sticks',inc:['Gulab Dhoop Sticks','Chandan Dhoop Sticks','Mogra Dhoop Sticks'],stock:25},
 {id:14,n:'Pancha Sugandh — 5 Pack',hi:'पंच',c:'combo',col:'#7a3b12',cols:['#5d3a2a','#7a3b12','#d4660a'],p:429,m:645,best:1,notes:['5 dhoop packs'],sz:'5 × 20 sticks',inc:['Gulab, Chandan & Mogra dhoop sticks','Loban & Guggal dhoop sticks'],stock:20},
 {id:15,n:'Mandir Gift Box — 6 Pack',hi:'मंदिर',c:'combo',gift:1,col:'#4a0f14',cols:['#6b4b9a','#4a0f14','#8a1f4a'],p:549,m:834,notes:['Festive gift box'],sz:'6 assorted packs',inc:['3 dhoop stick packs','2 incense stick packs','1 agarbatti pack in a gift box'],stock:15},
 {id:16,n:'Agarbatti Family Pack — 4',hi:'फ़ैमिली',c:'combo',col:'#1f6f78',cols:['#1f6f78','#a0262c','#4f7a1f'],p:289,m:396,isNew:1,notes:['4 agarbatti packs'],sz:'4 × 120 g',inc:['Rajnigandha & Kewda agarbatti','2 × Pooja Mix agarbatti'],stock:20}];
DEF.forEach(p=>{p.d=p.c==='combo'?`A handpicked Sonu Sugandh combo for your pooja room — ${p.inc.join(', ').toLowerCase()}. A thoughtful value pack for daily use or festive gifting.`:`Sonu Sugandh ${p.n} bring the ${p.notes[0].toLowerCase()} fragrance into your home — ${p.notes[1].toLowerCase()} notes that make aarti, meditation and evening prayers feel complete.`;p.imgs=[]});
const FLAV=[['Gulab','#b3123f'],['Chandan','#b97a2c'],['Mogra','#2f7a52'],['Loban','#5d3a2a'],['Guggal','#7a3b12'],['Kesar','#d4660a'],['Lavender','#6b4b9a'],['Nag Champa','#8a1f4a'],['Oudh','#3b2a4a'],['Rajnigandha','#1f6f78'],['Kewda','#4f7a1f']];
const STATUS=['Placed','Confirmed','Packed','Shipped','Out for delivery','Delivered'];

/* ---------- STORE (swap for a real backend when going live) ---------- */
const DBKEY='ss-db-v2';let D;
try{D=JSON.parse(localStorage.getItem(DBKEY)||'null')}catch(e){D=null}
if(!D||!Array.isArray(D.products))D={products:JSON.parse(JSON.stringify(DEF)),orders:[],users:[],coupons:{BLACKFRIDAY:{pct:25,min:499},SUNDAY15:{pct:15,min:299},MONTHEND20:{pct:20,min:399}},admin:null};
const persist=()=>{try{localStorage.setItem(DBKEY,JSON.stringify(D));return true}catch(e){toast('Storage is full — use smaller images');return false}};
const Store={
 products:()=>D.products, product:id=>D.products.find(p=>p.id===+id), bySlug:s=>D.products.find(p=>slug(p.n)===s),
 saveProduct(p){const i=D.products.findIndex(x=>x.id===p.id);if(i<0)D.products.push(p);else D.products[i]=p;return persist()},
 deleteProduct(id){D.products=D.products.filter(p=>p.id!==+id);persist()},
 nextId:()=>Math.max(0,...D.products.map(p=>p.id))+1,
 orders:()=>D.orders, order:id=>D.orders.find(o=>o.id===id),
 addOrder(o){D.orders.unshift(o);o.items.forEach(it=>{const p=Store.product(it.id);if(p)p.stock=Math.max(0,(+p.stock||0)-it.q)});persist()},
 updateOrder(id,patch){const o=Store.order(id);if(!o)return;Object.assign(o,patch);persist()},
 users:()=>D.users, user:id=>D.users.find(u=>u.id===id),
 findUser:l=>{l=String(l).trim().toLowerCase();return D.users.find(u=>u.m.replace(/\D/g,'').slice(-10)===l.replace(/\D/g,'').slice(-10)&&l.replace(/\D/g,'').length>=10||u.e&&u.e.toLowerCase()===l)},
 addUser(u){D.users.push(u);persist()}, saveUser(){persist()},
 coupons:()=>D.coupons, setCoupons(c){D.coupons=c;persist()},
 adminHash:()=>D.admin, setAdmin(h){D.admin=h;persist()}};
async function hashPw(pw){const t='sonusugandh|'+pw;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return 'f'+h.toString(16)}}

/* ---------- browser session ---------- */
let S={cart:{},wish:[],coupon:'',uid:null,mine:[]};
try{const s=JSON.parse(localStorage.getItem('ss-store')||'null');if(s)S=Object.assign(S,s)}catch(e){}
const save=()=>{try{localStorage.setItem('ss-store',JSON.stringify(S))}catch(e){}};
let isAdmin=false;try{isAdmin=sessionStorage.getItem('ss-admin')===D.admin&&!!D.admin}catch(e){}
const me=()=>S.uid?Store.user(S.uid):null;
const P=()=>Store.products(), byId=id=>Store.product(id), off=p=>p.m>p.p?Math.round((1-p.p/p.m)*100):0;
const purl=p=>'#product-'+slug(p.n);
const flavOf=p=>(p.notes||[]).join(' ')+' '+p.n+' '+(p.inc||[]).join(' ');

/* ---------- product art ---------- */
function shade(h,a){if(!/^#[0-9a-f]{6}$/i.test(h||''))h='#4a0f14';let n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a/100):v+(255-v)*a/100)));return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
let uid=0;
function box(x,y,s,col,hi,typ,stk){const u='b'+(uid++),w=110,h=150,n=stk==='dhoop'?6:8;let st='';col=shade(col,0);
 for(let i=0;i<n;i++){const sx=12+i*(86/(n-1)),top=-48-((i*37)%5)*7;
  st+=stk==='dhoop'?`<rect x="${sx-3.5}" y="${top}" width="7" height="${-top+14}" rx="3.5" fill="${i%2?'#5b3420':'#6d4128'}"/>`:`<line x1="${sx}" y1="${top}" x2="${sx}" y2="${top+40}" stroke="#3a2418" stroke-width="3.6" stroke-linecap="round"/><line x1="${sx}" y1="${top+40}" x2="${sx}" y2="14" stroke="#d8b06a" stroke-width="1.6"/>`}
 const tx=12+2*(86/(n-1)),tt=-48-((2*37)%5)*7;hi=String(hi||'');
 return `<g transform="translate(${x},${y}) scale(${s})"><defs><linearGradient id="${u}" x1="0" x2="1"><stop offset="0" stop-color="${shade(col,-30)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,-40)}"/></linearGradient><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#e0aa32"/><stop offset="1" stop-color="#9c6a12"/></linearGradient></defs>
 ${st}<circle class="ember" cx="${tx}" cy="${tt+1}" r="4" fill="#ff8a3d"/><path class="smoke" d="M${tx} ${tt-4} c-10 -14 12 -24 0 -40 c-10 -14 14 -22 2 -40" stroke-width="3"/><path class="smoke s2" d="M${tx} ${tt-4} c10 -12 -10 -24 2 -38 c12 -14 -8 -24 4 -42" stroke-width="2.4"/>
 <polygon points="0,0 20,-10 ${w+20},-10 ${w},0" fill="${shade(col,25)}"/><polygon points="${w},0 ${w+20},-10 ${w+20},${h-10} ${w},${h}" fill="${shade(col,-55)}"/>
 <rect width="${w}" height="${h}" fill="url(#${u})"/><rect x="6" y="6" width="${w-12}" height="${h-12}" fill="none" stroke="url(#${u}g)" stroke-width="1.6" rx="4"/>
 <path d="M${w/2} 22 c-6 8 -6 14 0 20 c6 -6 6 -12 0 -20z M${w/2-14} 34 c4 6 9 8 14 8 c-3 -6 -8 -9 -14 -8z M${w/2+14} 34 c-4 6 -9 8 -14 8 c3 -6 8 -9 14 -8z" fill="url(#${u}g)"/>
 <text x="${w/2}" y="66" text-anchor="middle" font-family="Yatra One,Mukta,sans-serif" font-size="19" fill="url(#${u}g)">सोनू सुगंध</text>
 ${hi?`<rect x="14" y="78" width="${w-28}" height="30" rx="15" fill="#00000030"/><text x="${w/2}" y="99" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="800" font-size="${hi.length>7?13:16}" fill="#fff">${esc(hi)}</text>`:''}
 <text x="${w/2}" y="124" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="700" font-size="8.5" letter-spacing="1.4" fill="#f6d77a">${esc(typ).toUpperCase()}</text><rect x="0" y="${h-14}" width="${w}" height="14" fill="url(#${u}g)"/></g>`}
function art(p,bg){const id='r'+(uid++);
 const b=bg===false?'':`<defs><radialGradient id="${id}" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fff6de"/><stop offset=".7" stop-color="${shade(p.col,82)}"/><stop offset="1" stop-color="${shade(p.col,68)}"/></radialGradient></defs><rect width="300" height="300" fill="url(#${id})"/>`;
 let body;
 if(p.c==='combo'){const c=p.cols||[p.col,p.col,p.col],t=/agarbatti/i.test(p.n)?'agar':'dhoop',ty=t==='agar'?'agarbatti':'dhoop';body=box(30,150,.82,c[0],'',ty,t)+box(170,150,.82,c[2],'',ty,t)+box(96,112,1,c[1],p.hi,TYPE.combo,t)}
 else body=box(90,108,1,p.col,p.hi,TYPE[p.c]||'',p.c==='dhoop'?'dhoop':'agar');
 return `<svg viewBox="0 0 300 300" role="img" aria-label="${esc(p.n)}">${b}<ellipse cx="150" cy="268" rx="${p.c==='combo'?125:80}" ry="10" fill="#000" opacity=".16"/>${body}</svg>`}
const pimg=(p,i=0,bg)=>{const im=(p.imgs||[]).filter(okImg);return im[i]?`<img class="pimg" src="${im[i]}" alt="${esc(p.n)}" loading="lazy">`:art(p,bg)};
function flower(cx,cy,r,col,n=6,rot=0){const u='f'+(uid++);let s=`<defs><radialGradient id="${u}" cx=".5" cy=".9" r="1"><stop offset="0" stop-color="${shade(col,-25)}"/><stop offset=".6" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,45)}"/></radialGradient></defs><g class="flw" transform="translate(${cx},${cy}) rotate(${rot})">`;
 const pet=`d="M0 0 C ${-r*.55} ${-r*.35} ${-r*.45} ${-r} 0 ${-r} C ${r*.45} ${-r} ${r*.55} ${-r*.35} 0 0z"`;
 for(let i=0;i<n;i++)s+=`<path transform="rotate(${i*360/n})" ${pet} fill="url(#${u})" stroke="${shade(col,-35)}" stroke-width=".6"/>`;
 for(let i=0;i<n;i++)s+=`<path transform="rotate(${i*360/n+180/n}) scale(.6)" ${pet} fill="${shade(col,20)}" opacity=".9"/>`;
 return s+`<circle r="${r*.18}" fill="#f6c453"/><circle r="${r*.09}" fill="#b0700f"/></g>`}

/* fragrance illustrations */
function fragArt(f){const g='fa'+(uid++);const bg=(a,b)=>`<defs><radialGradient id="${g}" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="120" height="120" fill="url(#${g})"/>`;
 const pet=(cx,cy,r,col,n,rot,str)=>{let o='';for(let i=0;i<n;i++)o+=`<ellipse cx="${cx}" cy="${cy-r/2}" rx="${r*.32}" ry="${r/2}" transform="rotate(${rot+i*360/n} ${cx} ${cy})" fill="${col}" stroke="${str||'none'}" stroke-width=".8"/>`;return o};
 const lf=(x,y,r,s=1,c='#3f7a3a')=>`<path transform="translate(${x},${y}) rotate(${r}) scale(${s})" d="M0 0C8-10 24-10 32 0C24 10 8 10 0 0z" fill="${c}"/><path transform="translate(${x},${y}) rotate(${r}) scale(${s})" d="M2 0H30" stroke="#2c5a28" stroke-width=".8"/>`;
 switch(f){
 case 'Gulab':{let r='';[[34,'#7d0a24'],[27,'#a5122f'],[20,'#c81d3e'],[13,'#e0405f'],[7,'#f06c85']].forEach(([rr,c],k)=>{r+=pet(60,62,rr,c,5+k%2,k*23,'#5a0618')});return `<svg viewBox="0 0 120 120">${bg('#ffe4ea','#f6b9c6')}${lf(14,88,-20,1.1)}${lf(80,96,-40,1)}${r}<circle cx="60" cy="62" r="4" fill="#7d0a24"/></svg>`}
 case 'Chandan':{let o='';[[22,74,'#c08a4a'],[44,58,'#b07a3c'],[66,74,'#c9955a']].forEach(([x,y,c])=>{o+=`<rect x="${x}" y="${y}" width="44" height="18" rx="9" fill="${c}"/><ellipse cx="${x+44}" cy="${y+9}" rx="7" ry="9" fill="#e6c08a"/><ellipse cx="${x+44}" cy="${y+9}" rx="4" ry="5.5" fill="none" stroke="#b58447"/><circle cx="${x+44}" cy="${y+9}" r="1.5" fill="#a06d33"/>`});return `<svg viewBox="0 0 120 120">${bg('#fff3df','#f0d2a2')}<ellipse cx="60" cy="100" rx="40" ry="8" fill="#e3b77a"/>${o}</svg>`}
 case 'Mogra':{let o='';[[42,52,17],[76,46,15],[58,78,18],[86,80,12]].forEach(([x,y,r])=>{o+=pet(x,y,r,'#fffdf6',6,10,'#d8d2bc')+`<circle cx="${x}" cy="${y}" r="${r*.18}" fill="#f2d36b"/>`});return `<svg viewBox="0 0 120 120">${bg('#eef8ee','#bfe0c4')}${lf(10,70,-25,1.2)+lf(70,100,-50,1.1)+lf(90,30,40,.9)}${o}</svg>`}
 case 'Loban':{const ch=[[38,70,'#f3e7c4'],[62,62,'#ead9a8'],[80,78,'#f7eed4'],[52,84,'#e2cc93'],[70,92,'#f0e1b6']];return `<svg viewBox="0 0 120 120">${bg('#fbf6ea','#e5d8b8')}<ellipse cx="60" cy="96" rx="44" ry="10" fill="#7a4a2a"/><ellipse cx="60" cy="92" rx="40" ry="8" fill="#9a6338"/>${ch.map(([x,y,c])=>`<path d="M${x-12} ${y} L${x-6} ${y-12} L${x+8} ${y-14} L${x+14} ${y-2} L${x+6} ${y+8} L${x-8} ${y+7}z" fill="${c}" stroke="#c9b27a" stroke-width=".8"/><path d="M${x-6} ${y-12} L${x} ${y-2} L${x+14} ${y-2}" fill="none" stroke="#fff" stroke-opacity=".6"/>`).join('')}<path d="M60 40c-6-8 6-14 0-24" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/></svg>`}
 case 'Guggal':{const ch=[[40,72],[64,64],[82,80],[54,88],[72,92]];return `<svg viewBox="0 0 120 120">${bg('#f5e9dc','#d7b896')}<ellipse cx="60" cy="96" rx="44" ry="10" fill="#d9c3a3"/>${ch.map(([x,y],i)=>`<path d="M${x-12} ${y+2} C${x-14} ${y-10} ${x-2} ${y-16} ${x+8} ${y-10} C${x+16} ${y-4} ${x+12} ${y+8} ${x} ${y+9} C${x-6} ${y+9} ${x-10} ${y+6} ${x-12} ${y+2}z" fill="${['#5a2f12','#6e3a16','#4a250e','#7a4520','#603214'][i]}"/><ellipse cx="${x-2}" cy="${y-6}" rx="4" ry="2" fill="#fff" opacity=".35"/>`).join('')}</svg>`}
 case 'Kesar':{let o='';for(let i=0;i<14;i++){const a=-70+i*10,x=60+Math.cos(a*Math.PI/180)*6,y=72;o+=`<path d="M${x} ${y} q${(i%3-1)*6} -18 ${(i-7)*3} -${26+(i%4)*4}" stroke="${i%2?'#d8321a':'#e8571c'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}return `<svg viewBox="0 0 120 120">${bg('#fff1df','#f6c98e')}${o}<path d="M24 72h72c0 18-16 30-36 30S24 90 24 72z" fill="#c9a24a"/><ellipse cx="60" cy="72" rx="36" ry="7" fill="#e6c46a"/><ellipse cx="60" cy="72" rx="30" ry="5" fill="#b5122a"/></svg>`}
 case 'Lavender':{let o='';[[40,-12],[60,0],[80,12]].forEach(([x,r])=>{o+=`<g transform="rotate(${r} ${x} 104)"><path d="M${x} 104V30" stroke="#5f8a4a" stroke-width="2.4"/>${Array.from({length:9},(_,i)=>`<ellipse cx="${x+(i%2?4:-4)}" cy="${34+i*7}" rx="4.2" ry="6" fill="${i%3?'#8e6cc8':'#6d4bb0'}"/>`).join('')}</g>`});return `<svg viewBox="0 0 120 120">${bg('#f2ecfb','#cdbbe9')}${o}<path d="M44 100c10 4 22 4 32 0" stroke="#d9a62e" stroke-width="4" fill="none"/></svg>`}
 case 'Nag Champa':{let o='';[[46,56,24],[80,70,18]].forEach(([x,y,r])=>{for(let i=0;i<5;i++)o+=`<path transform="rotate(${i*72} ${x} ${y})" d="M${x} ${y}C${x-r*.6} ${y-r*.3} ${x-r*.5} ${y-r} ${x+r*.1} ${y-r}C${x+r*.5} ${y-r*.8} ${x+r*.3} ${y-r*.3} ${x} ${y}z" fill="#fff6e0" stroke="#e7c98a" stroke-width=".8"/>`;o+=`<circle cx="${x}" cy="${y}" r="${r*.28}" fill="#f4b31c"/>`});return `<svg viewBox="0 0 120 120">${bg('#fdeef2','#e7b6c6')}${lf(10,96,-30,1.2)+lf(76,104,-15,1)}${o}</svg>`}
 case 'Oudh':{const ch=[[30,76,30,-18],[54,64,34,10],[70,84,30,-6],[44,92,26,20]];return `<svg viewBox="0 0 120 120">${bg('#efe6f1','#b9a3be')}<ellipse cx="60" cy="100" rx="44" ry="8" fill="#2a1a20" opacity=".3"/>${ch.map(([x,y,w,r],i)=>`<g transform="rotate(${r} ${x+w/2} ${y})"><path d="M${x} ${y-6}h${w}l4 6-4 6h-${w}l-4-6z" fill="${['#3b2418','#4a2d1c','#2e1a12','#563422'][i]}"/><path d="M${x+3} ${y-2}h${w-8}M${x+5} ${y+3}h${w-12}" stroke="#7a5236" stroke-width="1"/></g>`).join('')}<path d="M60 44c-6-8 6-14 0-24" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/></svg>`}
 case 'Rajnigandha':{let o='';[[60,34],[50,52],[70,50],[46,72],[72,72],[60,88]].forEach(([x,y])=>{o+=pet(x,y,11,'#ffffff',6,0,'#d9d9cf')+`<circle cx="${x}" cy="${y}" r="2" fill="#e8d98a"/>`});return `<svg viewBox="0 0 120 120">${bg('#e8f5f4','#a9d6d3')}<path d="M60 116V30" stroke="#5f8a4a" stroke-width="3"/>${lf(60,104,-150,1.2)+lf(60,100,-30,1.2)}${o}</svg>`}
 case 'Kewda':{return `<svg viewBox="0 0 120 120">${bg('#eef6e4','#bcd69c')}${[-40,-22,-6,8,24,40].map((r,i)=>`<path transform="rotate(${r} 60 108)" d="M60 108C54 80 56 40 60 14C64 40 66 80 60 108z" fill="${i%2?'#4f7a1f':'#3d6618'}"/>`).join('')}<path d="M52 70c4-14 12-20 16-34c4 14-2 28-8 36z" fill="#f4ecc8" stroke="#d9c98a"/></svg>`}
 }return `<svg viewBox="0 0 120 120">${bg('#fff6de','#f0d9a8')}${pet(60,60,30,'#d9a62e',6,0)}</svg>`}
const leaf=(x,y,s,rot)=>`<path transform="translate(${x},${y}) rotate(${rot}) scale(${s})" d="M0 0 C 10 -14 30 -14 40 0 C 30 14 10 14 0 0z" fill="#3f7a3a" opacity=".85"/>`;
function catArt(c){const L=DEF,pk={dhoop:L[0],incense:L[6],agarbatti:L[9],combo:L[13],bestsellers:L[7],gift:L[14]}[c.k];const g='c'+(uid++);
 const fl=c.k==='bestsellers'?flower(70,70,34,'#f6d77a',8,10)+flower(240,250,26,'#f6d77a',8,0):flower(60,78,34,c.fl,6,12)+flower(245,60,22,c.fl,6,-8)+flower(250,262,30,c.fl,6,20)+flower(40,250,20,shade(c.fl,30),5,0);
 return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="${g}" cx=".5" cy=".38" r=".8"><stop offset="0" stop-color="${shade(c.col,30)}"/><stop offset=".65" stop-color="${c.col}"/><stop offset="1" stop-color="${shade(c.col,-55)}"/></radialGradient></defs>
 <rect width="300" height="400" fill="url(#${g})"/><circle cx="150" cy="150" r="118" fill="none" stroke="#f6d77a" stroke-opacity=".35" stroke-dasharray="2 6"/><circle cx="150" cy="150" r="96" fill="#f6d77a" opacity=".08"/>
 ${leaf(30,110,1.1,-30)+leaf(220,90,.9,200)+leaf(215,270,1,-20)}${fl}
 <g transform="translate(0,-28)">${pk.c==='combo'?box(40,170,.7,pk.cols[0],'','dhoop','dhoop')+box(160,170,.7,pk.cols[2],'','dhoop','dhoop')+box(96,140,.9,pk.cols[1],pk.hi,'Combo','dhoop'):box(96,140,.9,pk.col,pk.hi,TYPE[pk.c],pk.c==='dhoop'?'dhoop':'agar')}</g></svg>`}

/* ---------- cart maths ---------- */
function totals(){const items=Object.entries(S.cart).map(([id,q])=>({p:byId(id),q})).filter(x=>x.p&&x.q>0);
 const sub=items.reduce((a,x)=>a+x.p.p*x.q,0),mrp=items.reduce((a,x)=>a+x.p.m*x.q,0),c=Store.coupons()[S.coupon];let disc=0,err='';
 if(c){if(sub>=c.min)disc=sub*c.pct/100;else err=`${S.coupon} needs a minimum order of ${inr(c.min)}`}
 const ship=sub===0||sub-disc>=499?0:49;return {items,sub,mrp,disc,ship,err,grand:sub-disc+ship,count:items.reduce((a,x)=>a+x.q,0)}}

/* ---------- shell ---------- */
const ICON={search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7h14l-1.5 12h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg>'};
const NAV=[['#home','Home','home'],['#shop','Shop','shop'],['#combos','Combos','combos'],['#about','About Us','about'],['#contact','Contact','contact']];
function shell(){
 document.body.innerHTML=`<div class="ann" id="ann" aria-live="polite"><div class="on">🪔&nbsp;<b>Month End Sale</b>&nbsp;· 20% off · code&nbsp;<b>MONTHEND20</b></div><div>Free delivery above&nbsp;<b>₹499</b>&nbsp;across India</div><div>Sunday special · 15% off · code&nbsp;<b>SUNDAY15</b></div><div>Order on WhatsApp:&nbsp;<b>${PHONE_TXT}</b></div></div>
 <header><div class="wrap"><div class="hd"><button class="ic burger" id="burger" aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
 <a href="#home" class="logo" aria-label="Sonu Sugandh home"><img src="logo-header.png" alt="Sonu Sugandh"></a>
 <nav class="main" aria-label="Main">${NAV.map(([h,n,k])=>k==='shop'?`<div class="dd"><a href="#shop" data-nav="shop">Shop ▾</a><div class="dd-menu">${CATS.map(c=>`<a href="#shop-${c.k}">${c.n}</a>`).join('')}<a href="#shop">All products</a></div></div>`:`<a href="${h}" data-nav="${k}">${n}</a>`).join('')}</nav>
 <div class="icons"><button class="ic" id="sBtn" aria-label="Search">${ICON.search}</button><a class="ic dsk" href="#wishlist" aria-label="Wishlist">${ICON.heart}<span class="n" id="wN">0</span></a><button class="ic" id="cBtn" aria-label="Cart">${ICON.bag}<span class="n" id="cN">0</span></button><a class="ic dsk acct-ic" href="#account" aria-label="My account" title="My account">${ICON.user}</a></div></div>
 <form class="searchbar" id="sBar"><input id="sIn" type="search" placeholder="Search gulab, chandan, loban…" aria-label="Search products"></form></div></header>
 <main id="app"></main>
 <footer><div class="ft-top"><div class="wrap news"><div><h3>Join the Sugandh family</h3><p>Get new fragrance launches and festival offers first.</p></div><div><form id="newsF"><input type="email" required placeholder="Your email address" aria-label="Email address"><button class="btn gold" type="submit">Subscribe</button></form><div class="ok" id="newsOk" aria-live="polite"></div></div></div></div>
 <div class="wrap ft"><div class="brand"><img src="logo-wordmark.png" alt="Sonu Sugandh — Premium Dhoop Sticks"><p>Premium dhoop sticks, incense sticks and agarbatti — crafted for devotion, made in Chhattisgarh.</p>
 <div class="symbols"><span class="symb" title="Sonu Sugandh"><img src="logo-badge.png" alt="Sonu Sugandh emblem"></span><span class="symb" title="Om"><span>ॐ</span></span><span class="symb" title="Swastik"><span>卐</span></span></div></div>
 <div><h4>Quick links</h4><ul><li><a href="#home">Home</a></li><li><a href="#shop">Shop all</a></li><li><a href="#shop-bestsellers">Bestsellers</a></li><li><a href="#combos">Combo offers</a></li><li><a href="#account">My account</a></li><li><a href="#track">Track order</a></li></ul></div>
 <div><h4>About</h4><ul><li><a href="#about">About us</a></li><li><a href="#contact">Contact us</a></li><li><a href="#wholesale">Wholesale enquiry</a></li><li><a href="#faq">FAQ</a></li><li><a href="#admin">Admin login</a></li></ul></div>
 <div><h4>Policies</h4><ul><li><a href="#privacy-policy">Privacy policy</a></li><li><a href="#terms-and-conditions">Terms & conditions</a></li><li><a href="#shipping-policy">Shipping policy</a></li><li><a href="#refund-policy">Refund & return policy</a></li></ul></div>
 <div><h4>Contact</h4><ul class="addr"><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Sonu Sugandh<br>Mowa, Raipur,<br>Chhattisgarh 492001</span></li>
 <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><a href="tel:+${PHONE}">${PHONE_TXT}</a></li>
 <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><a href="mailto:${EMAIL}" style="overflow-wrap:anywhere">${EMAIL}</a></li></ul>
 <div class="soc"><a href="https://instagram.com" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a><a href="https://facebook.com" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/></svg></a><a href="https://wa.me/${PHONE}" aria-label="WhatsApp">${ICON.wa}</a></div></div></div>
 <div class="wrap copy"><span>© ${new Date().getFullYear()} Sonu Sugandh®. All rights reserved.</span><span class="pay"><span>UPI</span><span>Visa</span><span>Mastercard</span><span>RuPay</span><span>COD</span></span></div>
 <div class="credit">Designed by <a href="https://knitik.com/" target="_blank" rel="noopener">KNITIK</a></div></footer>
 <a class="wa" href="https://wa.me/${PHONE}?text=${encodeURIComponent('Namaste Sonu Sugandh, I want to order')}" aria-label="Chat on WhatsApp">${ICON.wa}</a>
 <nav class="bnav" aria-label="App navigation"><button type="button" id="bMenu" data-b="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu</button><a href="#shop" data-b="shop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16l-1 11H5z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/></svg>Shop</a><a href="#home" data-b="home" class="bhome"><span class="bh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>Home</a><a href="#offers" data-b="offers"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12 12 20l-8-8V4h8z"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/></svg>Offers</a><a href="#account" data-b="account"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>Account</a></nav>
 <div class="scrim" id="scrim"></div>
 <nav class="mnav" id="mnav" aria-label="Mobile"><img src="logo-header.png" alt="Sonu Sugandh"><a href="#account" class="btn gold" style="margin:0 0 10px;border:0;justify-content:center">My account / Log in</a>${NAV.map(([h,n])=>`<a href="${h}">${n}</a>`).join('')}${CATS.map(c=>`<a href="#shop-${c.k}" style="padding-left:22px;font-weight:500">${c.n}</a>`).join('')}<a href="#offers">Offers</a><a href="#account">My account</a><a href="#wishlist">Wishlist</a><a href="#track">Track order</a><a href="#faq">FAQ</a><a href="#privacy-policy">Privacy policy</a><a href="#terms-and-conditions">Terms & conditions</a><a href="#shipping-policy">Shipping policy</a><a href="#refund-policy">Refund & return policy</a></nav>
 <aside class="drawer" id="cart" aria-label="Cart"><div class="dh"><h3 id="dTitle">Your cart</h3><button class="x" id="cX" aria-label="Close">×</button></div><div class="db" id="cBody"></div><div class="df" id="cFoot"></div></aside>
 <div class="toast" id="toast" role="status"></div>`;
 let ai=0;const an=$$('#ann div');setInterval(()=>{an[ai].className='out';ai=(ai+1)%an.length;an[ai].className='on';setTimeout(()=>an.forEach((d,j)=>{if(j!==ai)d.className=''}),650)},4000);
 $('#burger').onclick=$('#bMenu').onclick=()=>{$('#mnav').classList.add('on');$('#scrim').classList.add('on')};
 $('#scrim').onclick=closeAll;$('#cX').onclick=closeAll;$('#cBtn').onclick=openCart;$('#mnav').onclick=e=>{if(e.target.tagName==='A')closeAll()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
 $('#sBtn').onclick=()=>{$('#sBar').classList.toggle('on');if($('#sBar').classList.contains('on'))$('#sIn').focus()};
 $('#sBar').onsubmit=e=>{e.preventDefault();const q=slug($('#sIn').value);if(q)location.hash='shop-q-'+q};
 $('#newsF').onsubmit=e=>{e.preventDefault();$('#newsOk').textContent='Thank you! You are now on the Sugandh family list.';e.target.reset()};
 counts()}
function closeAll(){['#cart','#mnav','#scrim','.side'].forEach(s=>{const el=$(s);if(el)el.classList.remove('on')})}
function counts(){$('#cN').textContent=totals().count;$('#wN').textContent=S.wish.length}
const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2400)};
function add(id,q=1,silent){const p=byId(id);if(!p)return false;const have=S.cart[id]||0,stock=+p.stock||0;
 if(stock<=0){toast('Sorry, this item is out of stock');return false}
 if(have+q>stock){q=stock-have;if(q<=0){toast(`Only ${stock} in stock`);return false}toast(`Only ${stock} in stock — added ${q}`)}
 else if(!silent)toast('Added to cart — '+p.n);
 S.cart[id]=have+q;save();refreshCart();return true}
function openCart(){renderCart();$('#cart').classList.add('on');$('#scrim').classList.add('on')}
function refreshCart(){counts();if($('#cart').classList.contains('on'))renderCart();if(cur==='checkout'&&$('#sum'))renderSummary()}
function renderCart(){const t=totals();$('#dTitle').textContent='Your cart ('+t.count+')';
 if(!t.items.length){$('#cBody').innerHTML='<div class="empty" style="padding:50px 10px"><p style="font-size:42px;margin:0">🪔</p><p>Your cart is empty.</p></div>';$('#cFoot').innerHTML='<a class="btn dark" style="width:100%" href="#shop">Continue shopping</a>';return}
 const left=499-(t.sub-t.disc);
 $('#cBody').innerHTML=`<div class="meter">${left>0?`Add <b>${inr(left)}</b> more for <b>free delivery</b>`:'🎉 You have unlocked <b>free delivery</b>'}<div class="bar"><i style="width:${Math.min(100,(t.sub-t.disc)/499*100)}%"></i></div></div>`+lines(t);
 $('#cFoot').innerHTML=couponBox(t)+totBox(t)+`<a class="btn gold" href="#checkout" style="width:100%">Proceed to checkout · ${inr(t.grand)}</a>`}
const lines=t=>t.items.map(({p,q})=>`<div class="li"><a class="th" href="${purl(p)}">${pimg(p)}</a><div><h4><a href="${purl(p)}" style="text-decoration:none">${esc(p.n)}</a></h4><small>${inr(p.p)} · ${esc(p.sz)}</small><br><span class="qty"><button data-q="${p.id}" data-d="-1" aria-label="Decrease">−</button><span>${q}</span><button data-q="${p.id}" data-d="1" aria-label="Increase">+</button></span></div><div style="text-align:right"><b>${inr(p.p*q)}</b><br><button class="rm" data-rm="${p.id}">Remove</button></div></div>`).join('');
const couponBox=t=>{const C=Store.coupons();return `<div class="cp"><input id="cpIn" placeholder="Coupon code" aria-label="Coupon code" value="${esc(S.coupon)}"><button id="cpB" type="button">${S.coupon?'Update':'Apply'}</button></div><div class="msg ${t.err?'e':'s'}">${t.err?esc(t.err):S.coupon&&C[S.coupon]?`${esc(S.coupon)} applied — ${C[S.coupon].pct}% off`:''}</div>`};
const totBox=t=>`<div class="tot"><div><span>MRP total</span><span><s>${inr(t.mrp)}</s></span></div><div><span>Subtotal</span><span>${inr(t.sub)}</span></div>${t.disc?`<div style="color:#1f8a4c"><span>Coupon discount</span><span>−${inr(t.disc)}</span></div>`:''}<div><span>Delivery</span><span>${t.ship?inr(t.ship):'FREE'}</span></div><div class="g"><span>Total</span><span>${inr(t.grand)}</span></div></div>`;

/* ---------- cards ---------- */
function card(p){const w=S.wish.includes(p.id),out=(+p.stock||0)<=0;
 return `<article class="card"><a class="im" href="${purl(p)}" aria-label="${esc(p.n)}">${out?'<span class="soldout">Sold out</span>':''}${p.best?'<span class="badge">Bestseller</span>':p.isNew?'<span class="badge">New</span>':''}${off(p)?`<span class="badge o">-${off(p)}%</span>`:''}${pimg(p)}</a>
 <button class="wish ${w?'on':''}" data-w="${p.id}" aria-label="Add to wishlist" aria-pressed="${w}"><svg viewBox="0 0 24 24" fill="${w?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
 <div class="bd"><span class="ty">${esc(TYPE[p.c]||'')} · ${esc(p.sz)}</span><h3><a href="${purl(p)}" style="text-decoration:none">${esc(p.n)}</a></h3><p class="nt">${(p.notes||[]).map(esc).join(' · ')}</p>
 <div class="price"><b>${inr(p.p)}</b>${off(p)?`<s>${inr(p.m)}</s><em>${off(p)}% off</em>`:''}</div><button class="add" data-add="${p.id}" ${out?'disabled':''}>${out?'Out of stock':'Add to cart'}</button></div></article>`}
const comboCard=p=>`<article class="cb"><a class="im" href="${purl(p)}">${pimg(p,0,false)}</a><div class="bd">${p.m>p.p?`<span class="save">Save ${inr(p.m-p.p)}</span>`:''}<h3><a href="${purl(p)}" style="text-decoration:none">${esc(p.n)}</a></h3><ul>${(p.inc||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul><div class="price"><b>${inr(p.p)}</b>${off(p)?`<s>${inr(p.m)}</s><em>${off(p)}% off</em>`:''}</div><button class="add" data-add="${p.id}" ${(+p.stock||0)<=0?'disabled':''}>${(+p.stock||0)<=0?'Out of stock':'Add combo to cart'}</button></div></article>`;
const catCard=c=>`<a class="catc" href="#shop-${c.k}"><span class="art">${catArt(c)}</span><span class="lbl"><b>${c.n}</b><span>${c.d} →</span></span></a>`;
const LOT='<svg class="lotus" viewBox="0 0 100 100"><path d="M50 10c-12 16-12 28 0 40 12-12 12-24 0-40zM12 40c6 18 20 24 38 20-6-16-20-22-38-20zM88 40c-6 18-20 24-38 20 6-16 20-22 38-20z" fill="#f6d77a"/></svg>';
const phero=(t,sub,crumb)=>`<section class="phero">${LOT}<div class="wrap"><div class="crumb"><a href="#home">Home</a><span>/</span><span>${crumb||t}</span></div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div></section>`;

/* ---------- global clicks ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-w],[data-copy],[data-q],[data-rm],#cpB');if(!t)return;
 if(t.dataset.add){e.preventDefault();if(add(+t.dataset.add)&&t.classList.contains('add')){const o=t.textContent;t.classList.add('done');t.textContent='✓ Added';setTimeout(()=>{t.classList.remove('done');t.textContent=o},1400)}}
 else if(t.dataset.w){e.preventDefault();const id=+t.dataset.w;S.wish=S.wish.includes(id)?S.wish.filter(x=>x!==id):[...S.wish,id];save();counts();
  $$(`[data-w="${id}"]`).forEach(b=>{const on=S.wish.includes(id);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);const sv=b.querySelector('svg');if(sv)sv.setAttribute('fill',on?'currentColor':'none')});
  toast(S.wish.includes(id)?'Saved to wishlist':'Removed from wishlist');if(cur==='wishlist')render()}
 else if(t.dataset.copy){S.coupon=t.dataset.copy;save();try{navigator.clipboard.writeText(S.coupon).catch(()=>{})}catch(_){}t.textContent='Copied ✓';toast(S.coupon+' copied — applied in your cart');setTimeout(()=>t.textContent='Copy code',1600)}
 else if(t.dataset.q){const id=t.dataset.q,d=+t.dataset.d;if(d>0)add(+id,1,1);else{S.cart[id]=(S.cart[id]||0)-1;if(S.cart[id]<=0)delete S.cart[id];save();refreshCart()}}
 else if(t.dataset.rm){delete S.cart[t.dataset.rm];save();refreshCart()}
 else if(t.id==='cpB'){const v=$('#cpIn').value.trim().toUpperCase(),C=Store.coupons();S.coupon=C[v]?v:'';save();refreshCart();if(v&&!C[v])$$('.msg').forEach(m=>{m.className='msg e';m.textContent='Invalid coupon code'})}});

/* =================== VIEWS =================== */
let timers=[];const every=(f,ms)=>timers.push(setInterval(f,ms));
const V={};

function offerData(){const C=Store.coupons(),now=new Date(),me_=new Date(now.getFullYear(),now.getMonth()+1,0,23,59,59),sun=new Date(now);sun.setDate(now.getDate()+((7-now.getDay())%7));sun.setHours(23,59,59,0);
 return [{cls:'bf',tag:'Black Friday Week',t:'Black Friday Sale',code:'BLACKFRIDAY',end:new Date('2026-12-07T23:59:59+05:30'),x:'dhoop, incense and combos.'},{cls:'su',tag:'Every Sunday',t:'Sunday Special',code:'SUNDAY15',end:sun,x:'Sunday pooja made sweeter.'},{cls:'me',tag:'Ends this month',t:'Month End Offer',code:'MONTHEND20',end:me_,x:'stock up for the month ahead.'}].filter(o=>C[o.code])}
function offerCards(O){const C=Store.coupons();return `<div class="ofs">${O.map((o,i)=>`<div class="of ${o.cls}"><svg class="deco" viewBox="0 0 100 100"><path d="M50 10c-12 16-12 28 0 40 12-12 12-24 0-40zM12 40c6 18 20 24 38 20-6-16-20-22-38-20zM88 40c-6 18-20 24-38 20 6-16 20-22 38-20z" fill="#f6d77a"/></svg><span class="tag">${o.tag}</span><h3>${o.t}</h3><div class="big">${C[o.code].pct}% <small>OFF</small></div><p>Flat ${C[o.code].pct}% off on orders above ${inr(C[o.code].min)} — ${o.x}</p><div class="code"><b>${o.code}</b><button data-copy="${o.code}">Copy code</button></div><div class="cd" id="cd${i}"></div></div>`).join('')}</div>`}
function offerTick(O){const tick=()=>O.forEach((o,i)=>{const d=o.end-new Date(),el=$('#cd'+i);if(!el)return;if(d<=0){el.innerHTML='<span style="color:#f6d77a;font-weight:700">Offer ended</span>';return}
   el.innerHTML=[Math.floor(d/864e5),Math.floor(d/36e5)%24,Math.floor(d/6e4)%60,Math.floor(d/1e3)%60].map((v,j)=>`<div><b>${String(v).padStart(2,'0')}</b><span>${['Days','Hrs','Min','Sec'][j]}</span></div>`).join('')});tick();every(tick,1000)}
V.home=()=>{
 const SL=[{p:1,kick:'Pure fragrance, new experience',h:'Gulab <em>Dhoop Sticks</em>',d:'The fresh fragrance of rose petals for your morning aarti — rich, smooth and long-lasting.',bg:['#7a0f2a','#2c0709'],pet:'#e8476e'},
  {p:2,kick:'Peace for the mind',h:'Chandan <em>Dhoop Sticks</em>',d:'Warm sandalwood that calms the mind — for pooja, meditation and peaceful evenings.',bg:['#6a3d10','#2a0f06'],pet:'#f3c27a'},
  {p:3,kick:'Freshness in every home',h:'Mogra <em>Dhoop Sticks</em>',d:'Jasmine-fresh dhoop that fills every corner of the home with a gentle floral glow.',bg:['#134a33','#0b1f16'],pet:'#ffffff'},
  {p:8,kick:'The fragrance of the temple',h:'Nag Champa <em>Incense</em>',d:'A classic, rich temple fragrance — light one stick and feel the mandir at home.',bg:['#5c1235','#1f0610'],pet:'#f6d77a'},
  {p:14,kick:'Five fragrances, one pack',h:'Pancha Sugandh <em>Combo</em>',d:'Five of our finest dhoop fragrances in one value pack — perfect for gifting.',bg:['#5a2a0c','#24090a'],pet:'#f6a04a',combo:1}].filter(s=>byId(s.p));
 const ring=`<svg class="ring" viewBox="0 0 200 200"><g fill="none" stroke="#f6d77a" stroke-width=".6"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="84" stroke-dasharray="2 4"/></g><g fill="#f6d77a">${Array.from({length:24},(_,i)=>`<path transform="rotate(${i*15} 100 100)" d="M100 6c-3 4-3 7 0 10 3-3 3-6 0-10z"/>`).join('')}</g></svg>`;
 const prods=P().filter(p=>p.c!=='combo');
 const slides=SL.map((s,i)=>{const p=byId(s.p);const side=s.combo?'':`<div class="pk l">${pimg(prods[(i+3)%prods.length]||p,0,false)}</div><div class="pk r">${pimg(prods[(i+4)%prods.length]||p,0,false)}</div>`;
  const petals=Array.from({length:12},(_,j)=>`<span class="petal" style="left:${(j*83)%100}%;background:${s.pet};animation-duration:${6+(j%5)}s;animation-delay:${(j*.7)%6}s"></span>`).join('');
  return `<div class="slide" data-i="${i}" aria-roledescription="slide" aria-label="${i+1} of ${SL.length}"><div class="bgx" style="background:radial-gradient(ellipse at 70% 45%,${s.bg[0]},${s.bg[1]} 70%)"></div>${petals}
  <div class="inner"><div class="txt"><div class="kick">${s.kick}</div><h1>${s.h}</h1><p>${s.d}</p><div class="pr"><b>${inr(p.p)}</b>${off(p)?`<s>${inr(p.m)}</s><span>${off(p)}% OFF</span>`:''}</div>
  <div class="cta"><button class="btn gold" data-add="${p.id}">Add to cart</button><a class="btn line" href="${purl(p)}">View details</a></div></div>
  <div class="stage"><div class="halo"></div>${ring}${side}<div class="pk">${pimg(p,0,false)}</div></div></div></div>`}).join('');
 const O=offerData();

 const html=`<section class="hero" id="hero" aria-label="Featured products"><div class="slides" id="slides">${slides}</div><div class="hnav"><button class="arr" id="prev" aria-label="Previous slide">‹</button><div class="dots" id="dots">${SL.map((_,i)=>`<button aria-label="Slide ${i+1}" data-dot="${i}"></button>`).join('')}</div><button class="arr" id="next" aria-label="Next slide">›</button></div></section>
 <div class="trust"><div class="wrap"><div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 4c4 5 4 9 0 13-4-4-4-8 0-13zM4 16c5 0 9 2 12 6M28 16c-5 0-9 2-12 6M6 26h20"/></svg><span><b>Pooja-ready fragrance</b>Made for daily aarti</span></div><div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9h17v13H3zM20 13h5l4 4v5h-9"/><circle cx="8" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/></svg><span><b>Free delivery</b>On orders above ₹499</span></div><div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="8" width="22" height="16" rx="3"/><path d="M5 13h22M9 19h5"/></svg><span><b>COD & UPI</b>Pay the way you like</span></div><div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 4l10 4v7c0 6-4.5 10.5-10 13-5.5-2.5-10-7-10-13V8z"/><path d="m11 16 3.5 3.5L21 13"/></svg><span><b>Packed with care</b>Easy return on damage</span></div></div></div>
 <section class="band"><div class="wrap"><div class="sec-h"><div><h2>Shop by category</h2><p>Dhoop sticks, incense, agarbatti and value combos — pick your ritual.</p></div><a class="link" href="#shop" style="text-decoration:none">View all products →</a></div>
 <div class="cats">${CATS.map(catCard).join('')}</div></div></section>
 <section class="band frag-band" style="padding-top:0"><div class="wrap"><div class="sec-h"><div><h2>Shop by fragrance</h2><p>Pick the fragrance you love.</p></div><div class="carr"><button class="arr2" data-fs="-1" aria-label="Previous fragrances">‹</button><button class="arr2" data-fs="1" aria-label="Next fragrances">›</button></div></div>
 <div class="fcar" id="fcar">${FLAV.map(([f])=>`<a class="fitem" href="#shop-f-${slug(f)}"><span class="fimg">${fragArt(f)}</span><b>${f}</b></a>`).join('')}</div></div></section>
 <section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><div><h2>Bestsellers</h2><p>The fragrances our customers light again and again.</p></div><a class="link" href="#shop-bestsellers" style="text-decoration:none">View all →</a></div><div class="grid">${P().filter(p=>p.best&&p.c!=='combo').slice(0,4).map(card).join('')}</div></div></section>
 ${O.length?`<section class="band offers" id="offers"><div class="wrap"><div class="sec-h"><div><h2>Offers running now</h2><p>Copy a code — it is applied to your cart automatically.</p></div><a class="link" href="#offers" style="text-decoration:none;color:var(--gold2)">All offers →</a></div>${offerCards(O)}</div></section>`:''}
 <section class="band"><div class="wrap"><div class="sec-h"><div><h2>All products</h2><p>Every Sonu Sugandh fragrance — dhoop, incense and agarbatti.</p></div><a class="btn dark" href="#shop">Shop all products</a></div><div class="grid">${prods.slice(0,8).map(card).join('')}</div></div></section>
 <section class="band combo-band"><div class="wrap"><div class="sec-h"><div><h2>Combo offers</h2><p>More fragrances, bigger savings — perfect for gifting and festivals.</p></div><a class="link" href="#combos" style="text-decoration:none">All combos →</a></div><div class="combos">${P().filter(p=>p.c==='combo').map(comboCard).join('')}</div></div></section>
 <section class="band"><div class="wrap story"><div class="seal"><img src="logo-badge.png" alt="Sonu Sugandh emblem"></div><div><h2>Fragrance that fills the mandir, and the whole home</h2><p>Sonu Sugandh is a Raipur, Chhattisgarh brand making premium dhoop sticks, incense sticks and agarbatti for your daily pooja, meditation and festive moments. Every pack is filled with care so the fragrance stays rich, smooth and long-lasting.</p><div class="pill-row"><span>Gulab</span><span>Chandan</span><span>Mogra</span><span>Loban</span><span>Guggal</span><span>Kesar</span><span>Nag Champa</span></div><a class="btn dark" href="#about">Read our story</a></div></div></section>`;
 const after=()=>{const sc=$('#slides');if(!sc||!SL.length)return;let c=-1,paused=false;
  const setOn=i=>{if(i===c)return;c=i;$$('.slide').forEach((s,j)=>s.classList.toggle('on',j===i));$$('#dots button').forEach((d,j)=>{d.classList.remove('on');if(j===i){void d.offsetWidth;d.classList.add('on')}})};
  const show=i=>{i=(i+SL.length)%SL.length;sc.scrollTo({left:i*sc.clientWidth,behavior:'smooth'});setOn(i)};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.6)setOn(+e.target.dataset.i)}),{root:sc,threshold:[.6]});
  $$('.slide').forEach(s=>io.observe(s));setOn(0);every(()=>{if(!paused&&$('#slides'))show(c+1)},6000);
  $$('[data-fs]').forEach(b=>b.onclick=()=>{const f=$('#fcar');f.scrollBy({left:+b.dataset.fs*f.clientWidth*.8,behavior:'smooth'})});
  $('#prev').onclick=()=>show(c-1);$('#next').onclick=()=>show(c+1);$('#dots').onclick=e=>{const d=e.target.closest('[data-dot]');if(d)show(+d.dataset.dot)};
  $('#hero').onmouseenter=()=>{paused=true;$('#hero').classList.add('paused')};$('#hero').onmouseleave=()=>{paused=false;$('#hero').classList.remove('paused')};
  offerTick(O)};
 return [html,after,'Sonu Sugandh – Premium Dhoop Sticks']};

function filterBy(k){const L=P();if(k==='all'||!k)return L;if(k==='bestsellers')return L.filter(p=>p.best);if(k==='new')return L.filter(p=>p.isNew);if(k==='gift')return L.filter(p=>p.gift||p.c==='combo');
 if(k.startsWith('f-'))return L.filter(p=>slug(flavOf(p)).includes(k.slice(2)));
 if(k.startsWith('q-')){const q=k.slice(2).split('-');return L.filter(p=>{const h=slug(p.n+' '+flavOf(p)+' '+TYPE[p.c]+' '+(p.d||''));return q.every(w=>h.includes(w))})}
 return L.filter(p=>p.c===k)}
let sortBy='pop';
V.shop=(k)=>{k=k||'all';let a=filterBy(k);
 if(sortBy==='lo')a=[...a].sort((x,y)=>x.p-y.p);if(sortBy==='hi')a=[...a].sort((x,y)=>y.p-x.p);if(sortBy==='off')a=[...a].sort((x,y)=>off(y)-off(x));
 const c=CATS.find(c=>c.k===k),fl=FLAV.find(([f])=>'f-'+slug(f)===k);
 const title=k.startsWith('q-')?`Results for “${esc(k.slice(2).replace(/-/g,' '))}”`:fl?fl[0]+' fragrance':c?c.n:k==='new'?'New arrivals':'All products';
 const opts=[['all','All products'],...CATS.map(c=>[c.k,c.n]),['new','New arrivals']];
 const html=phero(title,'Premium dhoop sticks, incense sticks, agarbatti and combo packs.',`<a href="#shop">Shop</a>`)+`<section class="band"><div class="wrap shop"><aside class="side" aria-label="Filters"><div style="display:flex;justify-content:space-between;align-items:center"><h4>Category</h4><button class="x fbtn" id="sideX" aria-label="Close filters" style="width:36px;height:36px;font-size:18px">×</button></div>
 <div>${opts.map(([kk,n])=>`<a class="opt ${kk===k?'on':''}" href="#${kk==='all'?'shop':'shop-'+kk}" style="text-decoration:none">${n}<small>${filterBy(kk).length}</small></a>`).join('')}</div>
 <h4>Fragrance</h4><div>${FLAV.map(([f,cl])=>`<a class="opt ${'f-'+slug(f)===k?'on':''}" href="#shop-f-${slug(f)}" style="text-decoration:none"><i style="background:${cl}"></i>${f}<small>${filterBy('f-'+slug(f)).length}</small></a>`).join('')}</div></aside>
 <div><div class="bar2"><span style="color:var(--muted);font-weight:600">${a.length} product${a.length===1?'':'s'}</span><div style="display:flex;gap:8px"><button class="btn line fbtn" id="fbtn" style="min-height:44px">Filters</button>
 <select id="sort" aria-label="Sort products">${[['pop','Sort: Featured'],['lo','Price: low to high'],['hi','Price: high to low'],['off','Biggest discount']].map(([v,n])=>`<option value="${v}" ${v===sortBy?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <div class="grid">${a.length?a.map(card).join(''):'<p class="empty">No products match — try another fragrance.</p>'}</div></div></div></section>`;
 return [html,()=>{$('#sort').onchange=e=>{sortBy=e.target.value;render(true)};$('#fbtn').onclick=()=>{$('.side').classList.add('on');$('#scrim').classList.add('on')};$('#sideX').onclick=closeAll},title.replace(/<[^>]+>|&[a-z#0-9]+;/g,'')+' – Sonu Sugandh']};

V.offers=()=>{const O=offerData(),C=Store.coupons();return [phero('Offers & coupons','Festive savings on dhoop sticks, incense and combos — copy a code and it is applied to your cart.')+`<section class="band offers"><div class="wrap">${O.length?offerCards(O):'<p>No offers running right now — check back soon.</p>'}
 <div class="note" style="margin-top:24px;background:#ffffff10;border-color:#d9a62e55;color:#f2dcc0">${Object.entries(C).map(([k,v])=>`<b style="color:#fff">${esc(k)}</b> — ${v.pct}% off above ${inr(v.min)}`).join(' · ')} · Free delivery above ₹499</div></div></section>
 <section class="band combo-band"><div class="wrap"><div class="sec-h"><div><h2>Best value combos</h2><p>Save more with our combo packs.</p></div><a class="link" href="#combos" style="text-decoration:none">All combos →</a></div><div class="combos">${P().filter(p=>p.c==='combo').slice(0,2).map(comboCard).join('')}</div></div></section>`,()=>offerTick(O),'Offers – Sonu Sugandh']};
V.combos=()=>[phero('Combo offers','Value packs of our finest fragrances — for daily pooja, festivals and gifting.')+`<section class="band combo-band"><div class="wrap"><div class="combos">${P().filter(p=>p.c==='combo').map(comboCard).join('')}</div><p class="sample">Use code <b>MONTHEND20</b> at checkout for extra savings.</p></div></section>`,null,'Combo Offers – Sonu Sugandh'];

V.product=(s)=>{const p=Store.bySlug(s);if(!p)return [phero('Product not found','This product may have been removed.')+'<section class="band"><div class="wrap"><a class="btn dark" href="#shop">Browse products</a></div></section>',null,'Not found'];
 const cat=CATS.find(c=>c.k===p.c)||CATS[0],im=(p.imgs||[]).filter(okImg);
 const views=im.length?im.map(u=>`<img class="pimg" src="${u}" alt="${esc(p.n)}">`):[art(p),art(p,false),catArt(cat)];
 const out=(+p.stock||0)<=0,low=!out&&p.stock<=10;
 const html=`<section class="band" style="padding-top:28px"><div class="wrap"><div class="crumb dk"><a href="#home">Home</a><span>/</span><a href="#shop">Shop</a><span>/</span><a href="#shop-${p.c}">${esc(TYPE[p.c]||'')}</a><span>/</span><span>${esc(p.n)}</span></div>
 <div class="pp" style="margin-top:14px"><div class="gal"><div class="main" id="gMain">${views[0]}</div>${views.length>1?`<div class="thumbs">${views.map((v,i)=>`<button class="${i?'':'on'}" data-v="${i}" aria-label="View ${i+1}">${v}</button>`).join('')}</div>`:''}</div>
 <div class="pinfo"><span class="ty">${esc(TYPE[p.c]||'')}${p.best?' · Bestseller':p.isNew?' · New arrival':''}</span><h1>${esc(p.n)}</h1>
 <div class="price" style="padding:0"><b>${inr(p.p)}</b>${off(p)?`<s>${inr(p.m)}</s><em>${off(p)}% off</em>`:''}</div><div class="tax">Inclusive of all taxes · Pack: ${esc(p.sz)} · ${out?'<b style="color:#c62828">Out of stock</b>':low?`<b style="color:#c62828">Only ${p.stock} left</b>`:'<b style="color:#1f8a4c">In stock</b>'}</div>
 <div class="notes">${(p.notes||[]).map(n=>`<span>${esc(n)}</span>`).join('')}</div><p style="color:var(--muted);font-size:17px">${esc(p.d)}</p>
 <div class="buy"><span class="qty"><button id="qm" aria-label="Decrease">−</button><span id="qv">1</span><button id="qp" aria-label="Increase">+</button></span><button class="btn dark" id="pAdd" ${out?'disabled':''}>Add to cart</button><button class="btn gold" id="pBuy" ${out?'disabled':''}>Buy now</button></div>
 <a class="btn line" style="width:100%;color:#1f8a4c" href="https://wa.me/${PHONE}?text=${encodeURIComponent('Namaste Sonu Sugandh, I want to order: '+p.n)}">Order on WhatsApp</a>
 <button class="btn line" data-w="${p.id}" style="width:100%;margin-top:10px">♡ Wishlist</button>
 <div class="perks"><div><b>Free delivery</b>On orders above ₹499</div><div><b>Cash on Delivery</b>Pay when it arrives</div><div><b>Secure payment</b>UPI, cards, net banking</div><div><b>Damage protection</b>Report within 48 hours</div></div>
 <div class="acc"><details open><summary>Description</summary><p>${esc(p.d)}</p>${p.inc?`<ul>${p.inc.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}</details>
 <details><summary>How to use</summary><ul><li>Light the tip and let it catch the flame for a few seconds.</li><li>Gently blow out the flame so the tip glows and releases smoke.</li><li>Place it upright on a heat-safe stand, away from curtains, children and pets.</li></ul></details>
 <details><summary>Product details</summary><ul><li>Type: ${esc(TYPE[p.c]||'')}</li><li>Pack: ${esc(p.sz)}</li><li>Fragrance: ${esc((p.notes||[]).join(', '))}</li><li>Brand: Sonu Sugandh, Raipur, Chhattisgarh</li></ul></details>
 <details><summary>Shipping & returns</summary><p>Dispatched in 1–2 working days, delivered in 3–7 working days. Damaged items are replaced if reported within 48 hours. See our <a href="#shipping-policy">shipping</a> and <a href="#refund-policy">refund</a> policies.</p></details></div></div></div></div></section>
 <section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><div><h2>You may also like</h2></div><a class="link" href="#shop" style="text-decoration:none">Shop all →</a></div><div class="grid">${P().filter(x=>x.id!==p.id&&(x.c===p.c||x.best)).slice(0,4).map(card).join('')}</div></div></section>`;
 return [html,()=>{let q=1;$('#qm').onclick=()=>{q=Math.max(1,q-1);$('#qv').textContent=q};$('#qp').onclick=()=>{q=Math.min(Math.max(1,+p.stock||1),q+1);$('#qv').textContent=q};
  $('#pAdd').onclick=()=>add(p.id,q);$('#pBuy').onclick=()=>{if(add(p.id,q,1))location.hash='checkout'};
  $$('.thumbs button').forEach(b=>b.onclick=()=>{$('#gMain').innerHTML=views[+b.dataset.v];$$('.thumbs button').forEach(x=>x.classList.toggle('on',x===b))})},p.n+' – Sonu Sugandh']};

V.wishlist=()=>{const a=S.wish.map(byId).filter(Boolean);return [phero('My wishlist','Fragrances you have saved for later.')+`<section class="band"><div class="wrap"><div class="grid">${a.length?a.map(card).join(''):'<div class="empty"><p>Your wishlist is empty. Tap ♡ on any product to save it here.</p><a class="btn dark" href="#shop">Browse products</a></div>'}</div></div></section>`,null,'Wishlist – Sonu Sugandh']};

/* ---------- checkout ---------- */
function renderSummary(){const t=totals();const el=$('#sum');if(!el)return;if(!t.items.length){render(true);return}el.innerHTML=`<h3>Order summary</h3>${lines(t)}<div style="margin-top:14px">${couponBox(t)}${totBox(t)}</div><div class="secure">🔒 Your details are safe with us</div>`}
V.checkout=()=>{const t=totals(),u=me(),a=u?.addr||{};
 const head=`<section class="band" style="padding-top:32px"><div class="wrap"><div class="crumb dk"><a href="#home">Home</a><span>/</span><span>Checkout</span></div><h1 style="font-size:clamp(32px,4vw,46px);margin:8px 0 18px">Checkout</h1><div class="steps"><span class="on"><i>1</i>Cart</span><span class="on"><i>2</i>Delivery & payment</span><span><i>3</i>Order placed</span></div><div class="co" id="co">`;
 if(!t.items.length)return [head+'<div class="panel empty" style="grid-column:1/-1"><p style="font-size:42px;margin:0">🪔</p><h3>Your cart is empty</h3><p>Add some fragrance before checking out.</p><a class="btn dark" href="#shop">Shop now</a></div></div></div></section>',null,'Checkout – Sonu Sugandh'];
 const states=['Chhattisgarh','Madhya Pradesh','Maharashtra','Odisha','Jharkhand','Uttar Pradesh','Delhi','Gujarat','Rajasthan','Karnataka','Telangana','West Bengal','Bihar','Tamil Nadu','Other'];
 const html=head+`<form class="panel" id="coF">${u?`<div class="note">Signed in as <b>${esc(u.n)}</b> — this order will appear in <a href="#account">My account</a>.</div>`:`<div class="note">Have an account? <a href="#login-checkout">Log in</a> to track this order from your account — or continue as a guest.</div>`}
 <h3>Delivery details</h3><div class="form"><label>Full name<input name="n" required autocomplete="name" value="${esc(a.n||u?.n||'')}"></label><label>Mobile number<input name="m" required inputmode="tel" pattern="[0-9+ ]{10,14}" autocomplete="tel" value="${esc(a.m||u?.m||'')}"></label>
 <label class="full">Email (for order updates)<input name="e" type="email" autocomplete="email" value="${esc(a.e||u?.e||'')}"></label><label class="full">House / street / area<textarea name="a" required rows="2" autocomplete="street-address">${esc(a.a||'')}</textarea></label>
 <label>City<input name="c" required value="${esc(a.c||'Raipur')}"></label><label>Pincode<input name="z" required inputmode="numeric" pattern="[0-9]{6}" value="${esc(a.z||'')}"></label>
 <label class="full">State<select name="s">${states.map(x=>`<option ${x===(a.s||'Chhattisgarh')?'selected':''}>${x}</option>`).join('')}</select></label></div>
 <h3 style="margin-top:26px">Payment method</h3><div class="pm"><label><input type="radio" name="p" value="online" checked><span>Pay online — UPI, cards, net banking<small>Secure payment via Razorpay</small></span></label><label><input type="radio" name="p" value="cod"><span>Cash on Delivery<small>Pay in cash or UPI when your order arrives</small></span></label></div>
 <div class="msg e" id="payMsg" style="margin-top:10px"></div><button class="btn gold" type="submit" style="width:100%;margin-top:8px" id="placeBtn">Place order</button></form><aside class="panel sum" id="sum"></aside></div></div></section>`;
 return [html,()=>{renderSummary();$('#coF').onsubmit=e=>{e.preventDefault();const t=totals();if(!t.items.length)return;const f=Object.fromEntries(new FormData(e.target));
  for(const x of t.items)if(x.q>(+x.p.stock||0)){$('#payMsg').textContent=`${x.p.n}: only ${x.p.stock} left in stock. Please update your cart.`;return}
  const o={id:'SS'+Date.now().toString().slice(-7),uid:S.uid||null,created:Date.now(),f,items:t.items.map(x=>({id:x.p.id,n:x.p.n,q:x.q,p:x.p.p})),t:{sub:t.sub,disc:t.disc,ship:t.ship,grand:t.grand},coupon:S.coupon,pay:f.p,paid:false,status:'Placed',hist:[{s:'Placed',t:Date.now()}],courier:'',awb:''};
  if(f.p==='online'){if(!RAZORPAY_KEY||!window.Razorpay){$('#payMsg').textContent='Online payment is being set up. Please choose Cash on Delivery for now, or order on WhatsApp.';return}
   new window.Razorpay({key:RAZORPAY_KEY,amount:Math.round(t.grand*100),currency:'INR',name:'Sonu Sugandh',description:'Order '+o.id,prefill:{name:f.n,contact:f.m,email:f.e},theme:{color:'#4a0f14'},handler:r=>{o.paid=true;o.payment=r.razorpay_payment_id;placed(o)}}).open();return}
  placed(o)}},'Checkout – Sonu Sugandh']};
function placed(o){Store.addOrder(o);const u=me();if(u){u.addr=o.f;Store.saveUser()}
 S.mine=[o.id,...(S.mine||[])].slice(0,30);S.cart={};S.coupon='';save();counts();location.hash='order-'+o.id+'-new'}

/* ---------- order view / tracking ---------- */
const canSee=o=>o&&(isAdmin||(S.uid&&o.uid===S.uid)||(S.mine||[]).includes(o.id));
function trackBar(o){if(o.status==='Cancelled')return '<p class="st Cancelled" style="margin:14px 0">Order cancelled</p>';const i=STATUS.indexOf(o.status);
 return `<div class="track">${STATUS.map((s,j)=>{const h=(o.hist||[]).find(x=>x.s===s);return `<div class="${j<=i?'ok':''}">${s}${h?`<small>${new Date(h.t).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</small>`:''}</div>`}).join('')}</div>`}
const stCls=s=>s.split(' ')[0];
function orderCard(o){return `<div class="ord"><div class="ord-h"><div><b>Order ${esc(o.id)}</b><br><small style="color:var(--muted)">${dt(o.created)} · ${o.items.reduce((a,x)=>a+x.q,0)} item(s) · ${inr(o.t.grand)}</small></div><span class="st ${stCls(o.status)}">${esc(o.status)}</span></div>
 <div class="ord-items">${o.items.map(it=>{const p=byId(it.id);return `<span title="${esc(it.n)}">${p?pimg(p):''}</span>`}).join('')}</div>${trackBar(o)}<a class="btn line" style="min-height:40px" href="#order-${esc(o.id)}">View details & tracking</a></div>`}
V.order=(arg)=>{const isNew=arg.endsWith('-new'),id=arg.replace(/-new$/,'').toUpperCase(),o=Store.order(id);
 if(!canSee(o))return [phero('Order not found','Log in to the account you ordered from, or track with your order ID and mobile number.')+'<section class="band"><div class="wrap"><a class="btn dark" href="#track">Track an order</a></div></section>',null,'Order – Sonu Sugandh'];
 const f=o.f,txt=`Namaste Sonu Sugandh! Order ${o.id}\n\n`+o.items.map(x=>`• ${x.n} × ${x.q} = ${inr(x.p*x.q)}`).join('\n')+`\n\nTotal: ${inr(o.t.grand)}\nPayment: ${o.pay==='cod'?'Cash on Delivery':'Online'}\n\nName: ${f.n}\nMobile: ${f.m}\nAddress: ${f.a}, ${f.c}, ${f.s} - ${f.z}`;
 const html=`<section class="band" style="padding-top:32px"><div class="wrap">${isNew?`<div class="panel done-box" style="margin-bottom:22px"><div class="tick">✓</div><h3>Thank you, ${esc(f.n)}!</h3><p>Your order <b>${esc(o.id)}</b> of <b>${inr(o.t.grand)}</b> has been placed${o.pay==='cod'?' with Cash on Delivery':''}. Track it any time from ${o.uid?'<a href="#account">My account</a>':'<a href="#track">Track order</a> with your order ID and mobile number'}.</p><a class="btn gold" href="https://wa.me/${PHONE}?text=${encodeURIComponent(txt)}">Confirm order on WhatsApp</a></div>`:`<div class="crumb dk"><a href="#home">Home</a><span>/</span><a href="#account">My account</a><span>/</span><span>Order ${esc(o.id)}</span></div>`}
 <div class="co"><div class="panel"><div class="ord-h"><h3 style="margin:0">Order ${esc(o.id)}</h3><span class="st ${stCls(o.status)}">${esc(o.status)}</span></div><small style="color:var(--muted)">Placed ${dt(o.created)}</small>${trackBar(o)}
 ${o.courier||o.awb?`<div class="note" style="margin-top:12px">Shipped with <b>${esc(o.courier||'courier')}</b>${o.awb?` · Tracking no. <b>${esc(o.awb)}</b>`:''}</div>`:''}
 <h3 style="margin-top:18px;font-size:20px">Order updates</h3><div class="hist">${[...(o.hist||[])].reverse().map(h=>`<p><b>${esc(h.s)}</b> <small>· ${dt(h.t)}</small>${h.note?`<br><small>${esc(h.note)}</small>`:''}</p>`).join('')}</div></div>
 <aside class="panel"><h3>Items</h3>${o.items.map(it=>`<div class="tot"><div><span>${esc(it.n)} × ${it.q}</span><span>${inr(it.p*it.q)}</span></div></div>`).join('')}<div class="tot">${o.t.disc?`<div style="color:#1f8a4c"><span>Discount</span><span>−${inr(o.t.disc)}</span></div>`:''}<div><span>Delivery</span><span>${o.t.ship?inr(o.t.ship):'FREE'}</span></div><div class="g"><span>Total</span><span>${inr(o.t.grand)}</span></div></div>
 <h3 style="font-size:20px;margin-top:16px">Delivery address</h3><p style="color:var(--muted);margin:0">${esc(f.n)} · ${esc(f.m)}<br>${esc(f.a)}, ${esc(f.c)}, ${esc(f.s)} – ${esc(f.z)}</p><p style="color:var(--muted)">Payment: ${o.pay==='cod'?'Cash on Delivery':'Online'}${o.paid?' (paid)':''}</p></aside></div></div></section>`;
 return [html,null,'Order '+o.id+' – Sonu Sugandh']};
V.track=()=>[phero('Track your order','Enter your order ID and the mobile number used at checkout.')+`<section class="band"><div class="wrap auth"><form class="panel form" id="trF" style="grid-template-columns:1fr"><label>Order ID<input name="id" required placeholder="e.g. SS1234567"></label><label>Mobile number<input name="m" required inputmode="tel"></label><div class="err" id="trErr"></div><button class="btn gold" type="submit">Track order</button></form><p style="text-align:center;color:var(--muted)">Have an account? <a href="#login" style="color:var(--mari);font-weight:700">Log in</a> to see all your orders.</p></div></section>`,
 ()=>{$('#trF').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),o=Store.order(f.id.trim().toUpperCase());
  if(o&&o.f.m.replace(/\D/g,'').slice(-10)===f.m.replace(/\D/g,'').slice(-10)){S.mine=[o.id,...(S.mine||[]).filter(x=>x!==o.id)];save();location.hash='order-'+o.id}else $('#trErr').textContent='No order found with that ID and mobile number.'}},'Track order – Sonu Sugandh'];

/* ---------- customer accounts ---------- */
V.login=(next)=>{if(me())return V.account();
 return [phero('My account','Log in to see your orders and track deliveries — or create a free account.')+`<section class="band"><div class="wrap auth"><div class="seg"><button id="tL" class="on">Log in</button><button id="tR">Create account</button></div>
 <form class="panel form" id="lF" style="grid-template-columns:1fr"><label>Mobile number or email<input name="l" required autocomplete="username"></label><label>Password<input name="pw" type="password" required autocomplete="current-password"></label><div class="err" id="lErr"></div><button class="btn gold" type="submit">Log in</button></form>
 <form class="panel form" id="rF" style="grid-template-columns:1fr;display:none"><label>Full name<input name="n" required autocomplete="name"></label><label>Mobile number<input name="m" required inputmode="tel" pattern="[0-9+ ]{10,14}" autocomplete="tel"></label><label>Email (optional)<input name="e" type="email" autocomplete="email"></label><label>Create password<input name="pw" type="password" required minlength="6" autocomplete="new-password"></label><div class="err" id="rErr"></div><button class="btn gold" type="submit">Create account</button></form>
 <p style="text-align:center;color:var(--muted)">Ordered as a guest? <a href="#track" style="color:var(--mari);font-weight:700">Track your order</a></p></div></section>`,
 ()=>{const sw=r=>{$('#tL').classList.toggle('on',!r);$('#tR').classList.toggle('on',r);$('#lF').style.display=r?'none':'';$('#rF').style.display=r?'':'none'};$('#tL').onclick=()=>sw(0);$('#tR').onclick=()=>sw(1);
  const go=()=>{location.hash=next==='checkout'?'checkout':'account'};
  $('#lF').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),u=Store.findUser(f.l);if(!u||u.h!==await hashPw(f.pw)){$('#lErr').textContent='Wrong mobile/email or password.';return}S.uid=u.id;save();toast('Welcome back, '+u.n);go()};
  $('#rF').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(Store.findUser(f.m)||(f.e&&Store.findUser(f.e))){$('#rErr').textContent='An account with this mobile or email already exists — please log in.';return}
   const u={id:'U'+Date.now().toString(36),n:f.n.trim(),m:f.m.trim(),e:(f.e||'').trim(),h:await hashPw(f.pw),created:Date.now()};Store.addUser(u);
   D.orders.forEach(o=>{if(!o.uid&&(S.mine||[]).includes(o.id))o.uid=u.id});persist();S.uid=u.id;save();toast('Account created');go()}},'Log in – Sonu Sugandh']};
V.account=()=>{const u=me();if(!u){location.replace('#login');return ['',null,'']}
 const os=Store.orders().filter(o=>o.uid===u.id);
 return [phero('My account','Your orders, tracking and saved details.')+`<section class="band"><div class="wrap acct"><aside class="me"><div class="av">${esc(u.n.charAt(0).toUpperCase())}</div><h3 style="font-size:24px">${esc(u.n)}</h3><p style="color:var(--muted);margin:4px 0 0">${esc(u.m)}${u.e?'<br>'+esc(u.e):''}</p>
 ${u.addr?`<h4 style="margin:18px 0 4px">Saved address</h4><p style="color:var(--muted);margin:0;font-size:15px">${esc(u.addr.a)}, ${esc(u.addr.c)}, ${esc(u.addr.s)} – ${esc(u.addr.z)}</p>`:''}
 <div style="display:grid;gap:8px;margin-top:18px"><a class="btn line" href="#wishlist" style="min-height:42px">My wishlist (${S.wish.length})</a><button class="btn line" id="logout" style="min-height:42px">Log out</button></div></aside>
 <div><h2 style="font-size:30px;margin-bottom:14px">My orders</h2>${os.length?os.map(orderCard).join(''):'<div class="panel empty"><p>No orders yet.</p><a class="btn dark" href="#shop">Start shopping</a></div>'}</div></div></section>`,
 ()=>{$('#logout').onclick=()=>{S.uid=null;save();toast('Logged out');location.hash='home'}},'My account – Sonu Sugandh']};

/* ---------- content pages ---------- */
const note='<p class="upd">Last updated: December 2026. This policy is a starting template — please review it before going live.</p>';
const DOCS={
 about:['About Sonu Sugandh','Fragrance that touches the heart — from Raipur, Chhattisgarh.',`<p>Sonu Sugandh is a fragrance brand from Mowa, Raipur, Chhattisgarh, making premium dhoop sticks, incense sticks and agarbatti for homes, temples and workplaces.</p><p>We believe the fragrance you light during pooja sets the mood of the whole day. That is why every Sonu Sugandh pack is made to burn evenly, smell rich and stay pleasant — from Gulab and Chandan to Loban, Guggal and Nag Champa.</p>
 <div class="cards3"><div><b>Devotion first</b>Fragrances chosen for aarti, havan, meditation and festivals.</div><div><b>Rich & long-lasting</b>Dense dhoop and fine incense that fill the room.</div><div><b>Made in Chhattisgarh</b>A proud local brand from Raipur.</div></div>
 <h2>What we offer</h2><ul><li>Dhoop sticks in classic temple fragrances</li><li>Incense sticks and agarbatti for daily use</li><li>Value combo packs and festive gift boxes</li><li>Wholesale and retailer supply — <a href="#wholesale">contact us for rates</a></li></ul><p style="margin-top:24px"><a class="btn dark" href="#shop">Explore our fragrances</a></p>`],
 faq:['Frequently asked questions','Quick answers about our products, orders and delivery.',`<div class="acc"><details open><summary>What is the difference between dhoop sticks and agarbatti?</summary><p>Dhoop sticks are thicker and have no bamboo core, so they give a denser, richer fragrance. Agarbatti and incense sticks are rolled on a thin bamboo stick and burn longer with a lighter fragrance.</p></details>
 <details><summary>Do I need an account to order?</summary><p>No. You can check out as a guest and track your order with your order ID and mobile number. With an account, all your orders and their tracking are in one place.</p></details>
 <details><summary>Do you offer Cash on Delivery?</summary><p>Yes, Cash on Delivery is available on most pincodes. You can also pay online by UPI, card or net banking.</p></details>
 <details><summary>How long does delivery take?</summary><p>Orders are dispatched within 1–2 working days and usually delivered within 3–7 working days.</p></details>
 <details><summary>Is delivery free?</summary><p>Delivery is free on orders above ₹499. A ₹49 delivery charge applies on smaller orders.</p></details>
 <details><summary>Do you supply wholesale?</summary><p>Yes — call or WhatsApp ${PHONE_TXT}, or send a <a href="#wholesale">wholesale enquiry</a>.</p></details></div>`],
 'privacy-policy':['Privacy policy','How Sonu Sugandh collects, uses and protects your information.',note+`<p>Sonu Sugandh respects your privacy. This policy explains what information we collect when you visit our website, create an account or place an order, and how we use it.</p><h2>Information we collect</h2><ul><li>Name, mobile number, email address and delivery address</li><li>Account details if you create an account (your password is stored only in encrypted form)</li><li>Order details such as products, quantities and amounts</li><li>Payment confirmation from our payment partner — we never store your card or UPI PIN</li></ul><h2>How we use it</h2><ul><li>To process, ship and support your orders</li><li>To send order and delivery updates by SMS, WhatsApp or email</li><li>To send offers, only if you subscribe</li></ul><h2>Sharing</h2><p>We never sell your data. We share it only with courier, payment and technology partners who help us complete your order.</p><h2>Contact</h2><p>Write to <a href="mailto:${EMAIL}">${EMAIL}</a> or call ${PHONE_TXT}.</p>`],
 'terms-and-conditions':['Terms & conditions','Please read these terms before using our website or placing an order.',note+`<p>By using this website and placing an order with Sonu Sugandh, Mowa, Raipur, Chhattisgarh 492001, you agree to these terms.</p><h2>Products & pricing</h2><p>All prices are in Indian Rupees and include applicable taxes unless stated. Prices, offers and availability may change without notice.</p><h2>Accounts</h2><p>You are responsible for keeping your password safe. Tell us at once if you think your account has been misused.</p><h2>Orders</h2><p>We may cancel an order in case of stock unavailability or a pricing error, and will refund any amount already paid.</p><h2>Coupons</h2><p>One coupon per order. Coupons have minimum order values and cannot be exchanged for cash.</p><h2>Safe use</h2><p>Burn incense on a heat-resistant holder, in a ventilated space, away from children, pets and flammable items. Never leave burning incense unattended.</p><h2>Governing law</h2><p>These terms are governed by the laws of India. Disputes are subject to the courts of Raipur, Chhattisgarh.</p>`],
 'shipping-policy':['Shipping policy','How and when your Sonu Sugandh order reaches you.',note+`<h2>Where we ship</h2><p>We deliver across India through trusted courier partners.</p><h2>Charges</h2><ul><li>Free delivery on orders above ₹499</li><li>A flat ₹49 delivery charge on orders below ₹499</li></ul><h2>Timelines</h2><ul><li>Dispatched within 1–2 working days</li><li>Delivered in 3–7 working days depending on location</li></ul><h2>Tracking</h2><p>Track your order from <a href="#account">My account</a> or the <a href="#track">Track order</a> page. Courier and tracking number appear once your order is shipped.</p>`],
 'refund-policy':['Refund & return policy','Our promise if something is not right with your order.',note+`<h2>Returns</h2><p>As incense and dhoop are consumable products, we accept returns only when items arrive damaged, broken, leaked or incorrect. Report it within 48 hours of delivery, with an unboxing photo or video, on WhatsApp ${PHONE_TXT} or email ${EMAIL}.</p><h2>Replacement or refund</h2><p>After checking your report, we send a replacement or issue a refund, as you prefer.</p><h2>Refund timelines</h2><ul><li>Online payments: to the original payment method within 5–7 working days</li><li>Cash on Delivery orders: by UPI or bank transfer within 5–7 working days</li></ul><h2>Cancellations</h2><p>You can cancel before dispatch by calling or WhatsApping us.</p>`]};
Object.entries(DOCS).forEach(([k,[t,s,b]])=>{V[k]=()=>[phero(t,s)+`<section class="band"><div class="wrap doc">${b}</div></section>`,null,t+' – Sonu Sugandh']});
V.contact=V.wholesale=()=>[phero('Contact us','For orders, wholesale or distribution enquiries — we would love to hear from you.')+`<section class="band"><div class="wrap doc"><div class="cards3"><div><b>Visit</b>Sonu Sugandh<br>Mowa, Raipur,<br>Chhattisgarh 492001</div><div><b>Call / WhatsApp</b><a href="tel:+${PHONE}">${PHONE_TXT}</a></div><div><b>Email</b><a href="mailto:${EMAIL}">${EMAIL}</a></div></div>
 <h2>Send us a message</h2><form class="form panel" id="cf"><label>Your name<input name="n" required></label><label>Mobile number<input name="m" required inputmode="tel"></label><label class="full">Enquiry type<select name="t"><option>Order enquiry</option><option ${cur==='wholesale'?'selected':''}>Wholesale / dealer enquiry</option><option>Distribution enquiry</option><option>Feedback</option></select></label><label class="full">Message<textarea name="q" rows="4" required></textarea></label><button class="btn gold full" type="submit">Send message</button><div class="full" id="cfOk" aria-live="polite" style="font-weight:700;color:#1f8a4c"></div></form></div></section>`,
 ()=>{$('#cf').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));$('#cfOk').innerHTML=`Thank you, ${esc(f.n)}! <a class="btn gold" style="margin-top:10px" href="https://wa.me/${PHONE}?text=${encodeURIComponent(`Namaste Sonu Sugandh!\nName: ${f.n}\nMobile: ${f.m}\nEnquiry: ${f.t}\n\n${f.q}`)}">Send this on WhatsApp</a>`}},'Contact – Sonu Sugandh'];

/* =================== ADMIN =================== */
function compress(file){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const M=900,s=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(file)})}
const ATABS=[['admin','Dashboard'],['admin-products','Products'],['admin-orders','Orders'],['admin-customers','Customers'],['admin-coupons','Coupons']];
const ashell=(on,body)=>{const pend=Store.orders().filter(o=>!['Delivered','Cancelled'].includes(o.status)).length;
 return `<section class="band" style="padding-top:28px"><div class="wrap"><div class="ahead"><div><h1 style="font-size:clamp(30px,3.6vw,42px)">Admin panel</h1><span style="color:var(--muted)">Sonu Sugandh store manager</span></div><div style="display:flex;gap:8px"><a class="sbtn" href="#home" style="display:inline-flex;align-items:center;text-decoration:none">View store</a><button class="sbtn" id="aOut">Log out</button></div></div>
 <div class="adm"><nav class="atabs">${ATABS.map(([h,n])=>`<a href="#${h}" class="${h===on?'on':''}">${n}${h==='admin-orders'&&pend?`<small>${pend}</small>`:''}</a>`).join('')}</nav><div class="adm-body">${body}</div></div></div></section>`};
const aafter=f=>()=>{$('#aOut').onclick=()=>{isAdmin=false;try{sessionStorage.removeItem('ss-admin')}catch(e){}location.hash='home'};f&&f()};
V.admin=(sub)=>{
 if(!isAdmin){const first=!Store.adminHash();
  return [phero('Admin login',first?'Create the admin password for this store.':'Enter the admin password to manage the store.')+`<section class="band"><div class="wrap auth"><form class="panel form" id="aF" style="grid-template-columns:1fr">${first?'<div class="note">First-time setup: choose a strong password. Only someone with this password can open the admin panel.</div>':''}<label>${first?'New admin password':'Admin password'}<input name="pw" type="password" required minlength="6" autocomplete="${first?'new-password':'current-password'}"></label>${first?'<label>Confirm password<input name="pw2" type="password" required minlength="6"></label>':''}<div class="err" id="aErr"></div><button class="btn gold" type="submit">${first?'Create & open admin':'Log in'}</button></form></div></section>`,
  ()=>{$('#aF').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
   if(first){if(f.pw!==f.pw2){$('#aErr').textContent='Passwords do not match.';return}Store.setAdmin(await hashPw(f.pw))}
   else if(await hashPw(f.pw)!==Store.adminHash()){$('#aErr').textContent='Wrong password.';return}
   isAdmin=true;try{sessionStorage.setItem('ss-admin',Store.adminHash())}catch(e){}render(true)}},'Admin – Sonu Sugandh']}
 sub=sub||'';
 if(sub==='products')return aProducts();if(sub.startsWith('product-'))return aEdit(sub.slice(8));if(sub==='orders')return aOrders();if(sub.startsWith('order-'))return aOrder(sub.slice(6).toUpperCase());if(sub==='customers')return aCustomers();if(sub==='coupons')return aCoupons();
 const os=Store.orders(),live=os.filter(o=>o.status!=='Cancelled'),rev=live.reduce((a,o)=>a+o.t.grand,0),pend=os.filter(o=>!['Delivered','Cancelled'].includes(o.status)),low=P().filter(p=>(+p.stock||0)<=10);
 return [ashell('admin',`<div class="kpis"><div class="kpi"><span>Total orders</span><b>${os.length}</b></div><div class="kpi"><span>Revenue</span><b>${inr(rev)}</b></div><div class="kpi"><span>To process</span><b>${pend.length}</b></div><div class="kpi"><span>Customers</span><b>${Store.users().length}</b></div></div>
 <div class="ahead"><h2 style="font-size:24px">Orders to process</h2><a class="link" href="#admin-orders" style="text-decoration:none">All orders →</a></div>${pend.length?ordTable(pend.slice(0,8)):'<div class="note">No pending orders.</div>'}
 <div class="ahead" style="margin-top:24px"><h2 style="font-size:24px">Low stock (10 or less)</h2><a class="link" href="#admin-products" style="text-decoration:none">All products →</a></div>${low.length?prodTable(low):'<div class="note">All products are well stocked.</div>'}`),aafter(),'Admin – Sonu Sugandh']};
const prodTable=L=>`<div class="scroll"><table class="tbl"><thead><tr><th></th><th>Product</th><th>Category</th><th style="text-align:right">Price</th><th style="text-align:right">Stock</th><th></th></tr></thead><tbody>${L.map(p=>`<tr><td><div class="th">${pimg(p)}</div></td><td><b>${esc(p.n)}</b><br><small style="color:var(--muted)">${esc(p.sz)}${p.best?' · Bestseller':''}${p.isNew?' · New':''}</small></td><td>${esc(TYPE[p.c]||p.c)}</td><td class="n">${inr(p.p)}${p.m>p.p?`<br><s style="color:var(--muted);font-size:13px">${inr(p.m)}</s>`:''}</td><td class="n ${(+p.stock||0)<=10?'low':''}">${+p.stock||0}</td><td class="n"><a href="#admin-product-${p.id}">Edit</a></td></tr>`).join('')}</tbody></table></div>`;
const ordTable=L=>`<div class="scroll"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th style="text-align:right">Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>${L.map(o=>`<tr><td><a href="#admin-order-${esc(o.id)}">${esc(o.id)}</a></td><td>${esc(o.f.n)}<br><small style="color:var(--muted)">${esc(o.f.m)}</small></td><td style="white-space:nowrap">${new Date(o.created).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</td><td class="n">${inr(o.t.grand)}</td><td>${o.pay==='cod'?'COD':'Online'}</td><td><span class="st ${stCls(o.status)}">${esc(o.status)}</span></td></tr>`).join('')}</tbody></table></div>`;
function aProducts(){return [ashell('admin-products',`<div class="ahead"><h2>Products (${P().length})</h2><a class="btn gold" href="#admin-product-new">+ Add product</a></div>${prodTable(P())}`),aafter(),'Products – Admin']}
function aEdit(id){const isNew=id==='new',p=isNew?{id:Store.nextId(),n:'',hi:'',c:'dhoop',col:'#b3123f',p:99,m:129,stock:50,notes:[],sz:'20 sticks',d:'',imgs:[],inc:[]}:Store.product(id);
 if(!p)return [ashell('admin-products','<div class="note">Product not found.</div>'),aafter(),'Admin'];
 let imgs=[...(p.imgs||[])].filter(okImg);
 const html=ashell('admin-products',`<div class="ahead"><h2>${isNew?'Add product':'Edit product'}</h2><a class="sbtn" href="#admin-products" style="display:inline-flex;align-items:center;text-decoration:none">← Back</a></div>
 <form class="panel form" id="pF"><label class="full">Product name<input name="n" required value="${esc(p.n)}"></label>
 <label>Category<select name="c">${Object.entries(TYPE).map(([k,v])=>`<option value="${k}" ${k===p.c?'selected':''}>${v}</option>`).join('')}</select></label><label>Pack size<input name="sz" value="${esc(p.sz)}"></label>
 <label>Selling price (₹)<input name="p" type="number" min="0" step="1" required value="${+p.p||0}"></label><label>MRP (₹)<input name="m" type="number" min="0" step="1" value="${+p.m||0}"></label>
 <label>Stock (units)<input name="stock" type="number" min="0" step="1" required value="${+p.stock||0}"></label><label>Name on pack (Hindi, shown in the drawing)<input name="hi" value="${esc(p.hi)}"></label>
 <label class="full">Fragrance notes (comma separated)<input name="notes" value="${esc((p.notes||[]).join(', '))}"></label>
 <label class="full">Description<textarea name="d" rows="4">${esc(p.d)}</textarea></label>
 <label class="full">What's inside (combos only — one item per line)<textarea name="inc" rows="3">${esc((p.inc||[]).join('\n'))}</textarea></label>
 <label>Pack colour (for the drawing)<input name="col" type="color" value="${/^#[0-9a-f]{6}$/i.test(p.col)?p.col:'#b3123f'}"></label><div></div>
 <label class="chk"><input type="checkbox" name="best" ${p.best?'checked':''}>Show as Bestseller</label><label class="chk"><input type="checkbox" name="isNew" ${p.isNew?'checked':''}>Show as New arrival</label><label class="chk full"><input type="checkbox" name="gift" ${p.gift?'checked':''}>Show in Gift Boxes</label>
 <div class="full"><b>Product photos</b><p style="margin:4px 0 10px;color:var(--muted);font-size:14px">The first photo is the main image. Without photos, the illustrated pack is shown.</p><div class="imgs" id="imgs"></div></div>
 <div class="err full" id="pErr"></div><div class="full" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" type="submit">${isNew?'Add product':'Save changes'}</button>${isNew?'':'<button class="btn line" type="button" id="pDel" style="color:#c62828">Delete product</button>'}</div></form>`);
 const drawImgs=()=>{$('#imgs').innerHTML=imgs.map((u,i)=>`<div class="im1"><img src="${u}" alt="Photo ${i+1}"><button type="button" data-ri="${i}" aria-label="Remove photo">×</button></div>`).join('')+(imgs.length<5?`<label class="up">+ Add photos<input type="file" accept="image/*" multiple id="upIn"></label>`:'');
  $$('[data-ri]').forEach(b=>b.onclick=()=>{imgs.splice(+b.dataset.ri,1);drawImgs()});
  const up=$('#upIn');if(up)up.onchange=async e=>{for(const f of [...e.target.files].slice(0,5-imgs.length)){try{imgs.push(await compress(f))}catch(_){toast('Could not read '+f.name)}}drawImgs()}};
 return [html,aafter(()=>{drawImgs();
  $('#pF').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const n={...p,n:f.n.trim(),c:f.c,sz:f.sz.trim(),p:Math.max(0,+f.p||0),m:Math.max(+f.m||0,+f.p||0),stock:Math.max(0,Math.floor(+f.stock||0)),hi:f.hi.trim(),notes:f.notes.split(',').map(x=>x.trim()).filter(Boolean),d:f.d.trim(),inc:f.inc.split('\n').map(x=>x.trim()).filter(Boolean),col:f.col,best:f.best?1:0,isNew:f.isNew?1:0,gift:f.gift?1:0,imgs};
   if(!n.notes.length)n.notes=['Pure fragrance'];if(n.c==='combo'&&!n.cols)n.cols=[shade(n.col,-20),n.col,shade(n.col,20)];if(n.c!=='combo')delete n.cols;
   if(Store.saveProduct(n)){toast(isNew?'Product added':'Changes saved');location.hash='admin-products'}else $('#pErr').textContent='Could not save — the photos are too large. Remove a photo and try again.'};
  const del=$('#pDel');if(del)del.onclick=()=>{if(del.dataset.sure){Store.deleteProduct(p.id);delete S.cart[p.id];save();counts();toast('Product deleted');location.hash='admin-products'}else{del.dataset.sure=1;del.textContent='Tap again to delete'}}}),'Edit product – Admin']}
function aOrders(){const os=Store.orders();return [ashell('admin-orders',`<div class="ahead"><h2>Orders (${os.length})</h2></div>${os.length?ordTable(os):'<div class="note">No orders yet. Orders placed on the website appear here.</div>'}`),aafter(),'Orders – Admin']}
function aOrder(id){const o=Store.order(id);if(!o)return [ashell('admin-orders','<div class="note">Order not found.</div>'),aafter(),'Admin'];const f=o.f;
 const html=ashell('admin-orders',`<div class="ahead"><h2>Order ${esc(o.id)}</h2><a class="sbtn" href="#admin-orders" style="display:inline-flex;align-items:center;text-decoration:none">← All orders</a></div>
 <div class="co"><div class="panel"><div class="ord-h"><span>Placed ${dt(o.created)}</span><span class="st ${stCls(o.status)}">${esc(o.status)}</span></div>${trackBar(o)}
 <form class="form" id="oF" style="margin-top:16px"><label>Update status<select name="s">${[...STATUS,'Cancelled'].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></label><label>Courier<input name="courier" value="${esc(o.courier)}" placeholder="e.g. Delhivery"></label>
 <label>Tracking number (AWB)<input name="awb" value="${esc(o.awb)}"></label><label class="chk" style="align-self:end"><input type="checkbox" name="paid" ${o.paid?'checked':''}>Payment received</label>
 <label class="full">Note for customer (optional)<input name="note" placeholder="e.g. Expected delivery by Friday"></label><button class="btn gold full" type="submit">Save update</button></form>
 <h3 style="margin-top:18px;font-size:20px">History</h3><div class="hist">${[...(o.hist||[])].reverse().map(h=>`<p><b>${esc(h.s)}</b> <small>· ${dt(h.t)}</small>${h.note?`<br><small>${esc(h.note)}</small>`:''}</p>`).join('')}</div></div>
 <aside class="panel"><h3>Customer</h3><p style="margin:0">${esc(f.n)}<br><a href="tel:${esc(f.m)}">${esc(f.m)}</a>${f.e?'<br>'+esc(f.e):''}</p><p style="color:var(--muted)">${esc(f.a)}, ${esc(f.c)}, ${esc(f.s)} – ${esc(f.z)}</p>
 <a class="btn line" style="min-height:40px;width:100%;color:#1f8a4c" href="https://wa.me/91${esc(f.m.replace(/\D/g,'').slice(-10))}?text=${encodeURIComponent(`Namaste ${f.n}, your Sonu Sugandh order ${o.id} is now: ${o.status}.${o.awb?` Tracking: ${o.courier} ${o.awb}`:''}`)}">Message customer on WhatsApp</a>
 <h3 style="margin-top:18px">Items</h3>${o.items.map(it=>`<div class="tot"><div><span>${esc(it.n)} × ${it.q}</span><span>${inr(it.p*it.q)}</span></div></div>`).join('')}<div class="tot">${o.t.disc?`<div><span>Discount ${esc(o.coupon)}</span><span>−${inr(o.t.disc)}</span></div>`:''}<div><span>Delivery</span><span>${o.t.ship?inr(o.t.ship):'FREE'}</span></div><div class="g"><span>Total</span><span>${inr(o.t.grand)}</span></div></div><p style="color:var(--muted)">Payment: ${o.pay==='cod'?'Cash on Delivery':'Online'}${o.paid?' · received':''}</p></aside></div>`);
 return [html,aafter(()=>{$('#oF').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));const hist=[...(o.hist||[])];
  if(v.s!==o.status||v.note.trim()){if(v.s==='Cancelled'&&o.status!=='Cancelled')o.items.forEach(it=>{const p=byId(it.id);if(p)p.stock=(+p.stock||0)+it.q});
   if(v.s!=='Cancelled'){const i=STATUS.indexOf(v.s);STATUS.slice(0,i+1).forEach(s=>{if(!hist.find(h=>h.s===s))hist.push({s,t:Date.now()})});if(v.s===o.status)hist.push({s:v.s,t:Date.now(),note:v.note.trim()});else{const last=hist.find(h=>h.s===v.s);if(last&&v.note.trim())last.note=v.note.trim()}}else hist.push({s:'Cancelled',t:Date.now(),note:v.note.trim()})}
  Store.updateOrder(o.id,{status:v.s,courier:v.courier.trim(),awb:v.awb.trim(),paid:!!v.paid,hist});toast('Order updated');render(true)}}),'Order '+o.id+' – Admin']}
function aCustomers(){const us=Store.users(),os=Store.orders();
 return [ashell('admin-customers',`<div class="ahead"><h2>Customers (${us.length})</h2></div>${us.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th style="text-align:right">Orders</th><th style="text-align:right">Spent</th><th>Joined</th></tr></thead><tbody>${us.map(u=>{const mo=os.filter(o=>o.uid===u.id&&o.status!=='Cancelled');return `<tr><td><b>${esc(u.n)}</b></td><td>${esc(u.m)}</td><td>${esc(u.e||'—')}</td><td class="n">${mo.length}</td><td class="n">${inr(mo.reduce((a,o)=>a+o.t.grand,0))}</td><td style="white-space:nowrap">${new Date(u.created).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="note">No customer accounts yet.</div>'}`),aafter(),'Customers – Admin']}
function aCoupons(){const C=Store.coupons();
 return [ashell('admin-coupons',`<div class="ahead"><h2>Coupons</h2></div><div class="note">BLACKFRIDAY, SUNDAY15 and MONTHEND20 power the offer cards on the home page. Deleting one hides its card.</div>
 <form id="cpF" class="panel"><div class="scroll"><table class="tbl"><thead><tr><th>Code</th><th>Discount %</th><th>Minimum order ₹</th><th></th></tr></thead><tbody id="cpRows">${Object.entries(C).map(([k,v])=>`<tr><td><input name="k" value="${esc(k)}" style="min-height:40px;width:150px;text-transform:uppercase"></td><td><input name="pct" type="number" min="1" max="90" value="${v.pct}" style="min-height:40px;width:90px"></td><td><input name="min" type="number" min="0" value="${v.min}" style="min-height:40px;width:110px"></td><td><button type="button" class="sbtn dng" data-delrow>Delete</button></td></tr>`).join('')}</tbody></table></div>
 <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><button type="button" class="sbtn" id="cpAdd">+ Add coupon</button><button class="btn gold" type="submit">Save coupons</button></div></form>`),
 aafter(()=>{const tb=$('#cpRows');const row='<tr><td><input name="k" style="min-height:40px;width:150px;text-transform:uppercase"></td><td><input name="pct" type="number" min="1" max="90" value="10" style="min-height:40px;width:90px"></td><td><input name="min" type="number" min="0" value="0" style="min-height:40px;width:110px"></td><td><button type="button" class="sbtn dng" data-delrow>Delete</button></td></tr>';
  $('#cpAdd').onclick=()=>tb.insertAdjacentHTML('beforeend',row);tb.onclick=e=>{const b=e.target.closest('[data-delrow]');if(b)b.closest('tr').remove()};
  $('#cpF').onsubmit=e=>{e.preventDefault();const n={};$$('#cpRows tr').forEach(r=>{const k=r.querySelector('[name=k]').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(k)n[k]={pct:Math.min(90,Math.max(1,+r.querySelector('[name=pct]').value||1)),min:Math.max(0,+r.querySelector('[name=min]').value||0)}});Store.setCoupons(n);if(S.coupon&&!n[S.coupon]){S.coupon='';save()}toast('Coupons saved');render(true)}}),'Coupons – Admin']}

/* =================== ROUTER =================== */
let cur='home';
function render(keepScroll){timers.forEach(clearInterval);timers=[];closeAll();
 let h=decodeURIComponent(location.hash.slice(1))||'home',view,arg;
 if(h.startsWith('product-'))[view,arg]=['product',h.slice(8)];
 else if(h.startsWith('shop-'))[view,arg]=['shop',h.slice(5)];
 else if(h.startsWith('order-'))[view,arg]=['order',h.slice(6)];
 else if(h.startsWith('admin-'))[view,arg]=['admin',h.slice(6)];
 else if(h.startsWith('login-'))[view,arg]=['login',h.slice(6)];
 else view=V[h]?h:'home';
 cur=view==='contact'&&h==='wholesale'?'wholesale':view;
 const y=scrollY,[html,after,title]=V[view](arg);if(!html)return;
 const app=$('#app');app.className='view';app.innerHTML=html;void app.offsetWidth;
 if(title)document.title=title;
 $$('[data-nav]').forEach(a=>a.classList.toggle('cur',a.dataset.nav===view));
 $$('[data-b]').forEach(a=>a.classList.toggle('on',a.dataset.b===(view==='product'?'shop':['login','order'].includes(view)?'account':view)));
 scrollTo(0,keepScroll===true?y:0);after&&after()}
shell();addEventListener('hashchange',()=>render());render();
}
