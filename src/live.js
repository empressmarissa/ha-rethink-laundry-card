// Local Rethink Laundry card. No polling of appliances, external resources or credentials.
const STYLE=/* STYLE */
const escapeText=value=>String(value??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const unknown=v=>v==null||v===''||v==='unknown'||v==='unavailable'
const readingsMap={w:{temp:'temp',spin:'spin',soil:'soil',rinse:'rinse',steam:'steam',turbo:'turbo_wash',prewash:'pre_wash'},
 d:{mode:'dry_mode',dry_level:'dry_level',time_dry:'time_dry',damp:'damp_alert',wrinkle_care:'wrinkle_care'}}
const displayOption=(field,value)=>value==='off'?'Off':value==='on'?'On':field==='time_dry'?value+' min':value
const fieldsOf=k=>['course',...Object.values(readingsMap[k])]
const dayMinutes=1440
const minute=60000
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const fail=msg=>{throw new Error(msg)}
// Calendar arithmetic in the HA time zone. Reject missing or ambiguous clock times.
function calendar(zone) {
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const local=ms=>{
   const f=Object.fromEntries(formatter.formatToParts(ms).map(x=>[x.type,x.value]))
   return Date.UTC(+f.year,+f.month-1,+f.day,+f.hour,+f.minute)/minute
 }
 const instant=wall=>{
   const offsets=new Set([-dayMinutes,0,dayMinutes].map(d=>local((wall+d)*minute)-wall-d))
   const matches=[...offsets].map(o=>(wall-o)*minute).filter(ms=>local(ms)===wall)
   return matches.length===1?matches[0]:NaN
 }
 return {local,instant}
}
function mount(host,conf){
 const root=host.shadowRoot
 root.innerHTML='<style></style><div id="surface"><ha-card><div id="home"></div></ha-card><dialog id="detail" aria-labelledby="modalName"></dialog></div>'
 root.querySelector('style').textContent=STYLE
 const surface=root.getElementById('surface'),home=root.getElementById('home'),modal=root.getElementById('detail')
 const spec=[conf.washer,conf.dryer]
 let hass,zone,clock,nowMinute,today,baseDay,epoch,index=0,target,later,tomorrowChosen
 let draft,screen='setup',message='',warning=false,busy=false,pair=[],readyReview,baseline,planBefore,clockTimer
 let lastHTML='',lastView='',waking=false,beforeSleep=null,wakeNotice=false
 /* VISUALS */
 function updateClock(){
  const local=clock.local(Date.now())
  today=Math.floor(local/dayMinutes)*dayMinutes
  nowMinute=local-today
 }
 const dayText=at=>at>=1440?'Tomorrow':at<0?'Earlier':'Today'
 const when=at=>dayText(at)+' at '+fmt((at%1440+1440)%1440)
 const chosenTime=()=>clock.instant(baseDay+target)
 function timeHint(){
  const diff=Math.ceil((chosenTime()-Date.now())/minute)
  if(!Number.isFinite(diff))return 'Clock change — choose another time'
  if(diff<1||today!==baseDay)return 'Choose a new time'
  return 'in '+[diff>=60?Math.floor(diff/60)+' h':'',diff%60?diff%60+' min':''].filter(Boolean).join(' ')
 }
 function setDay(m){
  baseDay=today
  target=m.schedule?clock.local(m.at)-today:Math.ceil((nowMinute+60)/5)*5
  later=!!m.schedule
  tomorrowChosen=!!m.schedule&&target>=1440
 }
 const dateTime=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms)
 const current=(m,id)=>hass.states[m.e[id]]
 const val=(m,id)=>current(m,id)?.state
 const enabled=(m,id)=>!!current(m,id)&&val(m,id)!=='unavailable'&&hass.connected!==false
 const stamp=m=>fieldsOf(m.k).map(id=>val(m,id)??'unavailable').join('|')
 function read(e,i){
  const k=i===0?'w':'d',m={k,e,label:i?'Dryer':'Washer'}
  const raw=id=>val(m,id),valid=id=>!unknown(raw(id))
  const ago=Date.now()-Date.parse(raw('last_report'))
  const online=hass.connected!==false&&['Quiet','Connected'].includes(raw('connection'))
  const live=online&&raw('connection')==='Connected'&&valid('status')
  const phase=!online?'Offline':!live?'Quiet':raw('status')
  const name=live&&valid('course')?raw('course'):''
  const supported=own(models[k],name)
  const course=supported?name:escapeText(name)
  const programmes=Object.keys(models[k]).filter(x=>current(m,'target_course')?.attributes?.options?.includes(x))
  const choices=supported?models[k][name]:{}
  const settings={}
  for(const [key,allowed] of Object.entries(choices)){
   const v=raw(readingsMap[k][key])
   const label=displayOption(key,v)
   settings[key]=allowed.includes(label)?label:'Automatic'
  }
  const fresh=ago>=-2000&&ago<=45000&&live
  const remote=!live?null:raw('remote_start')==='on'?'On':raw('remote_start')==='off'?'Off':null
  const staged=Object.keys(e).some(key=>key.startsWith('target_')&&raw(key)!=='Automatic')
  const delaySet=k==='w'&&raw('delay')!=='0'
  const trusted=raw('verification')==='Verified'
  const armed=fresh&&trusted&&remote==='On'&&phase==='Standby'&&raw('power')==='on'
  const start=armed&&supported&&!staged&&!delaySet&&enabled(m,'start')
  const t=live&&valid('remaining_time')&&/^\d+$/.test(raw('remaining_time'))&&+raw('remaining_time')<=1440?+raw('remaining_time'):null
  const last=Number.isFinite(ago)?dateTime(Date.parse(raw('last_report'))):'Unknown'
  const lastPower=['Off','On','Sleep'].includes(raw('last_power'))?raw('last_power'):'Unknown'
  const map={Detecting:'Sensing',End:'Done','Clothing recognition':'Sensing'}
  const p=own(map,phase)?map[phase]:escapeText(phase)
  const idle=['Quiet','Offline','Off','Sleep','Standby','Done','Error','Delayed','Waiting'].includes(p)
  const [kind,ico,word,note]=({
   Quiet:['dim','wifi',lastPower,'Last power'],Offline:['dim','alert','Offline','No data'],Off:['dim','off','Off','Connected'],
   Sleep:['dim','off','Sleep','Connected'],Done:['good','check','Finished',''],Error:['fault','alert','Check panel',valid('error_code')?'Code '+escapeText(raw('error_code')):''],
   Paused:['hold','pause','Paused','On hold'],Cooling:['cool','air','Cooling',''],Spinning:['','spin','Spinning',''],Delayed:['hold','clock','Delayed','']
  })[p]||['',i?'heat':'drop','Estimating','']
  const result=valid('result')?escapeText(raw('result')):''
  const plan=raw('plan')||'',parts=plan.split('|'),at=Number(parts[1])*1000
  const saved=['A','W','Q','R'].includes(parts[0])&&Number.isFinite(at)&&at>0
  const skipped=parts[0]==='S'&&Number.isFinite(at)&&Date.now()-at<86400000
  const scheduler=!!hass.config?.time_zone&&enabled(m,'plan')&&raw('automation')==='on'
  const schedule=saved?clock.local(at)-today:null
  const signature=stamp(m)
  // An idle panel can leave its Remote Start lamp lit while Rethink loses
  // the live course. Only offer power on when HA exposes that operation.
  m.canWake=!saved&&online&&['Off','Sleep','Quiet'].includes(p)&&
    ['Off','Sleep'].includes(lastPower)&&raw('power')!=='on'&&enabled(m,'power_on')
  const restoring=parts[0]==='R',sleeping=parts[0]==='Q'
  const changed=saved&&!restoring&&!sleeping&&(parts.slice(2).join('|')!==signature||['status','power','connection','remote_start','verification',...fieldsOf(k)].some(id=>Date.parse(current(m,id)?.last_changed)>Date.parse(current(m,'plan')?.last_changed)))
  return Object.assign(m,{phase:p,active:!idle,t,kind,ico,word,note,course,settings,programmes,live,remote,start,armed,staged,delaySet,fresh,trusted,result,last,lastPower,plan,at,schedule,saved,skipped,scheduler,signature,changed,restoring,sleeping})
 }
 function summary(m){
  if(m.phase==='Offline')return 'Last seen '+m.last
  if(m.phase==='Quiet'||m.phase==='Off'||m.phase==='Sleep')return 'Last report '+m.last
  return m.course||(['Off','Sleep'].includes(m.phase)?'Local Wi-Fi':'Waiting for report')
 }
 function eta(m){
  const str=m.t!=null&&m.phase!=='Paused'?icon('clock')+fmt(clock.local(Date.now()+m.t*minute)):m.note
  return `<span class="eta">${str}</span>`
 }
 function onCard(m){
  const missed=m.skipped||m.changed||!m.scheduler||m.at<Date.now()-15000
  const text=m.skipped?'Skipped':m.restoring?'Preparing':missed?'Check':dayText(m.schedule)
  return m.saved||m.skipped?`<span class="due ${missed?'missed':''}">${icon(missed?'alert':'clock')}<strong>${fmt(clock.local(m.at))}</strong><span>${text}</span></span>`:''
 }

 const canSchedule=m=>!m.sleeping&&!m.restoring&&m.scheduler&&m.start&&!m.changed&&Object.values(m.settings).every(v=>v!=='Automatic')
 const timeOK=()=>baseDay===today&&target>=0&&target<2880&&chosenTime()-Date.now()>5000
 const unchanged=m=>baseline===m.signature&&planBefore===m.plan
 function allowed(m,op){
  if(m.phase==='Offline')return false
  if(op==='start')return m.start&&!edited(m)&&unchanged(m)&&(!later?!m.saved:canSchedule(m)&&timeOK())
  if(op==='apply')return m.armed&&!m.saved&&!m.staged&&!m.delaySet&&unchanged(m)&&edited(m)&&m.programmes.includes(draft.course)&&enabled(m,'reset')
  if(['power_on','power_off','pause','resume','refresh','reset'].includes(op))return enabled(m,op)&&(!m.saved||op==='refresh')
  return false
 }
 const policyText=m=>`Leave Remote Start enabled. If HA observes the ${m.label.toLowerCase()} go to sleep, it will try to wake it one minute early and restore these settings. Start requires fresh confirmation of Remote Start and matching settings. No retries.`
 const commandNames={power_on:'Power on',power_off:'Power off',pause:'Pause',resume:'Resume',reset:'Clear selections'}
 const controlsLink=typeof conf.controls_path==='string'&&/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(conf.controls_path)
  ?`<a href="${escapeText(conf.controls_path)}">All controls</a>`:''
 const footer=m=>`<div class="links">${controlsLink}
 ${enabled(m,'refresh')?'<button data-cmd="refresh">Refresh</button>':''}
 ${['power_on','power_off'].filter(op=>allowed(m,op)&&!(m.canWake&&op==='power_on')).map(op=>`<button data-cmd="${op}">${commandNames[op]}</button>`).join('')}</div>`
 function review(m){
  if(!allowed(m,'start')||readyReview!==m.signature||later&&epoch!==chosenTime())return notice('The time, settings or availability changed. Reopen the controls and check the machine.')+actions(btn('dismiss','Close','','alt'))
  const title=later?(m.saved?'Change the start time?':'Schedule '+m.course+'?'):'Start '+m.course+' now?'
  return `<h3 class="lead">${title}</h3>
   ${later?dateBanner(target,'One-time start'):''}
   ${readings(m)}
   ${notice('Check the load, closed door and panel settings before confirming.'+(later?' '+policyText(m):''))}
   ${actions(btn('back','Back','back','alt'),btn(later?'save':'start',later?'Confirm time':'Confirm start',later?'check':'play'))}`
 }
 function scheduleDetails(m){
  const atLabel=Number.isFinite(m.at)?dateTime(m.at):'Unknown time'
  const snapshot=m.plan.split('|').slice(2)
  const booked={course:escapeText(snapshot[0]),settings:{}}
  for(const [key,field] of Object.entries(readingsMap[m.k])){
   const value=snapshot[fieldsOf(m.k).indexOf(field)]
   if(!unknown(value)&&own(options(m,booked.course),key))booked.settings[key]=escapeText(key==='time_dry'?value+' min':value)
  }
  if(screen==='cancel')return `<h3 class="lead">Cancel this start?</h3>
   ${row('Scheduled start',atLabel)}
   <div class="note">The programme and settings will stay the same.</div>
   ${actions(btn('back','Keep time','back','alt'),btn('remove','Cancel start','close','danger'))}`
  if(screen==='edit')return `${row('Original start',atLabel)}${timing(true)}
   ${actions(btn('back','Back','back','alt'),btn('review','Review time','clock','main',chosenTime()===m.at||!allowed(m,'start')))}`
  const reason=m.restoring?`Preparing the ${m.label.toLowerCase()}. Home Assistant is checking Remote Start and the scheduled settings.`:m.sleeping?`The ${m.label.toLowerCase()} went to sleep with Remote Start on. Home Assistant will check it one minute before the start. Cancel to prevent the scheduled start.`:m.changed?'The machine or settings have changed. Cancel this start and check the panel before scheduling again.':
    !m.scheduler?'The scheduler is unavailable. Check Home Assistant.':
    !m.start?'The machine is not ready. Home Assistant will skip the start unless it is ready at the scheduled time.':policyText(m)
  return `${dateBanner(m.schedule,'Scheduled start')}
   ${readings(booked)}
   ${notice(reason)}
   ${actions(btn('cancel','Cancel start','close','alt'),btn('edit','Change time','clock','main',!canSchedule(m)))}`
 }
 function inactive(m){
  if(m.canWake)return `<h3 class="lead">Wake the ${m.label.toLowerCase()}?</h3>
   <div class="note">The Remote Start light can stay on while the ${m.label.toLowerCase()} sleeps. Powering on may reset the programme.</div>
   ${row('Last power',m.lastPower)}${row('Last report',m.last)}
   ${notice('Check that the machine is idle and the door is closed. Waking it lets you choose a programme. Start still needs your confirmation.')}
   ${actions(btn('dismiss','Cancel','','alt'),btn('wakeDevice','Wake '+m.label.toLowerCase(),'off'))}`
  if(m.phase==='Standby'){
   const staged=m.staged||m.delaySet
   const hint=m.remote==='Off'?'Enable Remote Start at the panel':!m.trusted?'Check Remote Start verification':staged?'Review staged settings':!m.fresh?'Waiting for a fresh report':'Waiting for readiness'
   const explanation=m.remote==='Off'?'Close the door and enable Remote Start on the '+m.label.toLowerCase()+'.':staged?'Clear the pending selections in HA before continuing.':'Check the panel, then refresh. Start requires a current, verified Remote Start signal and a supported programme.'
   return `<h3 class="lead">${hint}</h3><div class="note">${explanation}</div>${m.course?readings(m):''}
    ${actions(...(staged&&allowed(m,'reset')?[btn('reset','Clear selections','restart','alt')]:[]),btn('review','Start','play','main',true))}`
  }
  return `<div class="tagTime"><div class="spread"><strong>${m.course||m.label}</strong>${time(m)}</div>${eta(m)}</div>
   ${m.phase==='Error'?notice('Check the appliance display. '+m.note):''}
   ${!m.live||['Off','Sleep'].includes(m.phase)?row('Last power',m.lastPower)+row('Last report',m.last):m.course?readings(m):''}
   ${actions(btn('dismiss','Close','','alt'),...['pause','resume'].filter(op=>allowed(m,op)).map(op=>btn(op,commandNames[op],op==='pause'?'pause':'play')))}`
 }
 function modalBody(m){
  let content
  if(waking)content=`<div class="waiting">${icon('off')} Waking the ${m.label.toLowerCase()}…</div>
   ${row('Power',m.fresh&&val(m,'power')==='on'?'On':'Waiting')}
   ${row('Programme',m.fresh&&m.course?m.course:'Waiting')}
   ${row('Remote Start',m.armed?'On':'Checking')}
   ${notice('This can take about 15 seconds. Waking does not start a cycle.')}`
  else if(busy)content=notice(message||'Waiting for Home Assistant…')
  else if(screen==='review')content=review(m)
  else if(own(commandNames,screen)){
   const text=screen==='reset'?'This clears the HA selections and delay. It will not start the machine.':screen.startsWith('power_')?'Check the machine is idle before changing power.':'Check the appliance and load before confirming.'
   content=`<h3 class="lead">${commandNames[screen]} the ${m.label.toLowerCase()}?</h3><div class="note">${text}</div>
    ${actions(btn('back','Back','back','alt'),btn('confirm','Confirm','check','main',!allowed(m,screen)))}`
  }else if(m.saved)content=scheduleDetails(m)
  else if(m.start&&m.programmes.includes(m.course)){
   content=fields(m)
   if(canOfferPrior(m)){
    const info=[beforeSleep.temp,beforeSleep.spin,beforeSleep.mode,beforeSleep.dry_level,beforeSleep.time_dry].filter(Boolean).join(' · ')
    content=`<div class="prior"><span>Before sleep<strong>${beforeSleep.course}</strong>${info}</span>
     <button data-cmd="usePrior">Use settings</button></div>`+content
   }
   if(later&&!canSchedule(m))content=notice(m.scheduler?'Some option readings are missing. Check the panel before scheduling.':'The HA scheduler is unavailable.')+content
  }else content=inactive(m)
  const result=m.result&&m.result!=='Ready'&&!m.canWake&&!(message&&m.result==='Power on confirmed by appliance')?`<div class="status">${m.result}</div>`:''
  const alert=val(m,'last_alert'),ts=Date.parse(val(m,'alert_time'))
  const lastAlert=!m.live&&Number.isFinite(ts)&&!unknown(alert)?row(escapeText(alert),dateTime(ts)):''
  return `<section class="panel machine ${m.k}"><div class="boxHead">${unit(m)}
   <div><div class="labels"><h2 id="modalName">${m.label}</h2>${pill(m)}</div>${radio(m,true)}</div>
   <button aria-label="Close" class="dismiss" data-cmd="dismiss">${icon('close')}</button></div>
   ${!busy&&message?notice(message,warning?'missed':'yes',warning?'alert':'check'):''}
   ${!busy&&m.skipped?notice('Start skipped at '+dateTime(m.at)+'. Check the panel. No retry is scheduled.','missed','alert'):''}
   ${!busy?result:''}${content}${lastAlert}${!busy&&screen==='setup'?footer(m):''}</section>`
 }
 function show(focus='',top=false){
  const html=modalBody(pair[index])
  const scroll=top?0:modal.scrollTop
  if(lastHTML!==html){
   const el=root.activeElement
   if(!focus&&modal.open&&el?.matches('select'))focus=el.name?'[name="'+el.name+'"]':'[data-part="'+el.dataset.part+'"]'
   modal.innerHTML=lastHTML=html
  }
  if(!modal.open)modal.showModal()
  if(focus)modal.querySelector(focus)?.focus({preventScroll:true})
  modal.scrollTop=scroll
 }
 function init(m){
  draft=data(m);baseline=m.signature;planBefore=m.plan
  screen='setup';setDay(m);readyReview=null
 }
 function openDevice(i){
  if(busy){if(waking&&i===index)show('',true);return}
  beforeSleep=null;wakeNotice=false;index=i;init(pair[i]);message='';warning=false;show('',true)
  const active=pair[i]
  if(!active.saved&&active.phase==='Standby'&&active.result==='Power on confirmed by appliance'){
   // A panel re-arm can take longer than the popup stays open. Find the last
   // sleep transition for this wake only, and never replace a user edit.
   const sessionDraft=draft
   recoverPrior(active).then(prior=>{
    if(!prior||!modal.open||busy||screen!=='setup'||draft!==sessionDraft||edited(pair[index]))return
    beforeSleep=prior;show()
   }).catch(()=>{})
  }
 }
 function update(force=false){
  if(!hass)return
  updateClock()
  pair=spec.map(read)
  const html=view(pair)
  if(lastView!==html){home.innerHTML=lastView=html}
  if(modal.open){
   const m=pair[index]
   if(wakeNotice&&m.start){wakeNotice=false;warning=false;message='Remote Start is ready. Check the programme before starting.'}
   if(!busy&&!unchanged(m)&&screen!=='review'){
    beforeSleep=null;init(m);warning=true;message='The appliance or schedule changed. Check the current values.'
   }
   show()
  }
 }
 const live=()=>read(spec[index],index)
 async function waitFor(fn,timeout=6000){
  const end=Date.now()+timeout
  do{
   if(fn(live()))return
   await delay(120)
  }while(Date.now()<end)
  fail('No confirmation. Check the panel and command status before trying again.')
 }
 async function call(m,id,domain,action,params={}){
  if(!host.isConnected||!enabled(m,id))fail('The control is unavailable.')
  await hass.callService(domain,action,{...params,entity_id:m.e[id]})
 }
 const press=(m,id)=>call(m,id,'button','press')
 // A history snapshot may suggest a draft. It never authorizes or sends a command.
 async function recoverPrior(m){
  if(!hass.callApi||!/^sensor\.[a-z0-9_]+$/.test(m.e.status))return null
  const boot=Date.parse(current(m,'status')?.last_changed)
  if(!Number.isFinite(boot)||Date.now()-boot>900000)return null
  const params=new URLSearchParams({filter_entity_id:m.e.status,end_time:new Date(boot+1000).toISOString(),no_attributes:'1',minimal_response:'1'})
  const start=new Date(boot-86400000).toISOString()
  const [history]=await hass.callApi('GET','history/period/'+start+'?'+params)
  if(history?.[0]?.entity_id!==m.e.status||history.at(-1)?.state!=='Standby')return null
  for(let i=history.length-2;i>0;i--){
   const row=history[i]
   if(['Off','Sleep'].includes(row.state)&&history[i-1].state==='Standby')return priorSettings(m,Date.parse(row.last_changed))
   if(!['unknown','unavailable','Off','Sleep'].includes(row.state))break
  }
  return null
 }
 async function priorSettings(m,at=Date.parse(val(m,'last_report'))){
  if(!hass.callApi||!Number.isFinite(at)||at>Date.now()+2000||Date.now()-at>86400000)return null
  const ids=['status','power','remote_start',...fieldsOf(m.k)].map(f=>m.e[f])
  if(!ids.every(id=>/^(binary_)?sensor\.[a-z0-9_]+$/.test(id)))return null
  const start=new Date(at-4000).toISOString()
  const params=new URLSearchParams({filter_entity_id:ids.join(','),end_time:new Date(at+5000).toISOString(),no_attributes:'1',minimal_response:'1'})
  const history=await hass.callApi('GET','history/period/'+start+'?'+params)
  const rows=new Map(history.filter(r=>r.length).map(r=>[r[0].entity_id,r]))
  const states=f=>(rows.get(m.e[f])||[]).map(r=>r.state)
  if(!['Standby|Off','Standby|Sleep'].includes(states('status').join('|'))||states('power').join('|')!=='on|off'||
     states('remote_start').join('|')!=='on')return null
  const before=f=>{
   const seen=states(f)
   return seen.length&&seen.slice(1).every(unknown)?seen[0]:null
  }
  const course=before('course')
  if(!own(models[m.k],course))return null
  const result={course}
  for(const [key,allowed] of Object.entries(models[m.k][course])){
   const raw=before(readingsMap[m.k][key])
   const value=displayOption(key,raw)
   if(!allowed.includes(value)||value==='Automatic')return null
   result[key]=value
  }
  return result
 }
 function canOfferPrior(m){
  return m.start&&!m.saved&&beforeSleep&&m.programmes.includes(beforeSleep.course)&&
    !edited(m)&&Object.entries(beforeSleep).some(([k,v])=>data(m)[k]!==v)
 }
 async function wakeDevice(m){
  // Acknowledge the new standby report, not a cached Remote Start bit.
  // The washer reports Remote Start off briefly while it wakes.
  const previous=val(m,'last_report')
  const prior=priorSettings(m).catch(()=>null)
  const deadline=performance.now()+24000
  let awakeAt=0
  await press(m,'power_on')
  do{
   const a=live()
   if(a.saved||a.phase==='Error'||!host.isConnected)fail('Check the appliance and its current status before continuing.')
   if(a.fresh&&val(a,'last_report')!==previous&&val(a,'power')==='on'&&a.phase==='Standby'){
    awakeAt ||= performance.now()
    if(a.start&&a.programmes.includes(a.course)&&performance.now()-awakeAt>1000){
     beforeSleep=await Promise.race([prior,delay(250).then(()=>null)])
     return a.label+' awake. Check '+a.course+' or choose another programme before starting.'
    }
    if(performance.now()-awakeAt>5000){
     beforeSleep=await Promise.race([prior,delay(250).then(()=>null)])
     wakeNotice=true
     fail(a.label+' is awake. Check the Remote Start status below.')
    }
   }else awakeAt=0
   await delay(150)
  }while(performance.now()<deadline)
  wakeNotice=true
  fail('No fresh standby confirmation. Check the appliance and tap Refresh before trying again.')
 }
 async function applySettings(m){
  const request={...draft}
  const keys=['course',...Object.keys(options(m,request.course))]
  const matches=(a,k)=>val(a,'target_'+k)===(request[k]||'Automatic')
  for(const key of keys){
   const id='target_'+key,value=request[key]||'Automatic'
   if(value==='Automatic')continue
   await waitFor(a=>current(a,id)?.attributes?.options?.includes(value))
   if(!live().armed||!unchanged(live())||!modal.open)fail('The machine changed. Check the panel and clear any staged options.')
   await call(m,id,'select','select_option',{option:value})
   await waitFor(a=>matches(a,key))
  }
  await waitFor(a=>enabled(a,'apply_settings')&&keys.every(k=>matches(a,k)))
  const a=live()
  if(!a.armed||!unchanged(a)||a.delaySet||!modal.open||Object.keys(a.e).filter(id=>id.startsWith('target_')).some(id=>val(a,id)!==(request[id.slice(7)]||'Automatic')))fail('Selections changed. Review them before applying.')
  const prior=current(a,'result')?.last_updated
  await press(a,'apply_settings')
  await waitFor(b=>current(b,'result')?.last_updated!==prior&&!['Waiting for appliance confirmation','Settings staged. Nothing sent'].includes(val(b,'result')),19000)
  const b=live()
  if(!/^(Course and requested settings match|Course reported)/.test(b.result)||b.course!==request.course||
    keys.slice(1).some(k=>request[k]&&request[k]!=='Automatic'&&b.settings[k]!==request[k]))fail('Not all settings were confirmed. Check the panel before starting.')
  return 'Settings reported. Check the panel before starting.'
 }
 async function writePlan(m,value){
  if(!enabled(m,'plan')||!unchanged(m)||value.length>255)fail('Schedule changed. Check the current time and settings.')
  await call(m,'plan','input_text','set_value',{value})
  await waitFor(a=>a.plan===value)
 }
 async function perform(task,progress,close=false,keepTime=false){
  if(busy)return
  busy=true;warning=false;message=progress;show('',true)
  try{message=await task()||''}
  catch(error){warning=true;message=escapeText(error?.message||'Request failed. Check Home Assistant.')}
  finally{
   busy=false;waking=false
   const keep={target,later,tomorrowChosen,baseDay}
   init(live())
   if(keepTime){target=keep.target;later=keep.later;tomorrowChosen=keep.tomorrowChosen;baseDay=keep.baseDay}
   if(close&&!warning)modal.close()
   update()
  }
 }

 function command(cmd){
  if(cmd==='dismiss'){modal.close();return}
  if(!modal.open||busy)return
  updateClock()
  const m=live()
  if(!unchanged(m)){init(m);message='The machine changed. Check the current values.';warning=true;update();return}
  if(cmd==='wakeDevice'&&screen==='setup'&&m.canWake){
   waking=true
   return perform(()=>wakeDevice(m),'Waking the '+m.label.toLowerCase()+'…')
  }
  if(cmd==='usePrior'&&screen==='setup'&&canOfferPrior(m)){
   draft={...beforeSleep};message='';warning=false;show('',true);return
  }
  if(cmd==='now'||cmd==='later'){
   later=cmd==='later';show('[data-cmd='+cmd+']')
   if(later)modal.scrollTop=modal.scrollHeight
   return
  }
  if(cmd==='reset'&&edited(m)&&!m.staged&&!m.delaySet){draft=data(m);message='';show();return}
  if(cmd==='back'){
   screen=m.saved&&screen==='review'?'edit':'setup'
   if(screen==='setup'&&m.saved)setDay(m)
   show('',true);return
  }
  if(cmd==='edit'&&m.saved&&canSchedule(m)||cmd==='cancel'&&m.saved){
   setDay(m);screen=cmd;show('',true);return
  }
  if(cmd==='remove'&&m.saved&&screen==='cancel'){
   return perform(()=>writePlan(m,'idle'),'Cancelling the scheduled start…',true)
  }
  if(cmd==='refresh'&&allowed(m,cmd))return perform(async()=>{
   await press(m,'refresh');return 'Requested a new report.'
  },'Requesting status…')
  if(own(commandNames,cmd)&&allowed(m,cmd)){
   screen=cmd;show('[data-cmd=back]',true);return
  }
  if(cmd==='confirm'&&own(commandNames,screen)&&allowed(m,screen)){
   const operation=screen
   return perform(async()=>{await press(m,operation);return 'Request sent. Check the appliance response.'},'Sending request…')
  }
  if(cmd==='apply'&&screen==='setup'&&allowed(m,'apply')){
   return perform(()=>applySettings(m),'Applying settings without starting. Waiting for the panel…',false,true)
  }
  if(cmd==='review'&&allowed(m,'start')&&(!m.saved||screen==='edit')){
   epoch=chosenTime();readyReview=m.signature;screen='review';show('[data-cmd=back]',true);return
  }
  if(screen==='review'&&allowed(m,'start')&&readyReview===m.signature){
   if(cmd==='save'&&later&&epoch===chosenTime()){
    const ticket='W|'+(epoch/1000)+'|'+m.signature
    return perform(()=>writePlan(m,ticket),'Saving the one-time start in Home Assistant…',true)
   }
   if(cmd==='start'&&!later&&!m.saved){
    return perform(async()=>{await press(m,'start');return 'Start requested. Wait for the machine to confirm.'},'Sending Start…')
   }
  }
  update()
 }
 surface.addEventListener('change',ev=>{
  const el=ev.target,m=pair[index]
  if(el.tagName!=='SELECT'||busy||!modal.open)return
  if(el.dataset.part){setTime(el.dataset.part,Number(el.value));show('[data-part='+el.dataset.part+']');return}
  if(!m.start||m.saved||screen!=='setup')return
  if(el.name==='course'&&m.programmes.includes(el.value)){
   draft=el.value===m.course?data(m):{course:el.value,...Object.fromEntries(Object.keys(options(m,el.value)).map(k=>[k,'Automatic']))}
  }else if(options(m,draft.course)[el.name]?.includes(el.value))draft[el.name]=el.value
  message='';show('select[name="'+el.name+'"]')
 })
 surface.addEventListener('click',ev=>{
  const button=ev.target.closest('button')
  if(!button){if(ev.target===modal)modal.close();return}
  if(button.disabled)return
  if('index' in button.dataset)openDevice(+button.dataset.index)
  if(button.dataset.cmd)command(button.dataset.cmd)
 })
 return {
  set(next){
   const previous=hass
   hass=next
   const nextZone=next.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
   if(zone!==nextZone){zone=nextZone;clock=calendar(zone);modal.close()}
   const dark=next.themes?.darkMode??matchMedia('(prefers-color-scheme: dark)').matches
   host.setAttribute('data-mode',dark?'dark':'light')
   if(!previous||previous.connected!==hass.connected||spec.some(e=>Object.values(e).some(id=>previous.states[id]!==hass.states[id])))update()
  },
  connect(){clearInterval(clockTimer);clockTimer=setInterval(()=>update(),5000);update()},
  destroy(){clearInterval(clockTimer);modal.close()}
 }
}
class RethinkLaundryCard extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'})}
 setConfig(config){
  if(!config?.washer?.status||!config?.dryer?.status)throw new Error('Provide washer and dryer Rethink mappings.')
  if(JSON.stringify(config)===this.key)return
  this.key=JSON.stringify(config)
  this.ui?.destroy()
  this.ui=mount(this,config)
  if(this.latest)this.ui.set(this.latest)
  if(this.isConnected)this.ui.connect()
 }
 set hass(hass){this.latest=hass;this.ui?.set(hass)}
 getCardSize(){return 5}
 getGridOptions(){return {columns:12,min_columns:9,rows:'auto'}}
 connectedCallback(){this.ui?.connect()}
 disconnectedCallback(){this.ui?.destroy()}
}
if(!customElements.get('rethink-laundry-card'))customElements.define('rethink-laundry-card',RethinkLaundryCard)

