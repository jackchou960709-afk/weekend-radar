(()=> {
"use strict";
const $=(s,root=document)=>root.querySelector(s);
const escapeHTML=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const e=escapeHTML;
const page=document.body.dataset.page;
const main=$("#main");
const params=new URLSearchParams(location.search);
const categories=["文創市集","美食市集","藝術展覽","音樂表演","節慶活動","生活體驗"];
const categoryEN={"文創市集":"MARKET","美食市集":"FOOD","藝術展覽":"ART","音樂表演":"MUSIC","節慶活動":"FESTIVAL","生活體驗":"WORKSHOP"};
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const addDays=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=new Date();today.setHours(0,0,0,0);
const saturday=addDays(today,(6-today.getDay()+7)%7===6&&today.getDay()===0?-1:(6-today.getDay()+7)%7);
const eventDate=ev=>addDays(saturday,ev.offset);
const weekday=["日","一","二","三","四","五","六"];
const fmtDate=d=>`${d.getMonth()+1}/${d.getDate()}（${weekday[d.getDay()]}）`;
const fmtPlanDate=key=>{let d=new Date(key+"T12:00:00");return isNaN(d)?key:fmtDate(d)};
const events=(window.WEEKEND_EVENTS||[]).map(ev=>({...ev,date:dayKey(eventDate(ev))}));
const storeKey={saved:"weekend-radar.saved.v1",plans:"weekend-radar.plans.v1"};
let storageError=false;
function read(key){try{let v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return []}}
let saved=read(storeKey.saved).filter(v=>typeof v==="string");
let plans=read(storeKey.plans).filter(v=>v&&typeof v==="object"&&typeof v.id==="string"&&typeof v.title==="string"&&typeof v.date==="string"&&typeof v.time==="string");
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{storageError=true;return false}}
let toastTimer;
function toast(msg){$("#toast").textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").textContent="",3300)}
function persist(key,data,msg){toast(write(key,data)?msg:"瀏覽器無法儲存，這次變更僅保留在目前頁面。")}
const nav=[["home","index.html","首頁"],["explore","explore.html","活動探索"],["saved","saved.html","收藏"],["planner","planner.html","我的行程"]];
function shell(){
 $("#header").innerHTML=`<div class="top"><div class="shell nav"><a class="logo" href="index.html" aria-label="Weekend Radar 首頁">WEEKEND<span>.</span></a><nav aria-label="主要導覽" class="nav-links" id="nav-links">${nav.map(([p,href,label])=>`<a href="${href}" ${p===page?'aria-current="page"':""}>${label}${p==="saved"?' <span id="saved-count"></span>':""}</a>`).join("")}<a href="random.html" ${page==="random"?'aria-current="page"':""}>隨機探索</a></nav><div class="nav-right"><a class="nav-button" href="random.html">↗ 隨機去哪</a><button type="button" class="mobile-toggle" aria-controls="nav-links" aria-expanded="false" aria-label="開啟導覽">☰</button></div></div></div><div class="demo-line"><div class="shell"><span>台中週末指南 / 學生前端專題 · 活動、價格與日期均為模擬資料</span><span>東經 120° / 北緯 24°</span></div></div>`;
 $(".mobile-toggle").addEventListener("click",ev=>{let b=ev.currentTarget;let opened=$(".nav-links").classList.toggle("open");b.setAttribute("aria-expanded",String(opened));b.setAttribute("aria-label",opened?"關閉導覽":"開啟導覽");b.textContent=opened?"×":"☰"});
 $("#footer").innerHTML=`<div class="shell"><div><a class="logo" href="index.html">WEEKEND<span>.</span></a><p>週末去哪 / 台中城市生活指南</p><p>教學模擬網站 · 不提供實際報名或售票 · 圖像為 AI 生成情境示意</p></div><div><a href="explore.html">探索活動 ↗</a><p>收藏及行程僅儲存於此瀏覽器。</p></div></div>`;
 updateCount();
}
function updateCount(){let count=$("#saved-count");if(count)count.textContent=saved.length?`(${saved.length})`:""}
function media(ev){return `<div class="photo" data-photo="${ev.photo}" aria-hidden="true"></div>`}
function card(ev){let isSaved=saved.includes(ev.id),url="event.html?id="+encodeURIComponent(ev.id);return `<article class="event-card"><a class="media" href="${url}" aria-label="查看 ${e(ev.title)}">${media(ev)}</a><button type="button" class="heart ${isSaved?"active":""}" data-save="${e(ev.id)}" aria-pressed="${isSaved}" aria-label="${isSaved?"取消收藏":"收藏"} ${e(ev.title)}">${isSaved?"♥":"♡"}</button><div class="event-info"><div class="event-topline"><strong>${e(categoryEN[ev.category])} / ${e(ev.category)}</strong><span>${e(fmtDate(eventDate(ev)))}</span></div><h3><a href="${url}">${e(ev.title)}</a></h3><div class="event-meta"><span>⌖ ${e(ev.district)}</span><span>${e(ev.price)}</span><span>${e(ev.startTime)}–${e(ev.endTime)}</span></div><p class="event-description">${e(ev.summary)}</p></div></article>`}
function empty(title,desc,href,label){return `<div class="empty"><h2>${e(title)}</h2><p>${e(desc)}</p>${href?`<a class="button dark" href="${href}">${e(label)}</a>`:""}</div>`}
function pageHead(en,zh,desc){return `<div class="page-head"><div class="tagline">TAICHUNG / ${e(zh)}</div><h1>${e(en)}<span>.</span></h1><p>${e(desc)}</p></div>`}
function getEvent(id){return events.find(ev=>ev.id===id)}
function syncSaveButtons(){document.querySelectorAll("[data-save]").forEach(b=>{let ev=getEvent(b.dataset.save);if(!ev)return;let isSaved=saved.includes(ev.id);b.classList.toggle("active",isSaved);b.setAttribute("aria-pressed",String(isSaved));b.setAttribute("aria-label",(isSaved?"取消收藏 ":"收藏 ")+ev.title);b.textContent=b.classList.contains("heart")?(isSaved?"♥":"♡"):(isSaved?"♥ 已收藏":"♡ 加入收藏")});updateCount()}
function toggleSave(id){let ev=getEvent(id);if(!ev)return;let has=saved.includes(id);saved=has?saved.filter(x=>x!==id):[...saved,id];persist(storeKey.saved,saved,has?"已取消收藏":"已加入收藏");if(page==="saved")renderSaved();syncSaveButtons()}
document.addEventListener("click",event=>{let b=event.target.closest("[data-save]");if(b)toggleSave(b.dataset.save)});
function renderHome(){
 let feature=events[0];
 main.innerHTML=`<section class="hero"><div><div class="tagline">TAICHUNG / WEEKEND GUIDE</div><h1>WEEK<br>END<span>.</span></h1><h2>這個週末，去點不一樣的地方。</h2><p>從獨立市集到城市展覽，找到值得出門的理由。探索、收藏，把喜歡的地方排進週末。</p><form class="searchbar" action="explore.html"><label class="visually-hidden" for="hero-search">搜尋活動</label><input id="hero-search" name="q" placeholder="搜尋活動、市集、展覽"><button type="submit">搜尋 ↗</button></form><div class="hero-actions"><a class="button small" href="random.html">↻ 隨機推薦</a><a class="button small" href="planner.html">建立行程</a></div></div><div class="hero-picture"><a class="media" href="event.html?id=${feature.id}" aria-label="查看本週推薦 ${e(feature.title)}">${media(feature)}</a><div class="captionbar"><span>本週推薦 / ${e(feature.title)}</span><span>${e(fmtDate(eventDate(feature)))} ↗</span></div></div></section><section class="section"><div class="section-head"><div><div class="tagline">UPCOMING EVENTS</div><h2>城市正在發生</h2><p>本週末 ${e(fmtDate(saturday))} — ${e(fmtDate(addDays(saturday,1)))} · 含近期模擬活動</p></div><a href="explore.html">查看全部 ↗</a></div><div class="category-list" aria-label="活動分類"><a href="explore.html">全部活動</a>${categories.map(x=>`<a href="explore.html?category=${encodeURIComponent(x)}">${e(x)}</a>`).join("")}</div><div class="event-grid">${events.slice(0,6).map(card).join("")}</div></section>`;
}
function opts(values,selected,all){return `<option value="">${e(all)}</option>`+values.map(v=>`<option value="${e(v)}" ${selected===v?"selected":""}>${e(v)}</option>`).join("")}
const districts=[...new Set(events.map(ev=>ev.district))].sort();
function criteria(form){return Object.fromEntries(new FormData(form))}
function matches(ev,filters){
 const q=(filters.q||"").trim().toLowerCase();
 if(q&&!([ev.title,ev.category,ev.district,ev.summary,ev.location,ev.description].join(" ").toLowerCase().includes(q)))return false;
 if(filters.category&&ev.category!==filters.category)return false;
 if(filters.district&&ev.district!==filters.district)return false;
 if(filters.when==="weekend"&&!(ev.date>=dayKey(saturday)&&ev.date<=dayKey(addDays(saturday,1))))return false;
 if(filters.when==="week"&&!(ev.date>=dayKey(today)&&ev.date<=dayKey(addDays(today,6))))return false;
 if(filters.when==="month"&&!(ev.date>=dayKey(today)&&ev.date<=dayKey(addDays(today,29))))return false;
 if(filters.price==="free"&&!ev.price.startsWith("免費"))return false;
 if(filters.price==="paid"&&ev.price.startsWith("免費"))return false;
 return true;
}
function whenOptions(){return '<option value="">全部日期</option><option value="weekend">本週末</option><option value="week">未來 7 天</option><option value="month">未來 30 天</option>'}
function renderExplore(){
 main.innerHTML=pageHead("EXPLORE","探索活動","按分類、地區與時間，找到你的下一站。")+ `<form id="filter" class="filter-panel"><label class="field">關鍵字<input name="q" value="${e(params.get("q")||"")}" placeholder="搜尋市集、美食、地點"></label><label class="field">活動分類<select name="category">${opts(categories,params.get("category"),"全部分類")}</select></label><label class="field">地區<select name="district">${opts(districts,params.get("district"),"全部地區")}</select></label><label class="field">日期<select name="when">${whenOptions()}</select></label><button type="reset" class="button">清除篩選</button></form><div class="results-line"><span id="result-count" role="status"></span><label>排序 <select id="sort" aria-label="排序方式"><option value="soon">日期由近到遠</option><option value="late">日期由遠到近</option><option value="name">名稱</option></select></label></div><div id="explore-grid" class="event-grid"></div>`;
 const form=$("#filter"),grid=$("#explore-grid");
 if(["weekend","week","month"].includes(params.get("when")))form.elements.when.value=params.get("when");
 function update(){let list=events.filter(ev=>matches(ev,criteria(form)));let sort=$("#sort").value;list.sort((a,b)=>sort==="name"?a.title.localeCompare(b.title,"zh-Hant"):sort==="late"?b.date.localeCompare(a.date):a.date.localeCompare(b.date));$("#result-count").textContent=`共 ${list.length} 筆模擬活動`;grid.innerHTML=list.length?list.map(card).join(""):empty("沒有符合的活動","試試其他關鍵字或清除篩選。")}
 form.addEventListener("input",update);form.addEventListener("change",update);form.addEventListener("submit",ev=>{ev.preventDefault();update()});form.addEventListener("reset",ev=>{ev.preventDefault();[...form.elements].forEach(input=>{if(input.name)input.value=""});$("#sort").value="soon";update()});$("#sort").addEventListener("change",update);update();
}
function renderSaved(){
 let list=events.filter(ev=>saved.includes(ev.id));
 main.innerHTML=pageHead("SAVED","我的收藏","把想去的地方留在自己的週末清單。")+`<div class="section"><div class="section-head"><h2>${list.length} 個想去的地方</h2><a href="explore.html">繼續探索 ↗</a></div><div class="event-grid">${list.length?list.map(card).join(""):empty("還沒有收藏","在活動卡片按下愛心，就能在這裡找到。","explore.html","探索活動")}</div></div>`;
}
function renderEvent(){
 let ev=getEvent(params.get("id"));
 if(!ev){main.innerHTML=pageHead("NOT FOUND","活動不存在","此活動網址可能有誤。")+empty("找不到這個活動","請回到探索頁重新選擇。","explore.html","回到探索");return}
 let map="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(ev.location.replace("周邊（模擬）","").replace("（模擬）","")+" 台中");
 document.title=ev.title+" | Weekend Radar";
 main.innerHTML=`<a class="backlink" href="explore.html">← 返回活動探索</a><article class="detail"><div><div class="media" role="img" aria-label="${e(ev.category)} 情境示意">${media(ev)}</div><div class="captionbar"><span>情境示意 / AI 生成</span><span>TAICHUNG, TW</span></div></div><div><div class="tagline">${e(categoryEN[ev.category])} / ${e(ev.category)} · 模擬活動</div><h1>${e(ev.title)}</h1><p class="long">${e(ev.description)}</p><dl><div><dt>活動日期</dt><dd>${e(ev.date)} ${e(fmtDate(eventDate(ev)))}</dd></div><div><dt>活動時間</dt><dd>${e(ev.startTime)}–${e(ev.endTime)}</dd></div><div><dt>地區</dt><dd>台中市 ${e(ev.district)}</dd></div><div><dt>地點</dt><dd>${e(ev.location)}</dd></div><div><dt>費用</dt><dd>${e(ev.price)}（模擬）</dd></div></dl><div class="actions"><a class="button orange" href="planner.html?event=${encodeURIComponent(ev.id)}">＋ 加入行程</a><button class="button" type="button" data-save="${ev.id}">♡ 加入收藏</button><a class="button" href="${e(map)}" target="_blank" rel="noopener noreferrer">地圖 ↗</a></div><p class="notice">此為模擬活動，日期、費用及地點不是正式公告。地圖僅搜尋參考地區，請勿據此出發。</p></div></article><section class="section"><div class="section-head"><h2>你也可能喜歡</h2><a href="explore.html">探索更多 ↗</a></div><div class="event-grid">${events.filter(x=>x.id!==ev.id).sort((a,b)=>Number(b.category===ev.category)-Number(a.category===ev.category)).slice(0,3).map(card).join("")}</div></section>`;
 syncSaveButtons()
}
function planID(){return globalThis.crypto?.randomUUID?.()||"plan-"+Date.now()+"-"+Math.random().toString(36).slice(2)}
function renderPlanner(){
 const pre=getEvent(params.get("event"));
 main.innerHTML=pageHead("PLANNER","週末行程","替自己留一點出門的時間。")+`<div class="planner-layout"><section class="planner-form"><h2 id="plan-title">新增行程</h2><form id="plan-form"><input type="hidden" name="id"><label class="field">活動名稱 <input name="title" required maxlength="80" placeholder="例如：週末逛市集" value="${e(pre?.title||"")}"></label><label class="field">日期 <input type="date" name="date" required value="${e(pre?.date||dayKey(today))}"></label><label class="field">時間 <input type="time" name="time" required value="${e(pre?.startTime||"10:00")}"></label><label class="field">地點 <input name="location" maxlength="120" placeholder="選填" value="${e(pre?.location||"")}"></label><label class="field">備註 <textarea name="note" rows="3" maxlength="300" placeholder="想記下的事情"></textarea></label><button type="submit" class="button dark" id="plan-submit">＋ 新增行程</button><button type="button" class="button" id="cancel-edit" hidden>取消編輯</button></form><p class="notice">資料儲存在目前使用的瀏覽器，不會自動同步，也不會寄送提醒。</p></section><section><div class="section-head"><h2>我的週末</h2><span id="plan-count"></span></div><div id="plan-list" class="plan-list"></div></section></div>`;
 const form=$("#plan-form");const list=$("#plan-list");
 function update(){let ordered=[...plans].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));$("#plan-count").textContent=ordered.length+" 筆行程";list.innerHTML=ordered.length?ordered.map(p=>`<article class="plan"><div class="plan-date">${e(fmtPlanDate(p.date))}<small>${e(p.date.slice(0,4))} · ${e(p.time)}</small></div><div><h3>${e(p.title)}</h3><p>${e(p.location||"未填地點")}</p>${p.note?`<p>${e(p.note)}</p>`:""}</div><div class="actions"><button type="button" class="button small" data-edit="${e(p.id)}">編輯</button><button type="button" class="button small danger" data-delete="${e(p.id)}">刪除</button></div></article>`).join(""):empty("還沒有行程","可以從探索頁加入活動，也可以自行新增。","explore.html","探索活動")}
 function clear(){form.reset();form.elements.id.value="";form.elements.title.value="";form.elements.location.value="";form.elements.note.value="";form.elements.date.value=dayKey(today);form.elements.time.value="10:00";$("#plan-title").textContent="新增行程";$("#plan-submit").textContent="＋ 新增行程";$("#cancel-edit").hidden=true}
 form.addEventListener("submit",ev=>{ev.preventDefault();let data=criteria(form);if(!data.title.trim()){toast("請輸入活動名稱");form.elements.title.focus();return}let editing=Boolean(data.id);let p={id:data.id||planID(),title:data.title.trim(),date:data.date,time:data.time,location:data.location.trim(),note:data.note.trim()};plans=editing?plans.map(x=>x.id===p.id?p:x):[...plans,p];persist(storeKey.plans,plans,editing?"行程已更新":"行程已新增");clear();update()});
 $("#cancel-edit").addEventListener("click",clear);
 list.addEventListener("click",ev=>{let b=ev.target.closest("[data-edit],[data-delete]");if(!b)return;if(b.dataset.edit){let p=plans.find(x=>x.id===b.dataset.edit);if(!p)return;for(let key of ["id","title","date","time","location","note"])form.elements[key].value=p[key]||"";$("#plan-title").textContent="編輯行程";$("#plan-submit").textContent="儲存修改";$("#cancel-edit").hidden=false;form.elements.title.focus()}else if(b.dataset.delete&&confirm("確定刪除這筆行程？")){plans=plans.filter(x=>x.id!==b.dataset.delete);if(form.elements.id.value===b.dataset.delete)clear();persist(storeKey.plans,plans,"行程已刪除");update()}});
 update()
}
function renderRandom(){
 main.innerHTML=pageHead("RANDOM","隨機探索","如果不知道去哪，就讓週末幫你做決定。")+`<div class="random-layout"><section class="planner-form"><h2>選擇條件</h2><form id="random-form"><label class="field">活動分類<select name="category">${opts(categories,"","全部分類")}</select></label><label class="field">地區<select name="district">${opts(districts,"","全部地區")}</select></label><label class="field">日期<select name="when">${whenOptions()}</select></label><label class="field">費用<select name="price"><option value="">不限</option><option value="free">免費／免費入場</option><option value="paid">付費</option></select></label><button type="submit" class="button orange">↻ 隨機推薦</button></form><p id="random-count" class="notice"></p></section><section class="random-result" id="random-result" aria-live="polite">${empty("今天去哪裡？","選好條件，按下隨機推薦，探索新的週末。")}</section></div>`;
 const form=$("#random-form"),result=$("#random-result");let lastID="";
 function candidates(){return events.filter(ev=>matches(ev,criteria(form)))}
 function update(){let n=candidates().length;$("#random-count").textContent="符合條件 "+n+" 筆模擬活動";form.querySelector("button").disabled=n===0}
 form.addEventListener("change",()=>{update();result.innerHTML=candidates().length?empty("已更新篩選","按下隨機推薦查看新的結果。"):empty("沒有符合條件的活動","試試其他分類、地區或日期。")});
 form.addEventListener("submit",ev=>{ev.preventDefault();let list=candidates();if(!list.length)return;if(list.length>1)list=list.filter(x=>x.id!==lastID);let selected=list[Math.floor(Math.random()*list.length)];lastID=selected.id;result.innerHTML=`<div class="section-head"><div><div class="tagline">YOUR NEXT STOP</div><h2>就去這裡吧！</h2></div></div>${card(selected)}<div class="actions"><a class="button dark" href="event.html?id=${selected.id}">查看活動 ↗</a><a class="button" href="planner.html?event=${selected.id}">＋ 加入行程</a></div>`;syncSaveButtons()});update()
}
shell();
const renderers={home:renderHome,explore:renderExplore,event:renderEvent,saved:renderSaved,planner:renderPlanner,random:renderRandom};
(renderers[page]||renderHome)();
window.addEventListener("storage",ev=>{if(ev.key===storeKey.saved){saved=read(storeKey.saved);if(page==="saved")renderSaved();syncSaveButtons()}if(ev.key===storeKey.plans&&page==="planner"){plans=read(storeKey.plans);renderPlanner()}});
})();
