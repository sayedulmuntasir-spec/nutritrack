(() => {
"use strict";
const foods = [
 {name:"Boiled egg",aliases:["boiled egg","egg boiled","shiddho dim","siddho dim"],cat:"Protein",kcal:78,p:6.3,c:.6,f:5.3,fi:0,serving:1,unit:"piece"},
 {name:"Chicken boti kebab",aliases:["chicken boti kebab","chicken boti kabab","boti kabab","boti kebab"],cat:"Protein",kcal:180,p:20,c:3,f:9,fi:0,serving:1,unit:"piece"},
 {name:"Fried egg",aliases:["fried egg"],cat:"Protein",kcal:90,p:6.3,c:.4,f:7,fi:0,serving:1,unit:"piece"},
 {name:"Cooked rice",aliases:["rice","cooked rice","bhat"],cat:"Carbs",kcal:130,p:2.7,c:28.2,f:.3,fi:.4,serving:100,unit:"g"},
 {name:"Atta roti",aliases:["roti","atta roti"],cat:"Carbs",kcal:110,p:3.5,c:20,f:2,fi:3,serving:1,unit:"piece"},
 {name:"Paratha",aliases:["paratha"],cat:"Carbs",kcal:260,p:5,c:36,f:11,fi:2,serving:1,unit:"piece"},
 {name:"Banana",aliases:["banana","kola"],cat:"Fruit",kcal:105,p:1.3,c:27,f:.4,fi:3.1,serving:1,unit:"medium"},
 {name:"Cauliflower bhaji",aliases:["cauliflower bhaji","fulkopi bhaji"],cat:"Vegetable",kcal:95,p:2.5,c:8,f:6,fi:3,serving:100,unit:"g"},
 {name:"Potato bhorta",aliases:["alu bhorta","aloo bhorta"],cat:"Vegetable",kcal:145,p:2.2,c:20,f:7,fi:2.5,serving:100,unit:"g"},
 {name:"Cooked chicken",aliases:["chicken","cooked chicken","murgi"],cat:"Protein",kcal:190,p:27,c:0,f:8,fi:0,serving:100,unit:"g"},
 {name:"Cooked beef",aliases:["beef","cooked beef","gorur mangsho"],cat:"Protein",kcal:250,p:26,c:0,f:16,fi:0,serving:100,unit:"g"},
 {name:"Fish curry",aliases:["fish","fish curry","mach"],cat:"Protein",kcal:160,p:20,c:3,f:8,fi:.2,serving:100,unit:"g"},
 {name:"Dal",aliases:["dal","lentil"],cat:"Protein",kcal:116,p:9,c:20,f:.4,fi:8,serving:100,unit:"g"},
 {name:"Omelette",aliases:["omelette","omelet","dim bhaji"],cat:"Protein",kcal:120,p:7,c:2,f:9,fi:.2,serving:1,unit:"piece"},
 {name:"Instant noodles",aliases:["noodles","instant noodles","mr noodles"],cat:"Carbs",kcal:380,p:8,c:52,f:16,fi:2,serving:1,unit:"packet"},
 {name:"Bread",aliases:["bread"],cat:"Carbs",kcal:79,p:2.7,c:14,f:1,fi:.8,serving:1,unit:"slice"},
 {name:"Apple",aliases:["apple"],cat:"Fruit",kcal:95,p:.5,c:25,f:.3,fi:4.4,serving:1,unit:"medium"},
 {name:"Milk",aliases:["milk"],cat:"Dairy",kcal:149,p:7.7,c:11.7,f:8,fi:0,serving:250,unit:"ml"},
 {name:"Beef biryani",aliases:["biryani","beef biryani"],cat:"Meal",kcal:220,p:8,c:28,f:8,fi:1,serving:100,unit:"g"}
];
try { const saved = JSON.parse(localStorage.getItem("nutritrack_custom_foods") || "[]"); saved.forEach(f => { if (f && f.name && !foods.some(x => x.name === f.name)) foods.push(f); }); } catch (_) {}
const $ = id => document.getElementById(id);
let selected = null, log = [];
const norm = s => String(s||"").toLowerCase().trim().replace(/\s+/g," ");
const fmt = n => (Math.round((n + Number.EPSILON)*10)/10).toString();
function matches(q){const n=norm(q);if(!n)return [];return foods.filter(f=>norm(f.name).includes(n)||f.aliases.some(a=>norm(a).includes(n))).slice(0,8);}
function values(food,qty,unit){
 const factor = unit==="g" ? qty/100 : qty/food.serving;
 return {kcal:food.kcal*factor,p:food.p*factor,c:food.c*factor,f:food.f*factor,fi:food.fi*factor};
}
function renderSuggestions(){
 const q=$("foodSearch").value, box=$("suggestions"), found=matches(q);
 box.innerHTML="";
 if(!q.trim()||!found.length){box.hidden=true;return;}
 found.forEach(food=>{
  const b=document.createElement("button");b.type="button";b.className="suggestion";
  b.innerHTML=`${food.name}<small>${food.cat} · ${food.kcal} kcal / ${food.serving} ${food.unit}</small>`;
  b.addEventListener("click",()=>choose(food));box.appendChild(b);
 });
 box.hidden=false;
}
function choose(food){
 selected=food;$("foodSearch").value=food.name;$("suggestions").hidden=true;
 $("selectedFood").textContent=`Selected: ${food.name} · ${food.kcal} kcal per ${food.serving} ${food.unit}`;
 $("quantity").value=food.serving;$("unit").value="serving";$("unit").options[0].textContent=food.unit;
 $("addFood").disabled=false;updatePreview();
}
function updatePreview(){
 if(!selected){$("preview").textContent="Select a food to see its nutrition estimate.";return;}
 const v=values(selected,Number($("quantity").value)||0,$("unit").value);
 $("preview").textContent=`Estimated: ${fmt(v.kcal)} kcal · Protein ${fmt(v.p)}g · Carbs ${fmt(v.c)}g · Fat ${fmt(v.f)}g · Fiber ${fmt(v.fi)}g`;
}
function totals(){return log.reduce((a,x)=>{for(const k of ["kcal","p","c","f","fi"])a[k]+=x[k];return a;},{kcal:0,p:0,c:0,f:0,fi:0});}
function render(){
 const t=totals();$("totalCalories").textContent=Math.round(t.kcal);$("totalProtein").textContent=fmt(t.p)+" g";$("totalCarbs").textContent=fmt(t.c)+" g";$("totalFat").textContent=fmt(t.f)+" g";$("totalFiber").textContent=fmt(t.fi)+" g";
 $("calorieBar").style.width=Math.min(100,t.kcal/2200*100)+"%";$("foodLog").innerHTML="";
 if(!log.length){$("foodLog").innerHTML='<div class="empty">No food added yet. Start by adding your first meal.</div>';return;}
 log.forEach((x,i)=>{const row=document.createElement("div");row.className="food-item";const left=document.createElement("div");left.innerHTML=`<strong>${x.name}</strong><small>${fmt(x.qty)} ${x.unit} · P ${fmt(x.p)}g · C ${fmt(x.c)}g · F ${fmt(x.f)}g</small>`;const right=document.createElement("div");right.className="food-right";right.innerHTML=`<b>${Math.round(x.kcal)} kcal</b>`;const del=document.createElement("button");del.className="remove";del.textContent="×";del.setAttribute("aria-label","Remove "+x.name);del.onclick=()=>{log.splice(i,1);render();};right.appendChild(del);row.append(left,right);$("foodLog").appendChild(row);});
}
$("foodSearch").addEventListener("input",()=>{selected=null;$("addFood").disabled=true;$("selectedFood").textContent="Choose a food from the suggestions.";$("unit").options[0].textContent="serving";renderSuggestions();updatePreview();});
$("quantity").addEventListener("input",updatePreview);$("unit").addEventListener("change",updatePreview);
$("addFood").addEventListener("click",()=>{
 if(!selected)return;const qty=Number($("quantity").value);if(!Number.isFinite(qty)||qty<=0){alert("Enter a quantity greater than zero.");return;}
 const unit=$("unit").value,v=values(selected,qty,unit);
 log.push({name:selected.name,qty,unit:unit==="g"?"g":selected.unit,...v});
 $("foodSearch").value="";selected=null;$("addFood").disabled=true;$("selectedFood").textContent="Food added. Choose another food."; $("preview").textContent="Select a food to see its nutrition estimate.";render();
});
$("clearDay").addEventListener("click",()=>{if(confirm("Clear all foods from today's log?")){log=[];render();}});
$("saveCustom").addEventListener("click",()=>{
 const name=$("customName").value.trim(), unit=$("customUnit").value.trim()||"serving";
 const kcal=Number($("customCalories").value), p=Number($("customProtein").value), c=Number($("customCarbs").value), f=Number($("customFat").value), fi=Number($("customFiber").value||0);
 if(!name){alert("Enter a food name.");return;}
 if($("customCalories").value.trim()==="" || [kcal,p,c,f,fi].some(v=>!Number.isFinite(v)||v<0)){alert("Enter valid nutrition values (zero or more).");return;}
 const food={name,aliases:[name.toLowerCase()],cat:"Custom",kcal,p,c,f,fi,serving:1,unit};
 const existing=foods.findIndex(x=>norm(x.name)===norm(name)); if(existing>=0)foods.splice(existing,1);
 foods.push(food);
 try { const saved=JSON.parse(localStorage.getItem("nutritrack_custom_foods")||"[]"); const next=saved.filter(x=>norm(x.name)!==norm(name)); next.push(food); localStorage.setItem("nutritrack_custom_foods",JSON.stringify(next)); } catch(_){}
 choose(food);
 $("customName").value="";["customCalories","customProtein","customCarbs","customFat","customFiber"].forEach(id=>$(id).value="");$("customUnit").value="serving";
});
$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
$("goalLabel").textContent="2,200";render();
})();