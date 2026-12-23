const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-GB'),now=new Date(),iso=d=>d.toISOString().slice(0,10),today=iso(new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())))
let data={birth:'1990-01-01',age:90,events:[]}
try{data=JSON.parse(localStorage.foxCalendar)||data}catch{}
$('app').innerHTML=`<section class="tray"><label>Date of birth<input type="date" id="dob" min="1900-01-01" max="${today}" value="${data.birth}"></label><label>Show until age <input id="age" type="number" min="1" max="130" value="${data.age}"></label><button id="reset">Reset</button></section>
<section class="row" id="metrics"></section><section class="row"><small>One square per week · 52 per row</small><small class="accent">◆ Milestones</small></section>
<section id="sheet"><canvas id="art" width="1200" aria-label="Calendar of your weeks"></canvas><div><h2 id="which"></h2><p id="dates"></p><div id="story"></div><form id="add"><label>Add your own milestone<input id="title" placeholder="Moved to London" maxlength="50" required></label><label>Date<input id="date" type="date" required></label><button class="go">Mark week</button></form><p style="margin-top:12px;font-size:13px">Saved in this browser only. The end age is yours to choose.</p></div></section>`
document.head.insertAdjacentHTML('beforeend','<style>#sheet{display:grid;grid-template-columns:1fr 32%;gap:24px;align-items:start}#sheet>div{position:sticky;top:12px}#art{touch-action:pan-y;cursor:crosshair;border-radius:0}#story div{margin:12px 0;border-left:3px solid var(--pop);padding-left:10px}#add{display:grid;gap:10px;margin-top:20px}#story button{padding:3px 8px;font-size:12px;margin-left:7px}@media(max-width:700px){#sheet{display:flex;flex-direction:column}#sheet>div{position:static;width:100%}#metrics small{font-size:10px}}</style>')
const c=$('art'),ctx=c.getContext('2d'),week=604800000,hist=[['1969-07-20','Moon landing'],['1989-11-09','Berlin Wall falls'],['1991-08-06','World Wide Web goes public'],['2007-06-29','First iPhone goes on sale'],['2012-08-06','Curiosity lands on Mars'],['2022-11-30','ChatGPT launches']].map(([date,title])=>({date,title}))
let sel,all,start,total,current
const index=date=>Math.floor((Date.parse(date)-start)/week)
function paint(){
 start=Date.parse(data.birth);const end=new Date(start);end.setUTCFullYear(end.getUTCFullYear()+data.age)
 total=Math.ceil((end-start)/week);current=index(today);sel=Math.min(total-1,Math.max(0,sel??current));all=[...hist,...data.events].filter(e=>index(e.date)>=0&&index(e.date)<total).sort((a,b)=>a.date.localeCompare(b.date))
 $('metrics').innerHTML=[[current,'Weeks lived'],[Math.max(0,total-current),'Weeks ahead'],[Math.round(100*current/total)+'%','Of this span']].map(([n,t])=>'<div><small>'+t+'</small><div class="metric">'+fmt(n)+'</div></div>').join('')
 c.height=Math.ceil(total/52)*21+16;ctx.font='20px monospace'
 const marks=new Set(all.map(e=>index(e.date)))
 for(let i=0;i<total;i++){
  let x=70+(i%52)*21,y=5+Math.floor(i/52)*21
  if(!(i%260)){ctx.fillStyle='#54584b';ctx.fillText(i/52,8,y+16)}
  ctx.fillStyle=marks.has(i)?'#d5582c':i===current?'#eca021':i<current?'#304b42':'#deddd2'
  ctx.fillRect(x,y,16,16)
  if(i===sel){ctx.strokeStyle='#c1340c';ctx.lineWidth=3;ctx.strokeRect(x-3,y-3,22,22)}
 }
 const date=iso(new Date(start+sel*week))
 $('which').textContent='Week '+fmt(sel+1);$('dates').textContent=date+' – '+iso(new Date(Math.min(+end-864e5,start+(sel+1)*week-864e5)))
 $('date').min=data.birth;$('date').max=iso(new Date(+end-864e5));$('date').value=date
 $('story').replaceChildren()
 all.forEach(e=>{let d=document.createElement('div'),b=document.createElement('button');b.textContent=e.date;b.onclick=()=>{sel=index(e.date);paint()};d.append(e.title,' ',b);if(data.events.includes(e)){const rm=document.createElement('button');rm.textContent='×';rm.onclick=()=>{data.events=data.events.filter(x=>x!==e);paint()};d.append(rm)}if(index(e.date)===sel)d.style.fontWeight='bold';$('story').append(d)})
 try{localStorage.foxCalendar=JSON.stringify(data)}catch{}
}
$('add').onsubmit=e=>{e.preventDefault();data.events.push({title:$('title').value,date:$('date').value});sel=index($('date').value);$('title').value='';paint()}
$('dob').onchange=$('age').onchange=()=>{if(!$('dob').value||!$('age').value||!$('dob').reportValidity()||!$('age').reportValidity())return;data.birth=$('dob').value;data.age=+$('age').value;sel=null;paint()}
$('reset').onclick=()=>{if(confirm('Clear this calendar and all personal milestones?')){try{localStorage.removeItem('foxCalendar')}catch{}location.reload()}}
c.onclick=e=>{const b=c.getBoundingClientRect(),x=Math.floor(((e.clientX-b.left)*1200/b.width-70)/21),y=Math.floor(((e.clientY-b.top)*c.height/b.height-5)/21);if(x>=0&&x<52){sel=y*52+x;paint();if(innerWidth<701)$('which').scrollIntoView({block:'center'})}}
paint()
