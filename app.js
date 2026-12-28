const $=id=>document.getElementById(id);
const today=()=>new Date().toLocaleDateString('en-CA');
const storeKey='nutritrack_v1';
let db=JSON.parse(localStorage.getItem(storeKey)||'{"goal":2500,"days":{}}');
function save(){localStorage.setItem(storeKey,JSON.stringify(db))}
function dayData(){return db.days[today()]||(db.days[today()]=[])}
function fmt(n){return Math.round(n*10)/10}
function render(){
 const meals=dayData(),sum=k=>meals.reduce((a,x)=>a+(Number(x[k])||0),0);
 const cal=sum('cal'),goal=db.goal||2500,pct=Math.min(100,Math.round(cal/goal*100));
 $('todayLabel').textContent=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 $('totalCal').textContent=Math.round(cal).toLocaleString();$('goalLabel').textContent=goal.toLocaleString();
 $('progressPct').textContent=pct+'%';$('progressBar').style.width=pct+'%';
 $('ring').style.background=`conic-gradient(var(--green) ${pct*3.6}deg,#26382e 0deg)`;
 $('totalProtein').textContent=fmt(sum('protein'));$('totalCarbs').textContent=fmt(sum('carbs'));$('totalFat').textContent=fmt(sum('fat'));$('totalFiber').textContent=fmt(sum('fiber'));
 const list=$('mealList');list.innerHTML='';
 if(!meals.length){list.innerHTML='<div class="empty">আজ এখনো কোনো খাবার যোগ করা হয়নি। নিচের ফর্ম থেকে শুরু করো।</div>'}
 meals.forEach((m,i)=>{const el=document.createElement('article');el.className='meal';el.innerHTML=`<div class="meal-top"><div><div class="meal-type">${esc(m.type)}</div><div class="meal-name">${esc(m.name)}</div><div class="meal-desc">${esc(m.portion||'')}</div></div><div class="meal-cal">${fmt(m.cal)} kcal</div></div><div class="meal-bottom"><span>P ${fmt(m.protein)}g · C ${fmt(m.carbs)}g · F ${fmt(m.fat)}g · Fiber ${fmt(m.fiber)}g</span><button class="delete" data-del="${i}">মুছুন</button></div>`;list.appendChild(el)});
 list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('এই খাবারটি মুছে ফেলবে?')){dayData().splice(Number(b.dataset.del),1);save();render()}});
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('foodForm').addEventListener('submit',e=>{e.preventDefault();const m={name:$('foodName').value.trim(),type:$('mealType').value,portion:$('portion').value.trim(),cal:+$('cal').value,protein:+$('protein').value,carbs:+$('carbs').value,fat:+$('fat').value,fiber:+$('fiber').value};if(!m.name)return;dayData().push(m);save();e.target.reset();$('protein').value=$('carbs').value=$('fat').value=$('fiber').value=0;render();window.scrollTo({top:0,behavior:'smooth'})});
$('goalBtn').onclick=()=>{$('goalInput').value=db.goal||2500;$('goalDialog').showModal()};
$('goalForm').onsubmit=e=>{if(e.submitter&&e.submitter.id==='saveGoal'){e.preventDefault();db.goal=Math.max(500,+$('goalInput').value||2500);save();$('goalDialog').close();render()}};
$('historyBtn').onclick=()=>{const box=$('history');box.classList.toggle('hidden');if(!box.classList.contains('hidden')){const dates=Object.keys(db.days).filter(d=>d!==today()).sort().reverse().slice(0,14);box.innerHTML=dates.length?dates.map(d=>{const a=db.days[d],c=a.reduce((s,x)=>s+(+x.cal||0),0);return `<div class="history-row"><span>${d}</span><b>${Math.round(c)} kcal</b></div>`}).join(''):'<span class="muted">আগের দিনের কোনো হিসাব নেই।</span>'}};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();