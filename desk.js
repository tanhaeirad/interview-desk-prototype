const $=id=>document.getElementById(id), modal=$('modal'), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
logo:'M3 9v6m4-10v14m5-16v14m5-11v8m4-6v4M7 19l4-3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
users:'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M12 7a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0M16 4q6 3 0 7m2 4q4 1 4 6',
chat:'M21 11a9 9 0 01-13 8l-5 2 1.6-5A9 9 0 1121 11ZM8 10h8m-8 4h5',
import:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
queue:'M3 5h18M3 11h9M3 17h6m13-1a5 5 0 11-10 0 5 5 0 0110 0m-5-3v3l2 1',
plane:'M2 11 22 3l-5 18-7-6 7-7-10 5zM10 15l1 5 2-3',
settings:'M4 5h5m5 0h6M4 12h10m5 0h1M4 19h2m5 0h9M14 5a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0M19 12a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0M11 19a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
search:'M17 10a7 7 0 11-14 0 7 7 0 1114 0M15 15l6 6',
spark:'M10 3q1 9 9 10-8 1-9 9-1-8-9-9 8-1 9-10zM19 2v6m-3-3h6',
pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1116 0M15 10a3 3 0 11-6 0 3 3 0 116 0',
calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
time:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M12 6v6l4 2',
skills:'M3 7h18v13H3zM9 7V4h6v3M3 12q9 4 18 0M12 13v2',
user:'M16 7a4 4 0 11-8 0 4 4 0 118 0M4 21q0-7 8-7t8 7',
ok:'M5 11l5 5 9-10',seen:'M1 12l5 5L17 6m-6 9 2 2 10-11',x:'M6 6l12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',dots:'M4 12h.2M12 12h.2M20 12h.2',refresh:'M4 11a8 8 0 111 6M4 4v7h7',plus:'M5 12h14M12 5v14',down:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4'}
const I=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k=='dots'?4:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const B=(title,fn,k='',cls='')=>`<button class="btn ${cls}" onclick="${fn}">${k?I(k):''}${title}</button>`,icon=(k,label,fn)=>`<button class="icon" title="${label}" aria-label="${label}" onclick="${fn}">${I(k)}</button>`
const areas=['Overview','Candidates','Conversations','Imports','Queue','Telegram accounts','Settings'],icons=['grid','users','chat','import','queue','plane','settings'],colors=['#e6dcff;#633bb7','#ffe1d2;#974220','#d2f1e8;#126455','#dce9ff;#285eab','#ffddec;#963569','#ffedc9;#8e5c11']
let page=1,id=0,mode='All',query='',phone=false,opened=false,clock=856,paused=false,toastID
const qs=['Current city','Age','Hours per week','Skills','Start date'],questions=['الان در کدوم شهر زندگی می‌کنید؟','چند سالتونه؟','هفته‌ای چند ساعت برای همکاری وقت دارید؟','چه مهارت‌هایی دارید؟','از چه زمانی می‌تونید شروع کنید؟'],order=[0,1,2,3,4],enabled=qs.map(()=>true),accounts=['Connected','Connected','Connected','Restricted'],times=['14:16','14:12','14:08','13:58','13:45','13:21','13:05','12:51','12:30','12:17','12:02','11:53','11:38','11:20','10:19']
const names='Sara Mohammadi|Reza Ahmadi|Negar Hosseini|Ali Rezaei|Leila Ghasemi|Amir Sadeghi|Zahra Karimi|Maryam Kazemi|Hossein Mousavi|Elham Nouri|Kian Sharifi|Parisa Jafari|Mehdi Akbari|Behnam Rostami|Shima Fathi|Nima Yousefi|Mina Salehi|Sina Jamali|Aida Zare|Farhad Kamali'.split('|'),fa='سارا محمدی|رضا احمدی|نگار حسینی|علی رضایی|لیلا قاسمی|امیر صادقی|زهرا کریمی|مریم کاظمی|حسین موسوی|الهام نوری|کیان شریفی|پریسا جعفری|مهدی اکبری|بهنام رستمی|شیما فتحی|نیما یوسفی|مینا صالحی|سینا جمالی|آیدا زارع|فرهاد کمالی'.split('|')
let org='آفتاب',assistant='دستیار آفتاب'
const fmt=m=>[Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join(':'),count=f=>people.filter(f).length,cur=()=>people[id],status=c=>({ask:'In progress',review:'Needs review',done:'Completed',consent:'Awaiting consent',code:'Contacted',stop:'Stopped',queue:'Queued'}[c.state]),pill=s=>`<span class="pill ${{'In progress':'violet','Needs review':'amber',Completed:'green','Awaiting consent':'blue',Stopped:'red',Restricted:'red',Connected:'green',Manual:'blue'}[s]||''}">${s}</span>`
const intro=c=>`سلام ${c.fa.split(' ')[0]} عزیز 👋 از طرف ${org} پیام می‌دیم. کد ثبت‌نام شما ${c.code} هست. با کدی که دارید یکیه؟`,consent=()=>`من ${assistant}، دستیار هوش مصنوعی هستم. پاسخ‌هاتون برای بررسی درخواست همکاری ذخیره و به سرویس هوش مصنوعی خارجی ارسال می‌شه. برای انصراف بنویسید «توقف». موافقید شروع کنیم؟`,thanks='ممنون از وقتی که گذاشتید. مصاحبه تموم شد.',human='می‌خوام با یک نفر صحبت کنم',stop='توقف'
function seed(i,state){
let c={i,name:names[i],fa:fa[i],username:'@sample_'+names[i].split(' ')[0].toLowerCase(),code:String(4821+i).padStart(5,'0'),state,acc:i%4,answers:{},raw:{},list:[...order],log:[],unread:[1,4].includes(i),time:times[i]||'—',batch:i<8?'Dec 24':i<20?'Dec 26':'Sample'}
if(i==3)c.acc=0
let push=(side,text)=>c.log.push([side,text,'']),ai=t=>push('AI',t),u=t=>push('Candidate',t)
if(state=='queue')return c
ai(intro(c))
if(state!='code'){u('بله، همینه');ai(consent())}
if(state=='stop'){u(stop);push('note','Contact stopped by candidate')}
if(['ask','review','done'].includes(state)){
u('بله، موافقم');push('note','AI consent recorded');c.started=true
const skills = {
  3: ['Excel, Sales','فروش و اکسل'],
  5: ['Python, SQL','پایتون و اس‌کیوال'],
  7: ['Content, Design','تولید محتوا و طراحی'],
  9: ['Python, Excel','پایتون و اکسل'],
  11: ['Sales, Content','فروش و تولید محتوا'],
  14: ['Design, Excel','طراحی و اکسل']
}
let city=({3:0,7:2,9:1,11:0,14:3})[i]??i%4,vals=[['Tehran','Karaj','Shiraz','Tabriz'][city],i==0?27:28+i,i==0?25:20+i,skills[i]?.[0],'Next week'],raw=[['تهران زندگی می‌کنم.','کرج هستم','شیرازم','تبریز'][city],vals[1].toLocaleString('fa-IR')+' سالمه',i==0?'حدود ۲۵ ساعت در هفته، بیشتر عصرها.':vals[2]+' ساعت',skills[i]?.[1],'هفته آینده']
let n=state=='done'?5:i==0?3:i==1?2:1
for(let j=0;j<n;j++){ai(questions[j]);u(raw[j]);c.answers[j]=vals[j];c.raw[j]=raw[j]}
if(state=='done')ai(thanks)
else{ai(questions[n]);if(state=='review'){u(i==1?'ترجیح می‌دم نگم':human);c.reason=i==1?'Required question declined':'Human requested';if(i==1)c.refused=2;push('note',c.reason)}}
}
let end=c.time.split(':').map(Number);c.log.forEach((m,j)=>m[2]=fmt(end[0]*60+end[1]-c.log.length+1+j));return c}
let people=names.map((n,i)=>seed(i,('ask review ask done review done consent done stop done code done ask code done').split(' ')[i]||'queue'))
function avatar(c){let [bg,fg]=colors[c.i%6].split(';');return `<span class="avatar" style="background:${bg};color:${fg}">${c.name.split(' ').map(n=>n[0]).join('')}</span>`}
function flash(s){$('toast').innerText=s;$('toast').style.display='block';clearTimeout(toastID);toastID=setTimeout(()=>$('toast').style.display='none',2600)}
function nav(){return areas.map((a,i)=>`${i==0?'<div class="caption">Workspace</div>':i==3?'<div class="caption">Manage</div>':''}<button title="${a}" aria-label="${a}" class="nav ${page==i?'on':''}" onclick="go(${i})">${I(icons[i])}<span>${a}</span>${i==2&&count(c=>c.state=='review')?`<b class="num">${count(c=>c.state=='review')}</b>`:''}</button>`).join('')}
function go(n){closePop();page=n;query='';opened=false;render()}
function render(){
let draft=$('draft')?.value
$('app').innerHTML=`<aside><div class="brand"><div class="logo">${I('logo')}</div><b>Interview Desk</b></div>${nav()}<div class="grow"></div><a class="nav classic" href="./classic/" title="Original prototype">${I("grid")}<span>Original demo</span></a><button class="nav" title="Reset demo" onclick="resetDemo()">${I('refresh')}<span>Reset demo</span></button><div class="me row"><div class="avatar">AT</div><div class="grow"><b>Admin Team</b><small>Super admin</small></div></div></aside><div class="work"><header><div class="row"><div class="hamb">${icon('menu','Menu',"pop('Interview Desk',nav())")}</div><h1>${areas[page]}</h1></div><div class="row"><div class="demo"><i class="dot"></i>Simulation</div>${B('<span class="simlabel">Candidate simulator</span><span class="mini">Demo</span>','sim()','phone')}</div></header><main>${[overview,candidates,desk,imports,queue,accountsPage,settings][page]()}</main></div>`
if(page===1)updateDirectory();
if($('draft')&&draft)$('draft').value=draft
if($('thread'))$('thread').scrollTop=99999
if(phone)sim()}
function pop(title,body,cls=''){modal.className=cls;modal.innerHTML=`<div class="panel"><header><h2>${title}</h2>${icon('x','Close','closePop()')}</header>${body}</div>`;if(!modal.open)modal.showModal()}
function closePop(){phone=false;modal.close()}
modal.oncancel=()=>phone=false
modal.onclick=e=>{if(e.target==modal)closePop()}
function resetDemo(){pop('Reset this demo?','<p>All changes in this session will be lost.</p>'+B('Reset demo','location.reload()','refresh','primary'))}
function show(i){closePop();id=i;page=2;opened=true;cur().unread=false;if($('draft'))$('draft').value='';render();$('people').querySelector('.sel')?.scrollIntoView({block:'nearest'})}
function list(){
let a=people.filter(c=>c.state!='queue'&&[c.fa,c.username,c.name].join(' ').toLowerCase().includes(query.toLowerCase())&&(mode=='All'||(mode=='Review'?c.state=='review':c.unread)))
return a.map(c=>`<button class="person ${id==c.i?'sel':''}" onclick="show(${c.i})">${avatar(c)}<div class="grow"><div class="row between"><b class="ellipsis">${c.name}</b><time>${c.time}</time></div><div class="preview ellipsis" dir="auto">${esc(c.log.filter(m=>m[0]!='note').at(-1)?.[1])}</div><div class="row">${pill(c.manual?'Manual':status(c))}${c.unread?'<b class="num">1</b>':''}</div></div></button>`).join('')||'<div class="panel">No matching chats</div>'}
function bubbles(c){return c.log.map(([side,t,tm])=>side=='note'?`<div class="note">${I('ok')} ${esc(t)}</div>`:`<div class="bubble ${side=='Candidate'?'':'out'}"><p dir="auto">${esc(t)}</p><div class="meta row">${side=='AI'?I('spark')+' AI assistant · ':side=='Human'?'You · ':''}${tm}${side=='Candidate'?'':I('seen')}</div></div>`).join('')}
function details(c){let n=Object.keys(c.answers).length
return `<section class="details"><h2>Interview details</h2><div class="row between"><small>Answers collected</small><b class="purple">${n} / ${c.list.length}</b></div><div class="progress"><div style="width:${100*n/c.list.length}%"></div></div>${c.list.map(j=>`<div class="row answer">${I(['pin','user','time','skills','calendar'][j]||'chat')}<div class="grow"><small>${esc(qs[j])}${j==4?' · Optional':''}</small>${j in c.answers?`<b>${esc(c.answers[j])}</b><details><summary>View source</summary><p dir="auto">${esc(c.raw[j])}</p></details>`:c.refused===j?pill('Refused'):`<small>${c.state=='ask'&&next(c)==j?'Awaiting answer':'Not asked'}</small>`}</div>${j in c.answers?'<span style="color:#099771">'+I('ok')+'</span>':''}</div>`).join('')}<div class="info"><h2>Contact</h2><div class="row between"><small>Name</small><bdi>${c.fa}</bdi></div><div class="row between"><small>Account</small>${I('plane')} Aftab ${c.acc+1}</div><div class="row between"><small>AI consent</small>${c.state=='stop'?'Stopped':c.started?pill('Recorded'):'Pending'}</div><div class="row between"><small>Import</small>${c.batch}</div></div></section>`}
function next(c){return c.list.find(j=>!(j in c.answers))}
function desk(){let c=cur(),lock=c.state=='stop'||accounts[c.acc]!='Connected',review=c.state=='review',done=c.state=='done'
return `<div class="desk ${opened?'open':''}"><div class="list"><div class="tools"><div class="search">${I('search')}<input aria-label="Search conversations" placeholder="Search conversations" value="${esc(query)}" oninput="query=this.value;$('people').innerHTML=list()"></div><div class="tabs">${['All','Unread','Review'].map(m=>`<button class="${mode==m?'on':''}" onclick="mode='${m}';render()">${m} ${m=='All'?count(x=>x.state!='queue'):count(x=>m=='Unread'?x.unread:x.state=='review')}</button>`).join('')}</div></div><div class="scroll" id="people">${list()}</div></div>
<section class="center"><div class="row head"> <button class="back" onclick="opened=false;render()">Chats</button>${avatar(c)}<div class="grow"><h2>${c.name}</h2><small>${c.username}</small></div>${pill(c.manual?'Manual':status(c))}<button class="mini icon" title="Interview details" onclick="pop('Candidate',details(cur()))">${I('user')}</button>${icon('dots','Chat actions','actions()')}</div>
<div class="thread scroll" id="thread"><div class="day">Today</div>${bubbles(c)}</div>
<div class="bar">${lock?`<p>${c.state=='stop'?'Contact stopped. Replies are disabled.':'Account unavailable · Chat on hold'}</p>`:c.manual?`<div class="row between"><b>You’re in control</b>${c.refused!=null?B('Close chat','actions()'):B('Resume AI','take(false)','spark')}</div><div class="row" style="margin-top:9px"><input id="draft" dir="auto" placeholder="Write a demo reply" onkeydown="if(event.key=='Enter')send()"/>${B('Send','send()','plane','primary')}</div>`:`<div class="row"><span class="icon">${I(review?'user':'spark')}</span><div class="grow"><b>${review?'AI paused':done?'Interview closed':c.started?'AI assistant active':'Waiting for confirmation'}</b><small id="due">${c.timer?'Reply pending':review?c.reason:done?'View the collected answers':'Waiting for candidate'}</small></div>${done?'':B('Take over','take(true)','user','primary')}</div>`}</div></section>${details(c)}</div>`}

function log(c,side,t){c.time=fmt(++clock);c.log.push([side,t,c.time])}
function cancel(c){clearTimeout(c.timer);c.timer=0}
function take(v){let c=cur();cancel(c);c.manual=v;log(c,'note',v?'You took over · Pending replies cancelled':'Manual control ended');if(!v&&c.state=='review'){if(c.refused!=null)c.manual=true;else c.state=c.prior||'ask'}render();if(!v&&c.manual)flash('Required answer declined. Close this chat or keep manual control.')}
function actions(){let c=cur();pop('Conversation actions',`<div class="stack">${B('View interview details',"pop('Candidate',details(cur()))",'user')}${B('Mark unread','cur().unread=true;closePop();render()','chat')}${c.state=='stop'?'':B('Close conversation',"cancel(cur());cur().state='stop';cur().manual=false;closePop();render()",'x','danger')}</div>`)}
function send(){let t=$('draft').value.trim();if(t){log(cur(),'Human',t);$('draft').value='';render()}}
function sim(){
phone=true;let c=cur(),j=next(c),a=[]
if(c.state=='code')a=[['بله، همینه','Code matches'],['نه، کد فرق داره','Different code']]
if(c.state=='consent')a=[['بله، موافقم','Agree'],['مطمئن نیستم','Unsure'],['خیر','Decline']]
if(!['ask','code','consent','done','review'].includes(c.state))a=[];if(c.state=='ask')a=[[['تهران زندگی می‌کنم','۲۷ سالمه','۲۵ ساعت','اکسل و فروش','هفته آینده'][j]||'بله','Answer'],['ترجیح می‌دم نگم','Skip this question']]
if(c.state=='done')a=[['یک سؤال دیگه دارم','Ask after completion']]
if(c.state=='review'||c.manual||c.timer)a=[]
if(!['stop','queue'].includes(c.state))a.push([human,'Talk to a person'],[stop,'Stop'])
if(accounts[c.acc]!='Connected')a=[]
window.choices=a
pop('Candidate simulator',`<div class="row between">${avatar(c)}<b class="grow">${c.name}</b>${B('Restart','restart()','refresh')}</div><small style="margin:10px 0">${Object.keys(c.answers).length} / ${c.list.length} answers · No Telegram messages sent</small><div class="phone" id="screen">${bubbles(c)}</div><small style="margin-top:8px" id="simwait">${c.timer?'Reply pending · 20× speed':accounts[c.acc]!='Connected'?'Account unavailable':c.manual?'Waiting for the admin':c.state=='review'?'Waiting for review':a.length?'Choose a candidate reply':'Conversation closed'}</small>${a.map(([t,l],k)=>`<button class="choice" onclick="reply(${k})"><bdi>${t}</bdi><small>${l}</small></button>`).join('')}`,'sim');$('screen').scrollTop=99999}
function restart(){cancel(cur());people[id]=seed(id,'code');if(accounts[cur().acc]!='Connected')cur().acc=0;render()}
function reply(k){
let c=cur(),t=choices[k][0],j=next(c);cancel(c);log(c,'Candidate',t)
if(t==stop||t=='خیر'){c.state='stop';c.manual=false;log(c,'note','Automation stopped');render();return}
if(t==human||c.state=='code'&&k==1){c.prior=c.state;c.state='review';c.reason=t==human?'Human requested':'Code mismatch';log(c,'note',c.reason);render();return}
c.until=Date.now()+3000
c.timer=setTimeout(()=>{
cancel(c);if(c.manual||accounts[c.acc]!='Connected')return
let ai=t=>log(c,'AI',t)
if(c.state=='code'){ai(consent());c.state='consent'}
else if(c.state=='consent'){if(k==1)ai('برای شروع فقط در صورت رضایت بنویسید «موافقم».');else{c.started=true;c.list=order.filter(j=>enabled[j]);c.state='ask';log(c,'note','AI consent recorded');ai(questions[next(c)])}}
else if(c.state=='done'){ai('پیام شما به همکارانم ارجاع شد.');c.prior='done';c.state='review';c.reason='After completion'}
else if(c.state=='ask'){if(k==1){c.refused=j;if(j!=4){c.state='review';c.reason='Required question declined';log(c,'note',c.reason)}else{ai(thanks);c.state='done'}}else{c.raw[j]=t;c.answers[j]=['Tehran',27,25,'Excel, Sales','Next week'][j]||'Yes';if(next(c)==null){c.state='done';ai(thanks)}else ai(questions[next(c)])}}
if(id!=c.i||page!=2)c.unread=true
if(page==2||phone)render();else flash('Demo reply ready')
},3000);render()}
setInterval(()=>{let c=cur();if(c.timer)for(let k of ['due','simwait'])if($(k))$(k).innerText='Next reply in '+Math.ceil(Math.max(0,c.until-Date.now())/50)+'s · 20× speed'},100)
const card=s=>`<div class="card">${s}</div>`,stats=a=>`<div class="stats">${a.map(([l,n,d])=>card(`<small>${l}</small><div class="big">${n}</div><small>${d}</small>`)).join('')}</div>`,line=(l,r)=>`<div class="row between line"><div>${l}</div>${r}</div>`,pageWrap=s=>`<div class="page stack">${s}</div>`,waiting=()=>people.filter(c=>c.state=='queue')
function overview(){
let n=people.length,q=waiting().length,r=count(c=>c.log.some(m=>m[0]=='Candidate')),s=count(c=>c.started),d=count(c=>c.state=='done')
return pageWrap(stats([['Response rate',Math.round(100*r/(n-q))+'%',r+' of '+(n-q)+' contacted'],['Completion rate',Math.round(100*d/s)+'%',d+' of '+s+' started'],['In progress',count(c=>c.state=='ask'),'Active interviews'],['Waiting in queue',q,'First messages']])+`<div class="grid">${card('<h2>Interview funnel</h2>'+['Imported','Contacted','Replied','Started','Completed'].map((l,i)=>`<div class="row between">${l}<b>${[n,n-q,r,s,d][i]}</b></div><div class="progress"><div style="width:${100*[n,n-q,r,s,d][i]/n}%"></div></div>`).join(''))}${card('<h2>Needs your attention</h2>'+people.filter(c=>c.state=='review').map(c=>line(c.name+'<small>'+c.reason+'</small>',B('Open chat','show('+c.i+')'))).join('')+accounts.map((a,i)=>a=='Connected'?'':line('Aftab '+(i+1)+'<small>'+a+'</small>',B('View account','go(5)'))).join('')+B('All conversations','go(2)','chat'))}</div>`)}
function profile(i){let c=people[i];pop(c.name,details(c)+(c.state=='queue'?B('View queue','go(4)'):B('Open conversation','show('+i+')','chat','primary')))}
let batches=[['campaign-dec-26.xlsx',14,12,2],['campaign-dec-24.csv',10,8,2]]
function imports(){return pageWrap(card('<h2>Import candidates</h2><p>CSV or XLSX · Name, Telegram username, confirmation code</p><p class="muted" style="margin:12px 0">Try the sample twice to verify duplicate handling. This demo uses fictional people only.</p>'+B('Import sample file','sample()','import','primary'))+card('<h2>Import history</h2>'+batches.map(([name,total,added,dup])=>line(name+'<small>'+total+' rows · '+added+' added</small>',`<span class="tag amber">${dup} duplicates skipped</span>`)).join('')))}
function sample(){let n=people.length;if(n==20){names.push('Mona Nazar','Ramin Zia');fa.push('مونا نظر','رامین ضیا');people.push(seed(20,'queue'),seed(21,'queue'))}let added=people.length-n;batches.unshift(['sample.csv',3,added,3-added]);render();pop('Import complete',`<p>${added} added to queue · ${3-added} duplicate${added?'':'s'} skipped</p><p>Existing records were preserved.</p><small>Skipped usernames</small>${(added?[people[0]]:[people[0],...people.slice(20)]).map(c=>line(c.username,'Duplicate')).join('')}${B('View queue','go(4)','queue','primary')}
`)}
let late=false
function queue(){let q=waiting(),held=late||paused;return pageWrap(card(`<div class="row between wrap"><div><h2>Initial messages · ${paused?'Paused':late?'Outside hours':'Running'}</h2><p>${late?'22:10':fmt(clock)} Tehran time · 08:00–22:00 daily</p><small>Active replies have priority and continue around the clock.</small></div>${B(paused?'Resume introductions':'Pause introductions','paused=!paused;render()')}</div>`)+card(`<h2>${q.length} waiting</h2>${q.map(c=>line(c.name+'<small>'+c.username+'</small>',pill(paused?'Paused':late?'Tomorrow · 08:00':'Scheduled'))).join('')}`)+card(`<h2>Simulation controls</h2><div class="row wrap">${B(late?'Return to daytime':'Test 22:10','late=!late;render()')}<button class="btn primary" onclick="advance()" ${held||!q.length?'disabled':''}>Simulate next introduction</button></div>`))}
function advance(){let c=waiting()[0],i=accounts.indexOf('Connected');if(i<0)return flash('No connected account');c.acc=i;c.state='code';log(c,'AI',intro(c));show(c.i)}
function accountsPage(){return pageWrap(card(`<div class="row between wrap"><h2>Organization accounts</h2>${B('Connect demo account','connect()','plus','primary')}</div><small>Each conversation stays with its original sender.</small>${accounts.map((v,i)=>line(`<b>Aftab ${i+1}</b><small>@sample_account_${i+1} · ${count(c=>c.acc==i&&!['queue','stop','done'].includes(c.state))} active chats</small>`,`<div class="row">${pill(v)}${v=='Restricted'?B('Details','restricted('+i+')'):B(v=='Connected'?'Disconnect':'Reconnect','toggle('+i+')')}</div>`)).join('')}`))}
function restricted(i){pop('Chats on hold',people.filter(c=>c.acc==i&&!['queue','stop','done'].includes(c.state)).map(c=>line(c.name,B('Open chat','show('+c.i+')'))).join('')||'No active chats')}
function connect(){pop('Simulate connection','<p>Production would show a Telegram QR code here. No credentials are needed in this prototype.</p>'+B('Add fictional account',"accounts.push('Connected');closePop();render()",'plus','primary'))}
function toggle(i){if(accounts[i]=='Connected')pop('Disconnect Aftab '+(i+1)+'?','<p>Associated chats will be on hold until reconnection.</p>'+B('Disconnect','disconnect('+i+')','','danger'));else{accounts[i]='Connected';render()}}
function disconnect(i){accounts[i]='Disconnected';people.filter(c=>c.acc==i).forEach(cancel);closePop();render()}
function settings(){return pageWrap(card(`<h2>Interview questions</h2><small>Changes apply only to interviews that start after the change.</small>${order.map((j,i)=>line(`<b>${esc(qs[j])}</b> · ${j==4?'Optional':'Required'}<p dir="rtl">${esc(questions[j])}</p>`,`<div class="row">${i?B('Move up','moveUp('+i+')'):''}<label class="row"><input type="checkbox" ${enabled[j]?'checked':''} onchange="enableQ(${j})">Ask</label></div>`)).join('')}${B('Add question','addQ()','plus')}`)+card(`<h2>Assistant identity</h2><div class="stack"><label>Organization<input id="org" dir="auto" value="${esc(org)}"></label><label>Assistant name<input id="assistant" dir="auto" value="${esc(assistant)}"></label>${B('Save names','saveNames()','','primary')}</div>`))}
function saveNames(){org=$('org').value.trim()||org;assistant=$('assistant').value.trim()||assistant;flash('Saved for future messages')}
function moveUp(i){[order[i],order[i-1]]=[order[i-1],order[i]];render()}
function enableQ(j){if(enabled.filter(Boolean).length==1&&enabled[j])flash('Keep at least one question');else enabled[j]=!enabled[j];render()}
function addQ(){pop('Add a text question',`<div class="stack"><label>Field label<input id="key"></label><label>Question<textarea dir="auto" id="question"></textarea></label>${B('Add question','saveQ()','plus','primary')}</div>`)}
function saveQ(){let k=$('key').value.trim(),q=$('question').value.trim();if(!k||!q||qs.includes(k))return $('key').placeholder='Enter a unique label and a question';order.push(qs.length);enabled.push(true);qs.push(k);questions.push(q);closePop();render()}
render()

