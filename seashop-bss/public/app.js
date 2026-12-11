const $=id=>document.getElementById(id),esc=x=>String(x??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),num=x=>Number.isFinite(x)?x.toLocaleString('en-US'):'—',time=t=>new Date(t).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'}),online=p=>Date.now()-p.at<60000
const icon=k=>{let n=k.toLowerCase().replace(/[^a-z0-9]/g,'');if(n==='honey')n='syshoney';return Object.hasOwn(icons,n)?'<img alt="" src="icons/'+n+'.png">':'◇'}
let users=[],id='',tab=0,err='',sample={name:'BE***01 · ตัวอย่าง',at:Date.now(),honey:127805000,pollen:250000,capacity:500000,bees:3,inventory:{Ticket:25,Gumdrops:7,Stinger:3,RoyalJelly:98,Oil:1,Treat:93},quests:[{title:'Black Bear · ตัวอย่าง',tasks:[{text:'Collect Pollen',now:3500,goal:5000}]}],hive:[{name:'Honey',level:8},{name:'Basic',level:5},{name:'Brave',level:7}],stickers:4,beequips:2,logs:[{at:Date.now(),changes:[['Honey',32000],['Ticket',2]]}]}
let all=false,loaded=false
Object.assign(sample,{started:sample.at-7200000,base:121000000,inventory:{...sample.inventory,Coconut:2,PaperPlanter:1,BlueClayPlanter:2,FieldDice:13,SmoothDice:7}})
const vals=x=>Object.values(x||{}),box=(title,body,n='')=>'<section class="bx"><div class="line">'+title+'<b>'+n+'</b></div>'+ (body||'<small>ยังไม่มีข้อมูล</small>')+'</section>',row=(k,n)=>'<div class="it">'+icon(k)+'<span>'+esc(k.replace(/([a-z])([A-Z])/g,'$1 $2'))+'</span><b>'+n+'</b></div>',grid=x=>x?'<div class="two">'+x+'</div>':'',bar=(a,b)=>b>0&&Number.isFinite(a)?'<progress max="100" value="'+Math.min(100,100*a/b)+'"></progress>':''
function route(){
let hash=location.hash.slice(1),home=!hash||hash==='home'
$('home').hidden=!home;$('dash').hidden=home
$('nav-home').classList.toggle('on',home);$('nav-dash').classList.toggle('on',!home)
id=hash.split('/')[1]||'';all=false;$('search').value='';render();scrollTo(0,0)
if(!home)load()
}
$('nav-home').onclick=()=>location.hash='#home'
$('nav-dash').onclick=$('back').onclick=$('enter').onclick=()=>location.hash='#dashboard'
$('demo').onclick=()=>location.hash='#dashboard/demo'
function render(){
let demo=id==='demo',p=demo?sample:users.find(u=>u.id===id),v=$('view'),q=$('search').value.trim().toLowerCase(),badge=u=>'<span class="badge '+(u===sample||online(u)?'yes">● ออนไลน์':'">● ออฟไลน์')+'</span>'
$('only').hidden=$('demo').hidden=!!p;$('back').hidden=!id
$('state').textContent=demo?'โหมดตัวอย่าง · ข้อมูลสมมติ':err||(!loaded?'กำลังโหลด…':users.length+' บัญชี  ·  ออนไลน์ '+users.filter(online).length)
if(!p){
let list=users.filter(u=>(!$('online').checked||online(u))&&[u.name,u.description,...Object.keys(u.inventory||{})].join(' ').toLowerCase().includes(q))
v.innerHTML=list.length?'<div class="accountsB">'+list.map(u=>'<a href="#dashboard/'+encodeURIComponent(u.id)+'">'+box(esc(u.name),'<p>'+esc(u.description)+'</p>'+row('Honey',num(u.honey))+'<small>'+time(u.at)+' →</small>',badge(u))+'</a>').join('')+'</div>':box('บัญชีผู้เล่น',err||(!loaded?'กำลังโหลด…':users.length?'ไม่พบบัญชีที่ตรงกัน':'รอข้อมูลจาก Tracker บัญชีแรก'))
return}
let inv=Object.entries(p.inventory||{}).filter(([,n])=>n>0),items=inv.filter(([k])=>k.toLowerCase().includes(q.replaceAll(' ',''))),pots=inv.filter(([k])=>/planter$/i.test(k)),sec=Math.floor((p.at-p.started)/1000),gain=p.honey-p.base,rate=sec>0?Math.round(gain*3600/sec):null
let tasks=vals(p.quests).map(t=>box(esc(t.title),vals(t.tasks).map(x=>'<div class="task">'+esc(x.text)+(Number.isFinite(x.now)&&x.goal>0?'<div class="line">'+(x.now>=x.goal?'สำเร็จ':'กำลังทำ')+'<b>'+num(x.now)+' / '+num(x.goal)+' · '+Math.min(100,Math.floor(x.now*100/x.goal))+'%</b></div>'+bar(x.now,x.goal):'')+'</div>').join(''),t.ready?'พร้อมส่ง':'')).join('')
let tiles=(entries)=>entries.map(([k,n])=>'<div>'+icon(k)+'<small>'+esc(k)+'</small><b>'+n+'</b></div>').join('')
v.innerHTML='<div class="profileB"><i>'+esc(p.name.slice(0,1))+'</i><div><b>'+esc(p.name)+'</b><br><small>'+esc(p.description||'Bee Swarm Simulator')+' · '+time(p.at)+'</small></div>'+badge(p)+'<a href="#dashboard" aria-label="ปิด">×</a></div><div class="cols"><div>'+grid([['SESSION HONEY',(gain>0?'+':'')+num(gain)],['HONEY / HR',num(rate)],['ระยะเวลา',sec>=0?Math.floor(sec/3600)+'h '+Math.floor(sec/60)%60+'m '+sec%60+'s':'—'],['จำนวนผึ้ง',num(p.bees)]].map(([k,n])=>'<div class="metric">'+k+'<strong>'+n+'</strong></div>').join(''))+'<h3>เควสต์ที่กำลังทำ</h3>'+(tasks||box('QUESTS',''))+box('ประวัติการเปลี่ยนแปลง',vals(p.logs).map(l=>'<small>'+time(l.at)+'</small>'+l.changes.map(([k,n])=>row(k,n==null?'✓':(n>0?'+':'')+num(n))).join('')).join(''))+'</div><div>'+box('HONEY',row('Honey',num(p.honey))+'<small>Pollen · '+num(p.pollen)+' / '+num(p.capacity)+'</small>'+bar(p.pollen,p.capacity),rate==null?'':num(Math.round(rate/3600))+' / sec')+box('BAG',grid(items.slice(0,all||q?Infinity:8).map(([k,n])=>row(k,num(n))).join(''))+(!q&&items.length>8?'<button id="expand">'+(all?'ย่อรายการ':'ดูทั้งหมด')+'</button>':''),items.length+' ชนิด')+box('BEEQUIPS & STICKERS',grid(row('Beequips',num(p.beequips))+row('Stickers',num(p.stickers))))+box('PLANTERS · ในกระเป๋า',pots.length?'<div class="slots">'+tiles(pots.map(([k,n])=>[k,'×'+num(n)]))+'</div>':'',pots.length+' ชนิด')+box('HIVE · รังผึ้ง',vals(p.hive).length?'<div class="slots">'+tiles(vals(p.hive).map(x=>[String(x.name).replace(/ ?Bee$/i,'')+'Bee','Lv. '+num(x.level)]))+'</div>':'',num(p.bees))+'</div></div>'
if($('expand'))$('expand').onclick=()=>{all=!all;render()}
}
async function load(){try{let r=await fetch('/api/player');let d=await r.json();if(!r.ok||!Array.isArray(d))throw Error();users=d;err=''}catch{err='อ่านข้อมูลสดไม่ได้ · ลองรีเฟรชอีกครั้ง'}loaded=true;render()}
$('refresh').onclick=load;$('search').oninput=$('online').onchange=render
onhashchange=route;route();setInterval(()=>{if(!$('dash').hidden&&id!=='demo')load()},15000)
