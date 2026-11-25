const $=id=>document.getElementById(id), today=new Date();
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=s=>new Date(s+'T12:00:00'), plus=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>{let x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='life_rpg_v1';
let data={theme:'pink',days:{},bank:[],categories:['Здоровье','Дом','Работа','Обучение','Творчество','Личное'],rewards:[],purchases:[],achievements:{},profile:{name:'Игрок',bio:'',avatar:'',header:'',headerPosition:{x:50,y:50}}};
try{const stored=localStorage.getItem(KEY);if(stored){const parsed=JSON.parse(stored);if(parsed&&typeof parsed==='object')data={...data,...parsed};}}catch(error){console.warn('LIFE RPG local data could not be loaded',error);}
let selected=iso(today),weekStart=monday(today),year=today.getFullYear(),view='week',bankPage=0,rewardPage=0;const PAGE_SIZE=4;data.rewards.forEach(r=>{if(!r.id)r.id=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random())});data.theme='pink';data.profile=data.profile||{name:'Нонейм',bio:'',avatar:'',header:'',headerPosition:{x:50,y:50}};data.profile.name=(data.profile.name||'').trim()||'Нонейм';data.profile.header=data.profile.header||'';data.profile.headerPosition=data.profile.headerPosition||{x:50,y:50};data.profile.headerLocked=!!data.profile.headerLocked;data.achievements=data.achievements||{};
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
const toastHost=document.createElement('div');toastHost.className='toast-region';toastHost.setAttribute('role','status');toastHost.setAttribute('aria-live','polite');document.body.append(toastHost);
function showToast(message,type='success'){const item=document.createElement('div');item.className='toast toast-'+type;item.textContent=message;toastHost.append(item);requestAnimationFrame(()=>item.classList.add('visible'));setTimeout(()=>{item.classList.remove('visible');setTimeout(()=>item.remove(),220)},2800)}
function applyTheme(){document.body.dataset.theme='pink';let meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content='#ee83b2';}
applyTheme();
function totals(){let earned=0,done=0;Object.values(data.days).forEach(a=>a.forEach(t=>{if(t.done){earned+=+t.xp||0;done++}}));let spent=data.purchases.reduce((s,p)=>s+(p.cancelled?0:(+p.cost||0)),0);return{earned,spent,done,balance:earned-spent}}
function renderDashboard(){
 const d=parse(iso(today)),tasks=data.days[iso(today)]||[],done=tasks.filter(t=>t.done),earned=totals().earned;
 const date=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 $('todayDate').textContent=date.charAt(0).toUpperCase()+date.slice(1);
 const level=Math.floor(earned/200)+1,progress=earned%200;
 $('levelValue').textContent='Уровень '+level;
 $('levelXp').textContent=progress+' / 200 XP';
 $('levelFill').style.width=(progress/2)+'%';
 const pct=tasks.length?Math.round(done.length/tasks.length*100):0;
 $('dailyCount').textContent=done.length+' / '+tasks.length+' задач';
 $('dailyFill').style.width=pct+'%';
 $('dailyXp').textContent='+'+done.reduce((sum,t)=>sum+(+t.xp||0),0)+' XP';
 $('questCount').textContent=Math.min(done.length,3)+' / 3';
 $('questFill').style.width=(Math.min(done.length,3)/3*100)+'%';
 $('petLevel').textContent=level;
 $('moodOptions').querySelectorAll('[data-mood]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mood===(data.mood||'good'))));
}
data.mood=data.mood||'good';
$('moodOptions').querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{data.mood=b.dataset.mood;save();renderDashboard()});


const ACHIEVEMENTS=[
{id:'first_finish',title:'Первое мур-рр!',condition:'Выполни первое дело.',goal:1,progress:s=>s.done,icon:'first'},
{id:'ten_tasks',title:'Котёнок в делах',condition:'Выполни 10 дел.',goal:10,progress:s=>s.done,icon:'checklist'},
{id:'fifty_tasks',title:'Лапки не знают усталости',condition:'Выполни 50 дел.',goal:50,progress:s=>s.done,icon:'medal'},
{id:'seven_days',title:'Календарный хвостик',condition:'Выполни дела в 7 разных датах.',goal:7,progress:s=>s.days,icon:'calendar'},
{id:'xp_500',title:'Копилка мурчания',condition:'Заработай 500 XP.',goal:500,progress:s=>s.xp,icon:'coin'},
{id:'bank_10',title:'Запасливый кот',condition:'Добавь 10 дел в банк.',goal:10,progress:s=>s.bank,icon:'book'},
{id:'categories_10',title:'Уютный каталог',condition:'Доведи число категорий до 10.',goal:10,progress:s=>s.categories,icon:'flowers'},
{id:'first_purchase',title:'Маленькая радость',condition:'Купи первый приз за XP.',goal:1,progress:s=>s.purchases,icon:'gift'},
{id:'savings_goal',title:'Мечта в лапках',condition:'Выбери цель накопления и собери на неё XP.',goal:1,progress:s=>s.savingsProgress,icon:'heart'},
{id:'five_in_day',title:'Пять дел — не предел',condition:'Выполни 5 дел за один день.',goal:5,progress:s=>s.bestDay,icon:'sun'}
];
const ACHIEVEMENT_ART={
first:{fur:'#fff0e6',accessory:'<path d="M73 83l8 12 14 2-10 9 2 14-14-7-12 7 2-14-10-9 14-2z" fill="#ffe18f" stroke="#bd7b8f" stroke-width="4"/>',prop:'<path d="M195 34l7 17 18 2-14 12 4 18-15-9-16 9 4-18-14-12 18-2z" fill="#ffe18f" stroke="#bd7b8f" stroke-width="4"/>'},
checklist:{fur:'#fff4df',accessory:'<path d="M101 91q-4-28 18-30 10 0 13 12 8-16 22-10 19 8 6 29-20 13-59-1z" fill="#e9a0c0" stroke="#a96c7d" stroke-width="5"/>',prop:'<g transform="rotate(8 200 120)"><rect x="178" y="76" width="54" height="80" rx="8" fill="#fff9fb" stroke="#bd7b8f" stroke-width="5"/><path d="M188 101l7 7 13-16m-20 39l7 7 13-16" fill="none" stroke="#d77fa4" stroke-width="5" stroke-linecap="round"/></g>'},
medal:{fur:'#f6eee9',accessory:'<path d="M89 188q39 25 78 0" fill="none" stroke="#d78baa" stroke-width="9" stroke-linecap="round"/><circle cx="128" cy="205" r="13" fill="#f5d77c" stroke="#a96c7d" stroke-width="4"/>',prop:'<g><path d="M194 34l13 22 25 4-18 18 4 25-24-12-22 12 4-25-18-18 25-4z" fill="#f5d77c" stroke="#bd7b8f" stroke-width="4"/><circle cx="194" cy="77" r="16" fill="#fff0b5" stroke="#bd7b8f" stroke-width="4"/></g>'},
calendar:{fur:'#fff0e3',accessory:'<path d="M79 139q24-22 49 0m0 0q25-22 49 0" fill="none" stroke="#a96c7d" stroke-width="5"/><circle cx="104" cy="142" r="17" fill="none" stroke="#d78baa" stroke-width="5"/><circle cx="152" cy="142" r="17" fill="none" stroke="#d78baa" stroke-width="5"/>',prop:'<g transform="translate(168 38)"><rect width="65" height="62" rx="9" fill="#fff9fb" stroke="#bd7b8f" stroke-width="5"/><path d="M0 18h65M16 0v12M49 0v12" stroke="#bd7b8f" stroke-width="5" stroke-linecap="round"/><path d="M14 34h8m10 0h8m10 0h8M14 48h8m10 0h8" stroke="#e38eae" stroke-width="5" stroke-linecap="round"/></g>'},
coin:{fur:'#fff4df',accessory:'<path d="M92 190q36 25 72 0" fill="none" stroke="#d78baa" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="205" r="15" fill="#f7d878" stroke="#bd7b8f" stroke-width="4"/><path d="M128 195v20" stroke="#fff8df" stroke-width="3"/>',prop:'<g><circle cx="198" cy="74" r="30" fill="#f7d878" stroke="#bd7b8f" stroke-width="5"/><path d="M198 53v42m-12-30c2-9 23-10 25 0 2 8-23 8-24 18-1 11 20 14 26 4" fill="none" stroke="#fff8df" stroke-width="5" stroke-linecap="round"/></g>'},
book:{fur:'#fff0e6',accessory:'<path d="M164 82q-16-18-31-2 0 19 31 28 31-9 31-28-15-16-31 2z" fill="#e995b6" stroke="#a96c7d" stroke-width="5"/><circle cx="164" cy="82" r="7" fill="#fff0b5"/>',prop:'<g transform="rotate(-9 198 120)"><path d="M164 86q20-12 40 0v76q-20-12-40 0zM204 86q20-12 40 0v76q-20-12-40 0z" fill="#f7d7e5" stroke="#bd7b8f" stroke-width="5"/><path d="M204 87v76" stroke="#bd7b8f" stroke-width="4"/></g>'},
flowers:{fur:'#fff1e8',accessory:'<g fill="#f4a9c4" stroke="#bd7b8f" stroke-width="3"><circle cx="87" cy="94" r="10"/><circle cx="105" cy="81" r="10"/><circle cx="128" cy="76" r="10"/><circle cx="151" cy="81" r="10"/><circle cx="169" cy="94" r="10"/></g><circle cx="128" cy="76" r="5" fill="#ffe18f"/>',prop:'<g transform="translate(198 66)"><path d="M0 28v40" stroke="#83aa87" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="13" r="10" fill="#f8b8cc"/><circle cx="-12" cy="0" r="10" fill="#f8b8cc"/><circle cx="12" cy="0" r="10" fill="#f8b8cc"/><circle cx="-12" cy="25" r="10" fill="#f8b8cc"/><circle cx="12" cy="25" r="10" fill="#f8b8cc"/><circle cx="0" cy="13" r="7" fill="#f8dc83"/></g>'},
gift:{fur:'#fff0e7',accessory:'<path d="M128 191c-22-20-40 7 0 34 40-27 22-54 0-34z" fill="#ef9cbb" stroke="#a96c7d" stroke-width="4"/>',prop:'<g transform="translate(176 126)"><rect x="0" y="20" width="66" height="50" rx="8" fill="#ef9cbb" stroke="#bd7b8f" stroke-width="5"/><path d="M33 20v50M-3 20h72" stroke="#fff5f8" stroke-width="7"/><path d="M32 20C-4 15 2-12 19-4c9 4 13 24 13 24M34 20c36-5 30-32 13-24-9 4-13 24-13 24" fill="#f8d8e5" stroke="#bd7b8f" stroke-width="4"/></g>'},
heart:{fur:'#fff0e8',accessory:'<path d="M177 160c-12-11-22 4 0 20 22-16 12-31 0-20z" fill="#f28fb5" stroke="#fff" stroke-width="2"/>',prop:'<path d="M193 119c-25-22-47 9 0 43 47-34 25-65 0-43z" fill="#f28fb5" stroke="#bd7b8f" stroke-width="5"/><path d="M186 132l7 7 13-16" fill="none" stroke="#fff8fb" stroke-width="4" stroke-linecap="round"/>'},
sun:{fur:'#fff4df',accessory:'<g transform="translate(172 91)"><circle r="13" fill="#f7d779" stroke="#bd7b8f" stroke-width="3"/><path d="M0-22v-5M0 22v5M-22 0h-5M22 0h5M-16-16l-4-4M16 16l4 4M16-16l4-4M-16 16l-4 4" stroke="#f2bf6b" stroke-width="4" stroke-linecap="round"/></g>',prop:'<g transform="translate(198 70)"><circle r="25" fill="#f7d779" stroke="#bd7b8f" stroke-width="4"/><path d="M0-43v-10M0 43v10M-43 0h-10M43 0h10M-31-31l-8-8M31 31l8 8M31-31l8-8M-31 31l-8 8" stroke="#f2bf6b" stroke-width="6" stroke-linecap="round"/></g>'}
};
function achievementIcon(icon){
 const a=ACHIEVEMENT_ART[icon]||ACHIEVEMENT_ART.first;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="fur" x2=".8" y2="1"><stop stop-color="'+a.fur+'"/><stop offset="1" stop-color="#e7c5bd"/></linearGradient></defs><path d="M33 66l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2zM218 177l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff7d9" opacity=".9"/>'+a.prop+'<path d="M70 143Q65 111 74 76L112 96Q128 88 144 96L182 76Q191 111 186 143Z" fill="url(#fur)" stroke="#a96c7d" stroke-width="7" stroke-linejoin="round"/><ellipse cx="128" cy="145" rx="65" ry="59" fill="url(#fur)" stroke="#a96c7d" stroke-width="7"/><path d="M89 186Q128 165 167 186Q184 208 163 226H93Q72 208 89 186Z" fill="'+a.fur+'" stroke="#a96c7d" stroke-width="6"/><ellipse cx="128" cy="213" rx="25" ry="13" fill="#fff9f5" stroke="#d6a4a8" stroke-width="3"/><ellipse cx="105" cy="143" rx="9" ry="13" fill="#76566b"/><ellipse cx="151" cy="143" rx="9" ry="13" fill="#76566b"/><circle cx="108" cy="138" r="3.5" fill="#fff"/><circle cx="154" cy="138" r="3.5" fill="#fff"/><path d="M122 160q6-7 12 0l-6 6z" fill="#d985a5"/><path d="M128 166q-8 9-15 1m15-1q8 9 15 1" fill="none" stroke="#a96c7d" stroke-width="3" stroke-linecap="round"/><ellipse cx="89" cy="162" rx="11" ry="6" fill="#f2a4b9" opacity=".65"/><ellipse cx="167" cy="162" rx="11" ry="6" fill="#f2a4b9" opacity=".65"/><path d="M96 195q-11-13-19-2m83 2q11-13 19-2" fill="none" stroke="#a96c7d" stroke-width="5" stroke-linecap="round"/><path d="M128 103q-13-15-26-3" fill="none" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/>'+(a.accessory||'')+'</svg>';
}
const iconData=icon=>'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(achievementIcon(icon));
function achievementStats(){
 const entries=Object.entries(data.days||{}),completed=entries.map(([date,tasks])=>[date,(tasks||[]).filter(t=>t.done)]);
 const doneTasks=completed.flatMap(([,tasks])=>tasks),done=doneTasks.length,activeDays=completed.filter(([,tasks])=>tasks.length).length;
 const bestDay=Math.max(0,...completed.map(([,tasks])=>tasks.length)),selectedReward=(data.rewards||[]).find(r=>r.id===data.savingsRewardId);
 const balance=totals().balance,savingsProgress=selectedReward?Math.min(1,balance/Math.max(1,+selectedReward.cost||1)):0,savingsLabel=selectedReward?Math.min(balance,selectedReward.cost)+' / '+selectedReward.cost+' XP':'Выбери приз в блоке «На что коплю»';
 return{done,days:activeDays,xp:doneTasks.reduce((sum,t)=>sum+(+t.xp||0),0),bank:(data.bank||[]).length,categories:(data.categories||[]).length,purchases:(data.purchases||[]).filter(p=>!p.cancelled).length,bestDay,savingsProgress,savingsLabel};
}
let achievementQueue=[];
function showNextAchievement(){const dialog=$('achievementDialog');if(dialog.open||!achievementQueue.length)return;const a=achievementQueue.shift();$('achievementPopIcon').src=iconData(a.icon);$('achievementPopTitle').textContent=a.title;$('achievementPopCondition').textContent=a.condition;dialog.showModal()}
function checkAchievements(){
 data.achievements=data.achievements||{};const stats=achievementStats(),fresh=[];
 ACHIEVEMENTS.forEach(a=>{if(!data.achievements[a.id]&&a.progress(stats)>=a.goal){data.achievements[a.id]={unlockedAt:iso(new Date())};fresh.push(a)}});
 if(fresh.length){save();achievementQueue.push(...fresh);setTimeout(showNextAchievement,120)}
}
$('achievementClose').onclick=()=>{$('achievementDialog').close();setTimeout(showNextAchievement,180)};
$('achievementDialog').addEventListener('click',e=>{if(e.target===$('achievementDialog')){$('achievementDialog').close();setTimeout(showNextAchievement,180)}});
function renderAchievements(){
 const stats=achievementStats(),unlocked=ACHIEVEMENTS.filter(a=>!!data.achievements?.[a.id]).length;
 $('achievementCount').textContent=unlocked+' / '+ACHIEVEMENTS.length+' открыто';
 $('achievementGrid').innerHTML=ACHIEVEMENTS.map(a=>{
  const record=data.achievements?.[a.id],isOpen=!!record,raw=Math.max(0,a.progress(stats)),progress=Math.min(a.goal,raw),pct=Math.round(progress/a.goal*100);
  const meta=isOpen?'Открыто '+new Date(record.unlockedAt||Date.now()).toLocaleDateString('ru-RU'):a.id==='savings_goal'?stats.savingsLabel:Math.floor(progress)+' / '+a.goal;
  const catIndex=ACHIEVEMENTS.indexOf(a)%8+1;const artSrc=isOpen?iconData(a.icon):'./assets/achievements/locked.svg';return '<article class="achievement-card '+(isOpen?'unlocked':'locked')+'"><div class="achievement-art"><img src="'+artSrc+'" alt="'+(isOpen?'Открытая кошачья иллюстрация':'Силуэт закрытого достижения')+'"></div><div class="achievement-name">'+esc(a.title)+'</div><div class="achievement-condition">'+esc(a.condition)+'</div>'+(isOpen?'<div class="achievement-meta">'+meta+'</div>':'<div class="achievement-track"><span style="width:'+pct+'%"></span></div><div class="achievement-meta">'+meta+'</div>')+'</article>';
 }).join('');
}

function setView(v){view=v;['week','bank','rewards','year','settings','achievements'].forEach(x=>$(x+'View').classList.toggle('hidden',x!==v));document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));render()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
function renderProfile(){ $('profilePreviewName').textContent=data.profile.name||'Нонейм'; $('profileBioPreview').textContent=data.profile.bio||'Пока здесь ничего нет ♡'; if(data.profile.avatar){$('profileAvatar').src=data.profile.avatar;$('profileAvatar').classList.remove('hidden');$('avatarPlaceholder').classList.add('hidden')}else{$('profileAvatar').classList.add('hidden');$('avatarPlaceholder').classList.remove('hidden')}if(data.profile.header){$('profileHeader').style.backgroundImage=`url(\"${data.profile.header}\")`;$('profileHeader').style.setProperty('--header-position',`${data.profile.headerPosition?.x??50}% ${data.profile.headerPosition?.y??50}%`);$('profileHeader').classList.add('has-image');$('profileHeader').classList.toggle('is-locked',data.profile.headerLocked);$('headerHint').classList.add('hidden');$('headerLock').classList.remove('hidden');$('headerLock').textContent=data.profile.headerLocked?'⚙':'✓';$('headerLock').classList.toggle('is-locked',data.profile.headerLocked);$('headerLock').title=data.profile.headerLocked?'Разблокировать и передвинуть обложку':'Зафиксировать положение обложки';$('headerLock').setAttribute('aria-label',$('headerLock').title)}else{$('profileHeader').style.backgroundImage='';$('profileHeader').classList.remove('has-image','is-locked');$('headerHint').classList.remove('hidden');$('headerLock').classList.add('hidden')} }
$('editProfileName').onclick=()=>{let value=prompt('Как тебя называть?',data.profile.name||'Нонейм');if(value===null)return;data.profile.name=value.trim()||'Нонейм';save();renderProfile()};$('editProfileBio').onclick=()=>{let value=prompt('Небольшое описание о себе:',data.profile.bio||'');if(value===null)return;data.profile.bio=value.trim().slice(0,160);save();renderProfile()};
$('avatarFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return alert('Выбери изображение.');if(f.size>2*1024*1024)return alert('Лучше изображение до 2 МБ.');let reader=new FileReader();reader.onload=()=>{let img=new Image();img.onload=()=>{let c=document.createElement('canvas');c.width=320;c.height=320;let ctx=c.getContext('2d'),scale=Math.max(320/img.width,320/img.height),w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(320-w)/2,(320-h)/2,w,h);data.profile.avatar=c.toDataURL('image/jpeg',.82);save();renderProfile()};img.src=reader.result};reader.readAsDataURL(f);e.target.value=''};
$('headerFile').onchange=e=>{let f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return alert('Выбери изображение.');if(f.size>5*1024*1024)return alert('Изображение должно быть до 5 МБ.');let reader=new FileReader();reader.onload=()=>{let img=new Image();img.onload=()=>{let maxW=1600,maxH=1200,scale=Math.min(1,maxW/img.width,maxH/img.height),w=Math.round(img.width*scale),h=Math.round(img.height*scale),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);data.profile.header=c.toDataURL('image/jpeg',.84);data.profile.headerPosition={x:50,y:50};data.profile.headerLocked=false;save();renderProfile()};img.src=reader.result};reader.readAsDataURL(f);e.target.value=''};
const header=$('profileHeader');let headerDrag=null;
header.addEventListener('pointerdown',e=>{if(!data.profile.header||data.profile.headerLocked||e.target.closest('.headerTools'))return;headerDrag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:data.profile.headerPosition?.x??50,startY:data.profile.headerPosition?.y??50};header.setPointerCapture(e.pointerId);header.classList.add('is-dragging');e.preventDefault()});
header.addEventListener('pointermove',e=>{if(!headerDrag||headerDrag.id!==e.pointerId)return;let rect=header.getBoundingClientRect(),dx=e.clientX-headerDrag.x,dy=e.clientY-headerDrag.y;let pos={x:Math.max(0,Math.min(100,headerDrag.startX-dx/Math.max(1,rect.width)*100)),y:Math.max(0,Math.min(100,headerDrag.startY-dy/Math.max(1,rect.height)*100))};data.profile.headerPosition=pos;header.style.setProperty('--header-position',pos.x+'% '+pos.y+'%')});
function finishHeaderDrag(e){if(!headerDrag||headerDrag.id!==e.pointerId)return;headerDrag=null;header.classList.remove('is-dragging');save()}
header.addEventListener('pointerup',finishHeaderDrag);header.addEventListener('pointercancel',finishHeaderDrag);$('headerLock').onclick=()=>{if(!data.profile.header)return;data.profile.headerLocked=!data.profile.headerLocked;save();renderProfile()};
function pagerHTML(page,total,kind){let pages=Math.max(1,Math.ceil(total/PAGE_SIZE));return total>PAGE_SIZE?`<button data-pageprev="${kind}" ${page===0?'disabled':''}>‹</button><span>${page+1} / ${pages}</span><button data-pagenext="${kind}" ${page>=pages-1?'disabled':''}>›</button>`:''}
function bindPager(kind,total){let el=$(kind+'Pager');el.innerHTML=pagerHTML(kind==='bank'?bankPage:rewardPage,total,kind);let prev=el.querySelector('[data-pageprev]'),next=el.querySelector('[data-pagenext]');if(prev)prev.onclick=()=>{if(kind==='bank')bankPage=Math.max(0,bankPage-1);else rewardPage=Math.max(0,rewardPage-1);kind==='bank'?renderBank():renderRewards()};if(next)next.onclick=()=>{if(kind==='bank')bankPage++;else rewardPage++;kind==='bank'?renderBank():renderRewards()}}
function renderWeek(){
 let end=plus(weekStart,6);
 $('weekRange').textContent=weekStart.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+' — '+end.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'});
 $('weekDays').innerHTML=Array.from({length:7},(_,i)=>{
  let d=plus(weekStart,i),k=iso(d),a=data.days[k]||[];
  return `<button class="day ${k===selected?'active':''} ${k===iso(today)?'today':''}" data-day="${k}" aria-label="${d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}">
   <span class="dow">${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'][i]}</span><span class="num">${d.getDate()}</span>${a.length?'<span class="mark"></span>':''}
  </button>`;
 }).join('');
 document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{selected=b.dataset.day;renderWeek()});
 let arr=data.days[selected]||[],completed=arr.filter(t=>t.done),count=completed.length,total=arr.length,xp=completed.reduce((sum,t)=>sum+(+t.xp||0),0),pct=total?Math.round(count/total*100):0;
 $('dateTitle').textContent=parse(selected).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}).toUpperCase();
 $('dateXp').textContent=xp+' XP';
 $('daySummary').innerHTML=`<div class="day-summary-top"><b>${count} из ${total} дел выполнено</b><span>${total-count} осталось · ${xp} XP получено</span></div><div class="progressTrack"><div class="progressFill" style="width:${pct}%"></div></div>`;
 $('taskList').innerHTML=arr.length?arr.map((t,i)=>`<div class="task ${t.done?'done':''}"><input type="checkbox" data-check="${i}" ${t.done?'checked':''} aria-label="Отметить дело выполненным"><span class="taskname">${esc(t.title)}</span><span class="points">+${t.xp} XP</span><button class="btn small icon-action" data-del="${i}" title="Удалить дело" aria-label="Удалить дело">×</button></div>`).join(''):'<div class="muted" style="padding:15px 0">На этот день пока нет дел. Добавь своё или возьми из банка ♡</div>';
 document.querySelectorAll('[data-check]').forEach(x=>x.onchange=()=>{const task=arr[+x.dataset.check];if(!task)return;task.done=x.checked;save();render();if(x.checked)showToast('Дело выполнено · +'+(Number(task.xp)||0)+' XP')});
 document.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{arr.splice(+x.dataset.del,1);if(!arr.length)delete data.days[selected];save();render()});
}
$('prevWeek').onclick=()=>{weekStart=plus(weekStart,-7);selected=iso(weekStart);render()};$('nextWeek').onclick=()=>{weekStart=plus(weekStart,7);selected=iso(weekStart);render()};
$('addTask').onclick=()=>{let title=$('taskName').value.trim(),xp=Math.max(0,Math.floor(+$('taskPoints').value||0));if(!title)return;(data.days[selected]??=[]).push({title,xp,done:false});$('taskName').value='';save();render()};
function renderCategories(){let cats=data.categories; $('categoryItems').innerHTML=cats.map((c,i)=>`<div class="item"><span class="grow">${esc(c)}</span><button class="btn small" data-catdel="${i}">×</button></div>`).join('')||'<div class="muted">Категорий пока нет.</div>';document.querySelectorAll('[data-catdel]').forEach(b=>b.onclick=()=>{if(data.bank.some(x=>x.category===cats[+b.dataset.catdel])){alert('Сначала перемести дела из этой категории.');return}if(confirm('Удалить категорию?')){cats.splice(+b.dataset.catdel,1);save();render()}})}
function renderBank(){
 let cats=data.categories;
 $('bankCategory').innerHTML=cats.map(c=>`<option>${esc(c)}</option>`).join('');
 let filter=$('bankFilter').value||'__all';
 $('bankFilter').innerHTML=`<option value="__all">Все категории</option>`+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
 $('bankFilter').value=filter;
 const query=$('bankSearch').value.trim().toLocaleLowerCase('ru-RU'),sort=$('bankSort').value;
 let shown=data.bank.map((t,i)=>({...t,_i:i})).filter(t=>(filter==='__all'||t.category===filter)&&(!query||String(t.title).toLocaleLowerCase('ru-RU').includes(query)));
 if(sort==='title')shown.sort((a,b)=>String(a.title).localeCompare(String(b.title),'ru'));
 if(sort==='xp-high')shown.sort((a,b)=>(+b.xp||0)-(+a.xp||0));
 if(sort==='xp-low')shown.sort((a,b)=>(+a.xp||0)-(+b.xp||0));
 let bankPages=Math.max(1,Math.ceil(shown.length/PAGE_SIZE));bankPage=Math.min(bankPage,bankPages-1);let pageItems=shown.slice(bankPage*PAGE_SIZE,(bankPage+1)*PAGE_SIZE);
 $('bankItems').innerHTML=pageItems.length?pageItems.map(t=>`<div class="item"><div class="grow"><b>${esc(t.title)}</b><div class="muted">${esc(t.category)} · ${t.xp} XP</div></div><button class="btn small" data-put="${t._i}">В неделю</button><button class="btn small" data-bedit="${t._i}" title="Редактировать" aria-label="Редактировать дело">✎</button><button class="btn small icon-action" data-bdel="${t._i}" title="Удалить" aria-label="Удалить дело">×</button></div>`).join(''):`<div class="muted" style="padding:15px 0">${data.bank.length?'По этому запросу ничего не найдено.':'Банк пока пуст — добавь первое дело.'}</div>`;
 bindPager('bank',shown.length);
 document.querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>{let t=data.bank[+b.dataset.put];(data.days[selected]??=[]).push({title:t.title,xp:t.xp,done:false});save();setView('week')});
 document.querySelectorAll('[data-bedit]').forEach(b=>b.onclick=()=>{let t=data.bank[+b.dataset.bedit];if(!t)return;openEditDialog('Редактировать дело',[{name:'title',label:'Название дела',value:t.title,type:'text',required:true},{name:'xp',label:'Стоимость в XP',value:t.xp,type:'number',min:0},{name:'category',label:'Категория',value:t.category,type:'select',options:data.categories}],values=>{t.title=values.title.trim();t.xp=Math.floor(Number(values.xp));t.category=values.category;save();render()})});
 document.querySelectorAll('[data-bdel]').forEach(b=>b.onclick=()=>{data.bank.splice(+b.dataset.bdel,1);save();render()});
 $('bankFilter').onchange=()=>{bankPage=0;renderBank()};
 $('bankSearch').oninput=()=>{bankPage=0;renderBank()};
 $('bankSort').onchange=()=>{bankPage=0;renderBank()};
}
$('bankAdd').onclick=()=>{let title=$('bankName').value.trim();if(!title)return;data.bank.push({title,xp:Math.max(0,Math.floor(+$('bankXP').value||0)),category:$('bankCategory').value||'Личное'});bankPage=Math.floor((data.bank.length-1)/PAGE_SIZE);$('bankName').value='';save();render()};
$('addCategory').onclick=()=>{let name=$('newCategoryName').value.trim();if(!name)return;if(data.categories.includes(name)){alert('Такая категория уже есть.');return}data.categories.push(name);$('newCategoryName').value='';save();render()};
function renderSavings(){let sel=$('savingsReward'), current=data.savingsRewardId||'';sel.innerHTML='<option value="">Выбери приз...</option>'+data.rewards.map(r=>`<option value="${esc(r.id)}">${esc(r.name)} — ${r.cost} XP</option>`).join('');let r=data.rewards.find(x=>x.id===current),box=$('savingsProgress');if(!r){data.savingsRewardId='';box.innerHTML='Цель пока не выбрана. Нажми «Редактировать», чтобы выбрать приз.';sel.classList.remove('hidden');$('editSavings').textContent='ВЫБРАТЬ ЦЕЛЬ';return}sel.value=current;let bal=totals().balance,left=Math.max(0,r.cost-bal),pct=Math.min(100,Math.round(bal/r.cost*100));box.innerHTML=`<b>${esc(r.name)}</b> · ${r.cost} XP<br>${left?`Осталось накопить <b>${left} XP</b>`:'Цель достигнута! Можно забирать приз ♡'}<div class="progressTrack"><div class="progressFill" style="width:${pct}%"></div></div><span>${pct}% собрано · ${Math.min(bal,r.cost)} / ${r.cost} XP</span>`;sel.classList.add('hidden');$('editSavings').textContent='РЕДАКТИРОВАТЬ';}
$('editSavings').onclick=()=>{let sel=$('savingsReward');if(sel.classList.contains('hidden')){sel.classList.remove('hidden');sel.focus();$('editSavings').textContent='СОХРАНИТЬ'}else{if(sel.value){data.savingsRewardId=sel.value;save()}else if(!data.savingsRewardId){data.savingsRewardId='';save()}renderSavings()}};
$('savingsReward').onchange=()=>{data.savingsRewardId=$('savingsReward').value;save();render()};
function renderRewards(){
 const bal=totals().balance;
 $('rewardBalance').textContent=bal+' XP доступно';
 const rewardPages=Math.max(1,Math.ceil(data.rewards.length/PAGE_SIZE));
 rewardPage=Math.min(rewardPage,rewardPages-1);
 const pageRewards=data.rewards.slice(rewardPage*PAGE_SIZE,(rewardPage+1)*PAGE_SIZE);
 $('rewardItems').innerHTML=data.rewards.length?pageRewards.map((r,j)=>{
  const i=rewardPage*PAGE_SIZE+j,missing=Math.max(0,(+r.cost||0)-bal),affordable=bal>=r.cost;
  return `<article class="reward-card">
   <div class="reward-icon" aria-hidden="true">🎀</div>
   <div class="reward-card-name">${esc(r.name)}</div>
   <div class="reward-cost">${r.cost} XP${r.priceRub>0?` · ${Number(r.priceRub).toLocaleString('ru-RU')} ₽`:''}</div>
   <div class="reward-availability">${affordable?'Можно приобрести ♡':'Не хватает '+missing+' XP'}</div>
   <div class="reward-actions">
    <button class="btn small" data-redit="${i}" title="Редактировать приз" aria-label="Редактировать приз">✎</button>
    <button class="btn small primary" data-buy="${i}" ${affordable?'':'disabled'}>${affordable?'КУПИТЬ':'НЕ ХВАТАЕТ XP'}</button>
    <button class="btn small icon-action" data-rdel="${i}" title="Удалить приз" aria-label="Удалить приз">×</button>
   </div>
  </article>`;
 }).join(''):'<div class="muted reward-empty">Призов пока нет. Создай первую маленькую радость ♡</div>';
 bindPager('reward',data.rewards.length);
 document.querySelectorAll('[data-redit]').forEach(b=>b.onclick=()=>{
  const r=data.rewards[+b.dataset.redit];if(!r)return;
  openEditDialog('Редактировать приз',[{name:'name',label:'Название приза',value:r.name,type:'text',required:true},{name:'cost',label:'Стоимость в XP',value:r.cost,type:'number',min:1},{name:'priceRub',label:'Стоимость в рублях',value:r.priceRub??0,type:'number',min:0}],values=>{
   r.name=values.name.trim();r.cost=Math.floor(Number(values.cost));r.priceRub=Math.round(Number(values.priceRub));save();render();
  });
 });
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
  if(b.dataset.busy)return;
  const r=data.rewards[+b.dataset.buy];if(!r||totals().balance<r.cost)return;
  b.dataset.busy='true';
  if(confirm(`Купить «${r.name}» за ${r.cost} XP?`)){
   if(totals().balance<r.cost)return;
   data.purchases.push({name:r.name,cost:r.cost,priceRub:r.priceRub||0,date:iso(today)});
   save();render();
  }else b.dataset.busy='';
 });
 document.querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>{
  const index=+b.dataset.rdel;if(!data.rewards[index])return;
  if(confirm(`Удалить приз «${data.rewards[index].name}»?`)){data.rewards.splice(index,1);save();render()}
 });
 $('purchaseHistory').innerHTML=data.purchases.length?[...data.purchases].reverse().map((p,i)=>{
  const idx=data.purchases.length-1-i;
  return `<div class="item"><div class="grow">${esc(p.name)}<div class="muted">${p.date||''}${p.priceRub>0?' · '+Number(p.priceRub).toLocaleString('ru-RU')+' ₽':''}${p.cancelled?' · отменена':''}</div></div><span class="muted">${p.cancelled?'возврат':`−${p.cost} XP`}</span>${p.cancelled?'':`<button class="btn small" data-cancelbuy="${idx}">ОТМЕНИТЬ</button>`}</div>`;
 }).join(''):'<div class="muted">Покупок пока нет.</div>';
 document.querySelectorAll('[data-cancelbuy]').forEach(b=>b.onclick=()=>{
  const p=data.purchases[+b.dataset.cancelbuy];if(!p||p.cancelled)return;
  if(confirm(`Отменить покупку «${p.name}» и вернуть ${p.cost} XP?`)){p.cancelled=true;p.cancelledDate=iso(new Date());save();render()}
 });
 renderSavings();
}
$('rewardAdd').onclick=()=>{let name=$('rewardName').value.trim(),cost=Math.max(1,Math.floor(+$('rewardCost').value||1));if(!name)return;let priceRub=Math.max(0,Math.round(+$('rewardRub').value||0));data.rewards.push({id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()),name,cost,priceRub});rewardPage=Math.floor((data.rewards.length-1)/PAGE_SIZE);$('rewardName').value='';$('rewardRub').value='';save();render()};
function renderYear(){
 $('yearLabel').textContent=year;
 const yearEntries=Object.entries(data.days||{}).filter(([key])=>key.startsWith(String(year)));
 const yearTasks=yearEntries.flatMap(([,tasks])=>tasks||[]),yearDone=yearTasks.filter(t=>t.done),activeDays=yearEntries.filter(([,tasks])=>(tasks||[]).some(t=>t.done)).length;
 const yearXP=yearDone.reduce((sum,t)=>sum+(+t.xp||0),0);
 $('yearStats').innerHTML=`<div class="stat"><b>${yearDone.length}</b><span>выполнено дел</span></div><div class="stat"><b>${yearXP}</b><span>получено XP</span></div><div class="stat"><b>${activeDays}</b><span>активных дней</span></div>`;
 $('months').innerHTML=Array.from({length:12},(_,m)=>{
  let first=new Date(year,m,1),off=(first.getDay()+6)%7,n=new Date(year,m+1,0).getDate(),cells=Array(off).fill('<i></i>');
  for(let d=1;d<=n;d++){
   let k=iso(new Date(year,m,d)),tasks=data.days[k]||[],hasDone=tasks.some(t=>t.done);
   cells.push(`<button class="${k===selected?'selected':''} ${hasDone?'has':''} ${k===iso(today)?'today':''}" data-yeardate="${k}" aria-label="${new Date(year,m,d).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}">${d}</button>`);
  }
  return `<div class="month"><div class="monthname">${new Date(year,m,1).toLocaleDateString('ru-RU',{month:'long'}).toUpperCase()}</div><div class="cal">${['П','В','С','Ч','П','С','В'].map(x=>`<span class="cal-weekday">${x}</span>`).join('')}${cells.join('')}</div></div>`;
 }).join('');
 document.querySelectorAll('[data-yeardate]').forEach(b=>b.onclick=()=>{selected=b.dataset.yeardate;weekStart=monday(parse(selected));setView('week')});
}
$('yearPrev').onclick=()=>{year--;renderYear()};$('yearNext').onclick=()=>{year++;renderYear()};


$('loadData').onclick=()=>$('backupFile').click();
$('backupFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let parsed=JSON.parse(await f.text()),incoming=parsed.data||parsed;if(!incoming||typeof incoming!=='object'||!incoming.days||!Array.isArray(incoming.bank)||!Array.isArray(incoming.rewards)||!Array.isArray(incoming.purchases))throw new Error('Файл не похож на резервную копию LIFE RPG или Gothic Planner.');if(confirm('Заменить текущие данные данными из резервной копии? Сначала можно сохранить текущую копию кнопкой «СОХРАНИТЬ».')){data={...data,...incoming};save();render();showToast('Данные восстановлены ♡')}}catch(err){alert('Не удалось загрузить файл: '+err.message)}e.target.value=''};
$('saveData').onclick=()=>{save();let blob=new Blob([JSON.stringify({app:'LIFE RPG',version:1,savedAt:new Date().toISOString(),data},null,2)],{type:'application/json'});let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`life-rpg-backup-${iso(new Date())}.json`;a.click();URL.revokeObjectURL(url);showToast('Резервная копия сохранена ♡')};

function openEditDialog(title,fields,onSave){
 const dialog=$('editDialog'),form=$('editForm'),container=$('editFields');
 $('editDialogTitle').textContent=title;container.innerHTML='';
 fields.forEach(field=>{
  const label=document.createElement('label');label.className='editField';label.textContent=field.label;
  let input;
  if(field.type==='select'){input=document.createElement('select');(field.options||[]).forEach(option=>{let o=document.createElement('option');o.value=option;o.textContent=option;input.append(o)});input.value=field.value||''}
  else{input=document.createElement('input');input.type=field.type||'text';input.value=field.value??'';if(field.min!==undefined)input.min=field.min;if(field.required)input.required=true}
  input.name=field.name;input.className='input';label.append(input);container.append(label);
 });
 form.onsubmit=e=>{e.preventDefault();const values={};for(const field of fields){const input=form.elements.namedItem(field.name);const value=input.value;if(field.required&&!value.trim()){input.focus();return}if(field.type==='number'){const n=Number(value);if(!Number.isFinite(n)||n<(field.min??0)){input.focus();return}}values[field.name]=value}dialog.close();onSave(values)};
 $('editDialogCancel').onclick=()=>dialog.close();
 dialog.showModal();
 const first=container.querySelector('input,select');if(first)first.focus();
}
function render(){applyTheme();checkAchievements();renderDashboard();renderProfile();renderWeek();renderBank();renderCategories();renderRewards();renderSavings();renderYear();renderAchievements();let t=totals();$('balance').textContent=t.balance;$('earned').textContent=t.earned;$('spent').textContent=t.spent;$('done').textContent=t.done}

render();
$('localBackupExport').onclick=()=>$('saveData').click();
$('localBackupImport').onclick=()=>$('loadData').click();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
