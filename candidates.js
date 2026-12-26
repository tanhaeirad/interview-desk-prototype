// Search always narrows the pool. Match any/all applies only to the filter groups.
const directory = {
  fields: {}, selected: new Set(), any: false, sort: 'progress', direction: -1,
  extra: [], offset: 0
}
const cityNames = {Tehran:'تهران', Karaj:'کرج', Shiraz:'شیراز', Tabriz:'تبریز'}
const batchFile = c => c.batch === 'Sample' ? 'sample.csv' : 'campaign-dec-' + (c.batch==='Dec 24'?'24.csv':'26.xlsx')
const skillsOf = c => (c.answers[3] || '').split(',').map(s=>s.trim()).filter(Boolean)
const normalize = value => String(value??'').toLowerCase().normalize('NFKC')
  .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u064b-\u065f]/g,'')
  .replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16).trim()
const unique = values => [...new Set(values.filter(Boolean))].sort()
const pageSize = 10

function matchGroup(c,key,val){
  const a=c.answers
  switch(key){
    case 'status':return status(c)===val
    case 'file':return batchFile(c)===val
    case 'city':return a[0]===val
    case 'skill':return skillsOf(c).includes(val)
    case 'age':case 'hours':{
      const n=a[key==='age'?1:2]
      return n!=null && n>=val[0] && n<=val[1]
    }
    default:{
      const {question,op,term}=val, v=a[question]
      if(op==='unanswered')return v==null
      if(op==='answered')return v!=null
      if(v==null)return false
      return op==='exact'? normalize(v)===normalize(term):normalize(v).includes(normalize(term))
    }
  }
}

function conditions(){
  const f=directory.fields, groups=[]
  for(const key of ['status','file','city','skill'])if(f[key])groups.push([key,f[key]])
  for(const key of ['age','hours']){
    const lo=normalize(f[key+'Min']),hi=normalize(f[key+'Max'])
    if(lo||hi)groups.push([key,[lo?Number(lo):0,hi?Number(hi):Infinity]])
  }
  directory.extra.forEach((v,i)=>{
    if(v.term.trim()||['answered','unanswered'].includes(v.op))groups.push(['answer'+i,v])
  })
  return groups
}

function sortValue(c){
  switch(directory.sort){
    case 'name':return c.name
    case 'status':return status(c)
    case 'progress':return Object.keys(c.answers).length/c.list.length
    default:return c.answers[directory.sort]
  }
}

function matches(){
  const words=normalize(directory.fields.search).split(/\s+/),groups=conditions()
  return people.filter(c=>{
    const haystack=normalize([c.name,c.fa,c.username,cityNames[c.answers[0]],...Object.values(c.answers),...Object.values(c.raw)].join(' '))
    return words.every(w=>haystack.includes(w)) &&
      (!groups.length||groups[directory.any?'some':'every'](([k,v])=>matchGroup(c,k,v)))
  }).sort((a,b)=>{
    const x=sortValue(a),y=sortValue(b)
    if(x==null||y==null)return Number(x==null)-Number(y==null)
    return directory.direction*(typeof x==='number'?x-y:x.localeCompare(y)) || a.i-b.i
  })
}

function dropdown(key,title,values,empty){
  return `<label>${title}<select id="filter-${key}" onchange="refine('${key}',this.value)">
    <option value="">${empty}</option>${values.map(v=>`<option ${directory.fields[key]===v?'selected':''}>${esc(v)}</option>`).join('')}
  </select></label>`
}

function rangeInputs(key,title){
  return `<div><div>${title}</div><div class="range">${['Min','Max'].map(bound=>`<input
    aria-label="${title} ${bound}" inputmode="numeric" placeholder="${bound}" maxlength="3"
    value="${esc(directory.fields[key+bound])}" oninput="refine('${key+bound}',this.value)">`).join('<span>–</span>')}</div></div>`
}

function extraRule(v,i){
  return `<div class="rule">
    <select aria-label="Interview field" onchange="directory.extra[${i}].question=+this.value;refine()">
      ${qs.map((q,j)=>`<option value="${j}" ${v.question===j?'selected':''}>${esc(q)}</option>`).join('')}
    </select>
    <select aria-label="Condition" onchange="directory.extra[${i}].op=this.value;rebuild()">
      ${Object.entries({contains:'contains',exact:'is',answered:'has an answer',unanswered:'has no answer'}).map(([k,l])=>`<option value="${k}" ${v.op===k?'selected':''}>${l}</option>`).join('')}
    </select>
    ${['answered','unanswered'].includes(v.op)?'':`<input aria-label="Answer value" placeholder="Answer value" value="${esc(v.term)}" oninput="directory.extra[${i}].term=this.value;refine()">`}
    ${icon('x','Remove answer filter','directory.extra.splice('+i+',1);rebuild()')}
  </div>`
}

function candidates(){
  const d=directory
  return `<div class="directory">
    <section class="searchCard" aria-label="Candidate search filters">
      <div class="topline">
        <div class="find">${I('search')}<input type="search" dir="auto" id="find" aria-label="Search candidates"
          value="${esc(d.fields.search)}" placeholder="Search name, @username, city or answer…" oninput="refine('search',this.value)"></div>
        <div class="match" aria-label="Combine filters">${['Match all','Match any'].map((m,i)=>`<button aria-pressed="${d.any===!!i}" onclick="directory.any=!!${i};rebuild()">${m}</button>`).join('')}</div>
        <button class="link" onclick="clearDirectory()">Clear all</button>
      </div>
      <div class="filterGrid">
        ${dropdown('status','Status',unique(people.map(status)),'Any status')}
        ${dropdown('city','Current city',unique(people.map(c=>c.answers[0])),'Any city')}
        ${dropdown('skill','Skill',unique(people.flatMap(skillsOf)),'Any skill')}
        ${rangeInputs('age','Age')}
        ${rangeInputs('hours','Hours / week')}
        ${dropdown('file','Import file',unique(people.map(batchFile)),'Any file')}
      </div>
      ${d.extra.map(extraRule).join('')}
      <div class="more">${B('Answer filter',"directory.extra.push({question:4,op:'contains',term:''});rebuild()",'plus')}
      <small id="logic"></small></div>
    </section>
    <div id="resultTools"></div>
    <section class="directoryTable" id="rows" aria-label="Search results"></section>
    <div id="paging"></div>
  </div>`
}

function refine(key,val){
  if(key)directory.fields[key]=val
  if($('rows'))$('rows').scrollLeft=0
  directory.offset=0
  directory.selected.clear()
  updateDirectory()
}
function rebuild(){
  directory.offset=0
  directory.selected.clear()
  render()
}
function clearDirectory(){
  Object.assign(directory,{fields:{},any:false,extra:[]})
  rebuild()
}
function sortBy(key){
  directory.direction=key===directory.sort?-directory.direction:1
  directory.sort=key
  directory.offset=0
  updateDirectory()
}
function selectVisible(all){
  directory.selected=new Set(all?matches().map(c=>c.i):[])
  updateDirectory()
}

function updateDirectory(){
  const d=directory, groups=conditions()
  const bad=groups.find(([k,v])=>['age','hours'].includes(k)&&
    (!Number.isInteger(v[0])||v[0]<0||v[0]>v[1]||v[1]!==Infinity&&!Number.isInteger(v[1])))
  const result=bad?[]:matches()
  d.selected=new Set(result.filter(c=>d.selected.has(c.i)).map(c=>c.i))
  const n=d.selected.size, len=result.length
  if(d.offset>=len)d.offset=0
  $('logic').textContent=bad?'Check the '+bad[0]+' range. Use whole numbers, minimum first.':
    groups.length?`Search + ${d.any?'any':'all'} of ${groups.length} filters`:''
  $('logic').className=bad?'danger':''
  $('resultTools').innerHTML=`<div class="row wrap"><h2 aria-live="polite">${len} of ${people.length} candidates</h2>
    ${n?`<button class="link" onclick="selectVisible(false)">Clear ${n} selected</button>`:''}</div>
    <button class="btn primary" onclick="download()" ${len?'':'disabled'}>${I('down')}Export ${n?n+' selected':len+(len===1?' result':' results')}</button>`
  if(!len){
    $('rows').innerHTML=`<div class="empty"><h2>${bad?'Invalid range':'No matching candidates'}</h2><p>Adjust your filters or try a different search.</p>${B('Clear filters','clearDirectory()')}</div>`
    $('paging').innerHTML=''
    return
  }
  const headers=[['name','Candidate'],['status','Status'],['0','City'],['1','Age'],['2','Hrs / week'],['3','Skills'],['progress','Progress']]
  $('rows').innerHTML=`<table><thead><tr><th><input type="checkbox" id="pickAll" aria-label="Select all ${len} matches" onchange="selectVisible(this.checked)"></th>
    ${headers.map(([k,l])=>`<th aria-sort="${d.sort!==k?'none':d.direction>0?'ascending':'descending'}"><button onclick="sortBy('${k}')">${l} ${d.sort===k?(d.direction>0?'▴':'▾'):''}</button></th>`).join('')}</tr></thead>
    <tbody>${result.slice(d.offset,d.offset+pageSize).map(c=>{
      const a=c.answers, total=c.list.length, num=Object.keys(a).length
      return `<tr class="${d.selected.has(c.i)?'picked':''}">
        <td><input aria-label="Select ${c.name}" type="checkbox" ${d.selected.has(c.i)?'checked':''} onchange="directory.selected[this.checked?'add':'delete'](${c.i});updateDirectory()"></td>
        <td><button class="row identity" onclick="profile(${c.i})">${avatar(c)}<span><b>${c.name}</b><small>${c.username} · <bdi>${c.fa}</bdi></small></span></button></td>
        <td>${pill(status(c))}</td><td>${a[0]??'—'}</td><td>${a[1]??'—'}</td><td>${a[2]??'—'}</td>
        <td>${skillsOf(c).map(skill=>`<span class="tag">${esc(skill)}</span>`).join(' ')||'—'}</td>
        <td><div class="row meter"><progress value="${num}" max="${total}"></progress>${num}/${total}</div></td>
      </tr>`
    }).join('')}</tbody></table>`
  $('pickAll').indeterminate=n>0&&n<len
  $('paging').innerHTML=`<small>Showing ${d.offset+1}–${Math.min(len,d.offset+pageSize)} of ${len}</small><div class="row">
    <button class="btn" ${d.offset?'':'disabled'} onclick="step(-1)">Previous</button>
    <button class="btn" ${d.offset+pageSize<len?'':'disabled'} onclick="step(1)">Next</button></div>`
}
function step(n){
  directory.offset+=n*pageSize
  updateDirectory()
  $('rows').scrollTop=0
}
function download(){
  const items=matches().filter(c=>!directory.selected.size||directory.selected.has(c.i))
  const rows=[['Name','Persian name','Username','Status','File',...qs],
    ...items.map(c=>[c.name,c.fa,c.username,status(c),batchFile(c),...qs.map((_,j)=>c.answers[j])])]
  const cell=v=>'"'+String(v??'').replaceAll('"','""').replace(/^\s*[=+\-@]/,"'$&")+'"'
  const csv=rows.map(r=>r.map(cell).join(',')).join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
  link.download='candidates-'+items.length+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

