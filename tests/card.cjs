// Browser checks with local fixtures only. There is no HA client in this process.
const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const path=require('node:path')
const out=path.join(__dirname,'../test-results')
fs.mkdirSync(out,{recursive:true})
const fixture=require('./fixture.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:390,height:805}})
  p.setDefaultTimeout(2800)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('request',req=>errors.push('request '+req.url()))
  await p.setContent('<!DOCTYPE html><body style="margin:0;padding:12px;background:#0e151e"><rethink-laundry-card></rethink-laundry-card></body>')
  await p.addScriptTag({path:path.join(__dirname,'../dist/rethink-laundry-card.js')})
  await p.evaluate(f=>{
    const card=window.card=document.querySelector('rethink-laundry-card')
    const config=window.config={washer:{},dryer:{}}
    const calls=window.calls=[]
    let states={}
    const update=window.update=(k,values)=>{
      states={...states}
      for(const [field,state] of Object.entries(values)){
       const id=config[k][field]
       states[id]={...states[id],state,last_updated:new Date().toISOString(),last_changed:new Date().toISOString()}
      }
      card.hass={...ha,states}
    }
    const ha={connected:true,config:{time_zone:'UTC'},themes:{darkMode:true},
     async callApi(method,path){
      if(method!=='GET'||!path.startsWith('history/period/'))throw Error('Unexpected request')
      const ids=new URLSearchParams(path.split('?')[1]).get('filter_entity_id').split(',')
      const dryer=ids.includes(config.dryer.status), cfg=dryer?config.dryer:config.washer
      const sleep=dryer?'Sleep':'Off'
      if(ids.length===1)return [['Standby',sleep,'unknown',sleep,'Standby'].map((state,i)=>({entity_id:cfg.status,state,last_changed:new Date(Date.now()-(5-i)*5000).toISOString()}))]
      const prev={status:'Standby',power:'on',remote_start:'on',...(dryer?
        {course:'Timed Dry',dry_mode:'unknown',dry_level:'unknown',time_dry:'80',damp_alert:'off',wrinkle_care:'on'}:
        {course:'Cotton',temp:'40 °C',spin:'1400 rpm',soil:'Medium',rinse:'Rinse',steam:'off',turbo_wash:'off',pre_wash:'off'})}
      if(ids.some(id=>!Object.values(cfg).includes(id)))throw Error('History mixed two appliances')
      return Object.entries(prev).map(([field,state])=>[{entity_id:cfg[field],state},
        ...(field==='remote_start'?[]:[{state:field==='status'?sleep:field==='power'?'off':'unknown'}])])
     },
     async callService(domain,svc,data){
       const [k,f]=data.entity_id.split('.')
       calls.push([k,f,data.value||data.option||svc])
       if(f==='plan')update(k,{plan:data.value})
       if(f.startsWith('target_')){
        update(k,{[f]:data.option,start:'unavailable',apply_settings:'unknown',result:'Settings staged. Nothing sent'})
       }
       if(f==='apply_settings'){
        update(k,{result:'Waiting for appliance confirmation'})
        setTimeout(()=>update(k,{result:'Course and requested settings match the appliance',temp:'30 °C',target_course:'Automatic',target_temp:'Automatic',target_steam:'Automatic',target_spin:'Automatic',target_turbo:'Automatic',target_prewash:'Automatic',target_rinse:'Automatic',target_soil:'Automatic',start:'unknown',apply_settings:'unavailable'}),200)
       }
     }
    }
    for(const k of Object.keys(config)){
     for(const [field,entity] of Object.entries({...f[k],plan:{state:'idle'},automation:{state:'on'}})){
       const id='status power remote_start course temp spin soil rinse steam turbo_wash pre_wash dry_mode dry_level time_dry damp_alert wrinkle_care'.split(' ').includes(field)?'sensor.'+k+'_'+field:k+'.'+field
       config[k][field]=id;states[id]={...entity,entity_id:id,last_updated:new Date().toISOString(),last_changed:new Date().toISOString()}
     }
    }
    window.states=states
    card.setConfig(config)
    update('washer',{last_report:new Date().toISOString()})
  },fixture)
  const shot=async n=>p.screenshot({path:path.join(out,'ha-'+n+'.png')})
  const open=i=>p.click('[data-index="'+i+'"]')
  const cmd=x=>p.click('[data-cmd="'+x+'"]')
  const set=(part,v)=>p.selectOption('[data-part='+part+']',String(v))
  const state=(k,vals)=>p.evaluate(([k,vals])=>update(k,vals),[k,vals])
  const text=sel=>p.locator(sel).innerText()
  const records=()=>p.evaluate(()=>calls)
  await shot('asread')
  assert.equal(await p.locator('a[href]').count(),0)
  await p.evaluate(()=>card.setConfig({...config,controls_path:'/example/controls'}))
  await open(0)
  assert.equal(await p.locator('a').getAttribute('href'),'/example/controls')
  await p.keyboard.press('Escape')
  await p.evaluate(()=>card.setConfig({...config,controls_path:'//example.invalid/'}))
  await open(0)
  assert.equal(await p.locator('a').count(),0)
  await p.keyboard.press('Escape')
  await p.evaluate(()=>card.setConfig(config))
  const asleep={connection:'Connected',last_power:'Off',status:'Off',power:'off',course:'unknown',
   last_report:new Date(Date.now()-10000).toISOString(),remote_start:'on',power_on:'unknown',
   power_off:'unavailable',start:'unavailable',result:'Ready'}
  const ai={connection:'Connected',status:'Standby',course:'AI Wash',power:'on',remote_start:'off',
   last_report:new Date().toISOString(),start:'unavailable',power_on:'unavailable',power_off:'unknown'}
  await state('washer',asleep)
  await open(0)
  assert.equal(await p.locator('[data-cmd=review]').count(),0)
  assert.equal(await p.locator('[data-cmd=power_on]').count(),0)
  await cmd('dismiss')
  assert.deepEqual(await records(),[])
  await state('washer',{connection:'Quiet',status:'unknown',power:'unknown',remote_start:'unknown'})
  await shot('wake-home')
  await open(0)
  await shot('wake-dialog')
  assert.equal(await p.locator('[data-cmd=wakeDevice]').count(),1)
  await cmd('wakeDevice')
  assert.deepEqual(await records(),[['washer','power_on','press']])
  await state('washer',ai)
  await shot('wake-waiting')
  await p.keyboard.press('Escape')
  await open(0)
  assert.match(await text('dialog'),/Waking the washer/)
  assert.equal(await p.locator('[data-cmd=review]').count(),0)
  await state('washer',{remote_start:'on',start:'unknown',temp:'40 °C',spin:'1400 rpm',soil:'Medium',rinse:'Rinse',steam:'off'})
  await p.locator('[data-cmd=review]').waitFor()
  assert.match(await text('dialog'),/Washer awake/)
  assert.equal(await p.inputValue('[name=course]'),'AI Wash')
  await shot('wake-ready')
  await cmd('usePrior')
  assert.equal(await p.inputValue('[name=course]'),'Cotton')
  assert.equal(await p.inputValue('[name=spin]'),'1400 rpm')
  assert(await p.isDisabled('[data-cmd=review]'))
  assert(await p.isEnabled('[data-cmd=apply]'))
  assert.deepEqual(await records(),[['washer','power_on','press']])
  await p.keyboard.press('Escape')
  await state('washer',{...asleep,remote_start:'on'})
  await open(0);await cmd('wakeDevice')
  await state('washer',{...ai,last_report:new Date().toISOString(),result:'Power on confirmed by appliance'})
  await p.locator('[data-cmd=review]').waitFor({timeout:7500})
  assert(await p.isDisabled('[data-cmd=review]'))
  await state('washer',{remote_start:'on',start:'unknown'})
  assert(await p.isVisible('[data-cmd=usePrior]'))
  assert(!(await text('dialog')).includes('Check the Remote Start status below'))
  await p.keyboard.press('Escape')
  await open(0)
  await p.locator('[data-cmd=usePrior]').waitFor()
  await cmd('usePrior')
  assert.equal(await p.inputValue('[name=course]'),'Cotton')
  assert.deepEqual(await records(),[['washer','power_on','press'],['washer','power_on','press']])
  await p.keyboard.press('Escape')
  await p.evaluate(()=>calls.length=0)
  await state('washer',{...asleep,connection:'Quiet',plan:'Q|'+(Math.floor(Date.now()/1000)+3600)+'|Cotton|40 °C|1400 rpm|Medium|Rinse|off|off|off'})
  await open(0)
  assert.equal(await p.locator('[data-cmd=wakeDevice]').count(),0)
  assert.equal(await p.locator('[data-cmd=cancel]').count(),1)
  await p.keyboard.press('Escape')
  await state('washer',{plan:'idle',connection:'unavailable'})
  await open(0)
  assert.equal(await p.locator('[data-cmd=wakeDevice]').count(),0)
  await p.keyboard.press('Escape')
  await state('washer',{connection:'Connected',last_report:new Date().toISOString()})
  await state('washer',{status:'Standby',course:'Cotton',temp:'40 °C',spin:'1400 rpm',soil:'Medium',rinse:'Rinse',steam:'off',turbo_wash:'off',pre_wash:'off',power:'on',remote_start:'on',start:'unknown',power_on:'unavailable',power_off:'unknown'})
  await shot('home')
  console.log((await text('#home')).replaceAll('\n',', '))
  assert.match(await text('#home'),/Remote ready/)
  await open(1);await shot('quiet');assert.equal(await p.locator('[data-cmd=review]').count(),0)
  await p.keyboard.press('Escape')
  await open(0);await cmd('later');await set('day',1);await set('hour',7);await set('minute',5)
  await shot('schedule');await cmd('review');await shot('review')
  await state('washer',{remote_start:'off',start:'unavailable'})
  assert.equal(await p.locator('[data-cmd=save]').count(),0)
  await p.keyboard.press('Escape')
  assert.deepEqual(await records(),[])
  await state('washer',{remote_start:'on',start:'unknown'})
  await open(0);await cmd('later');await set('day',1);await set('hour',7);await set('minute',5)
  await cmd('review');await cmd('save')
  await p.locator('dialog').waitFor({state:'hidden'})
  assert.match(await text('#home'),/07:05/)
  await open(0);await cmd('edit');await set('hour',9);await cmd('review');await cmd('save')
  await p.locator('dialog').waitFor({state:'hidden'})
  assert.match(await text('#home'),/09:05/)
  await open(0);await cmd('cancel');await cmd('remove');await p.locator('dialog').waitFor({state:'hidden'})
  assert.equal((await records()).filter(x=>x[1]==='plan').length,3)
  assert((await records()).every(x=>x[1]==='plan'))
  assert.match((await records())[0][2],/^W\|\d+\|Cotton\|40 °C\|1400 rpm\|Medium\|Rinse\|off\|off\|off$/)
  await open(0)
  await p.selectOption('[name=course]','Hand/Wool')
  assert(!(await text('[name=spin]')).includes('1400'))
  await cmd('reset')
  await p.selectOption('[name=temp]','30 °C')
  assert(await p.isDisabled('[data-cmd=review]'))
  await p.evaluate(()=>{for(const [id,el] of Object.entries(states))if(id.includes('.target_'))el.attributes.options.push('30 °C','1400 rpm','Medium','Rinse','Off')})
  await cmd('apply')
  await p.locator('[data-cmd=review]').waitFor()
  assert.match(await text('dialog'),/Settings reported/)
  assert.equal((await records()).filter(x=>x[1]==='apply_settings').length,1)
  assert.equal((await records()).filter(x=>x[1]==='start').length,0)
  await cmd('review');await cmd('start')
  assert.equal((await records()).filter(x=>x[1]==='start').length,1)
  await p.keyboard.press('Escape')
  await state('washer',{status:'Washing',remaining_time:'38',start:'unavailable',pause:'unknown'})
  await state('dryer',{connection:'Connected',last_report:new Date().toISOString(),status:'Drying',power:'on',remaining_time:'65',remote_start:'on',course:'Mixed Fabric',dry_level:'Cupboard',pause:'unknown'})
  await shot('running')
  await p.locator('ha-card').screenshot({path:path.join(out,'running.png')})
  await open(1);await cmd('pause');await cmd('confirm')
  assert.equal((await records()).filter(x=>x[1]==='pause').length,1)
  await p.keyboard.press('Escape')
  await state('dryer',{status:'Standby',remaining_time:'unknown',dry_mode:'Efficiency',wrinkle_care:'on',damp_alert:'off',start:'unknown',pause:'unavailable'})
  await open(1);await p.selectOption('[name=course]','Timed Dry')
  assert.equal(await p.locator('[name=time_dry] option').count(),11)
  await cmd('reset');await cmd('later');await cmd('review');await cmd('save')
  await p.locator('dialog').waitFor({state:'hidden'})
  assert.equal((await records()).at(-1)[0],'dryer')
  assert.match((await records()).at(-1)[2],/^W\|\d+\|Mixed Fabric\|Efficiency\|Cupboard\|unknown\|off\|on$/)
  await state('dryer',{remote_start:'off',start:'unavailable'})
  await open(1);assert(await p.isDisabled('[data-cmd=edit]'))
  await p.keyboard.press('Escape')
  await p.evaluate(()=>calls.length=0)
  await state('dryer',{...asleep,plan:'idle',status:'Sleep',last_power:'Sleep',last_report:new Date().toISOString()})
  await open(1)
  assert.match(await text('dialog'),/Wake the dryer/)
  await cmd('wakeDevice')
  await state('dryer',{...ai,course:'AI Dry',last_report:new Date().toISOString(),result:'Power on confirmed by appliance'})
  assert.equal(await p.locator('[data-cmd=review]').count(),0)
  await state('dryer',{remote_start:'on',start:'unknown'})
  await p.locator('[data-cmd=usePrior]').waitFor({timeout:7500})
  assert.match(await text('dialog'),/Dryer awake/)
  assert.match(await text('dialog'),/80 min/)
  await cmd('usePrior')
  assert.equal(await p.inputValue('[name=course]'),'Timed Dry')
  assert.equal(await p.inputValue('[name=time_dry]'),'80 min')
  assert.equal(await p.inputValue('[name=wrinkle_care]'),'On')
  assert(await p.isDisabled('[data-cmd=review]'))
  assert.deepEqual(await records(),[['dryer','power_on','press']])
  await p.keyboard.press('Escape')
  await open(1)
  await p.locator('[data-cmd=usePrior]').waitFor()
  await p.keyboard.press('Escape')
  const ticket=(Math.floor(Date.now()/60000)+30)*60+'|Timed Dry|unknown|unknown|80|off|on'
  await state('dryer',{...asleep,last_power:'Sleep',status:'unknown',connection:'Quiet',plan:'Q|'+ticket})
  await open(1)
  assert.match(await text('dialog'),/dryer went to sleep/)
  assert.equal(await p.locator('[data-cmd=wakeDevice]').count(),0)
  await state('dryer',{plan:'R|'+ticket})
  assert.match(await text('dialog'),/Preparing the dryer/)
  assert.equal(await p.locator('[data-cmd=cancel]').count(),1)
  await p.keyboard.press('Escape')
  assert.deepEqual(await records(),[['dryer','power_on','press']])
  for(const w of [320,390,880]){
   await p.setViewportSize({width:w,height:700})
   for(const phase of ['Off','Sleep','Standby','Rinsing','Spinning','Detecting','End','Error','Delayed','Paused']){
     await state('washer',{status:phase,remaining_time:'unknown'})
     const out=await text('#home')
     assert(!out.includes('undefined'))
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
  }
  assert.deepEqual(errors,[])
  console.log('Passed local control, scheduling, option limits, missing signal, live-state and responsive checks.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

