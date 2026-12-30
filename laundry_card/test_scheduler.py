"""Dry run the generated HA YAML in a Jinja harness. No HA or network dependency."""
import unittest
from types import SimpleNamespace
from jinja2.nativetypes import NativeEnvironment
from .scheduler import FIELDS, TARGET, BOOT_COURSE, build, helper

class Entities(dict):
    def __init__(self):
        super().__init__()
        self.input_text=SimpleNamespace()
        self.sensor=SimpleNamespace()
    def __call__(self,key):
        return self[key].state
    def add(self,key,value,at):
        self[key]=SimpleNamespace(state=value,last_changed=at)
        if key.startswith('sensor.'):setattr(self.sensor,key.split('.')[1],self[key])
        if key.startswith("input_text."):
            setattr(self.input_text,key.split('.')[1],self[key])
class Engine:
    def __init__(self,k):
        self.k=k
        self.due=1800000000
        self.now=self.due
        self.armed=self.now-300
        self.trigger={'platform':'time_pattern'}
        self.states=ss=Entities()
        self.plan=helper(k)
        self.e={}
        for key,value in {'start':'unknown','connection':'Connected','power':'on','status':'Standby',
                          'verification':'Verified','remote_start':'on','last_report':self.now-12,
                          'course':'Cotton','target_course':'Automatic','target_option':'Automatic',
                          **{k:'off' for k in FIELDS[k]}, **({'delay':'0'} if k=='washer' else {})}.items():
            self.e[key]='sensor.'+key
            ss.add(self.e[key],value,self.armed-1)
        ss.add(self.plan,'A|'+str(self.due)+'|Cotton'+'|off'*len(FIELDS[k]),self.armed)
        targets=['target_'+TARGET.get(field,field) for field in FIELDS[k]]
        for key in ['power_on','last_power','result','apply_settings',*targets]:
            self.e[key]='sensor.'+key
            ss.add(self.e[key],'Automatic' if key.startswith('target_') else 'unknown',self.armed-1)
        self.cfg=build(k,self.e)
        self.mode='ok'
        self.ops=[]
        self.env=NativeEnvironment()
        self.env.filters['as_timestamp']=lambda x:x
        def expand(ids):
            return [ss[i] for i in ([ids] if isinstance(ids,str) else ids) if i in ss]
        self.env.globals.update(state_attr=lambda *args: ['Cold','800 rpm','Medium','Rinse','Off','On','Efficiency','Iron','80 min','Cupboard'],states=ss,has_value=lambda i:i in ss and ss(i) not in ('unknown','unavailable'),
             is_state=lambda i,v:i in ss and ss(i)==v,now=lambda:self.now,as_timestamp=lambda x,d=0:x,expand=expand)
        self.sent=[]
    def evaluate(self):
        env={'trigger':self.trigger}
        def render(v):
            return self.env.from_string(v).render(**env)
        def execute(actions):
            for act in actions:
                if 'variables' in act:
                    for key,expr in act['variables'].items():env[key]=render(expr)
                elif 'condition' in act:
                    if not render(act['value_template']):raise StopIteration()
                elif 'choose' in act:
                    for branch in act['choose']:
                        if render(branch['conditions'][0]['value_template']):
                            execute(branch['sequence'])
                            break
                elif 'if' in act:
                    if render(act['if'][0]['value_template']):execute(act['then'])
                elif 'wait_template' in act:
                    if not render(act['wait_template']):raise StopIteration()
                elif 'delay' in act:
                    self.now+=2
                elif act['action']=='input_text.set_value':
                    assert act['target']['entity_id']==self.plan
                    self.states.add(self.plan,render(act['data']['value']),self.now)
                elif act['action']=='select.select_option':
                    self.states.add(act['target']['entity_id'],render(act['data']['option']),self.now)
                else:
                    assert act['action']=='button.press'
                    key=act['target']['entity_id'].split('.')[-1]
                    self.ops.append(key)
                    if key=='start':self.sent.append(act)
                    elif key=='power_on':
                        self.now+=11
                        for f,v in dict(power='on',status='Standby',connection='Connected',course='Unrelated' if self.mode=='unexpected' else BOOT_COURSE[self.k],remote_start='off' if self.mode=='lost' else 'on',result='Power on confirmed by appliance',last_report=self.now).items():
                            self.states.add(self.e[f],v,self.now)
                        if self.mode=='cancel':self.states.add(self.plan,'idle',self.now)
                    elif key=='apply_settings':
                        self.now+=4
                        for f in ['course',*FIELDS[self.k]]:
                            sel='target_'+TARGET.get(f,f)
                            wanted=self.states(self.e[sel])
                            if wanted=='Automatic':
                                wanted='off' if f in ('damp_alert','wrinkle_care') else 'unknown'
                            if f=='time_dry':wanted=wanted.removesuffix(' min')
                            self.states.add(self.e[f],wanted.lower() if wanted in ('Off','On') else wanted,self.now)
                            self.states.add(self.e[sel],'Automatic',self.now)
                        self.states.add(self.e['last_report'],self.now,self.now)
                        self.states.add(self.e['result'],'Course and requested settings match the appliance',self.now)
                        if self.mode=='mismatch':
                            field,value=('spin','1400 rpm') if self.k=='washer' else ('wrinkle_care','off')
                            self.states.add(self.e[field],value,self.now)
                        if self.mode=='rejected':self.states.add(self.e['result'],'Rejected',self.now)
                    else:raise AssertionError(key)
        try:execute(self.cfg['conditions']+self.cfg['actions'])
        except StopIteration:pass
class TestSchedule(unittest.TestCase):
    def test_half_hour_booking_after_observed_sleep_then_quiet(self):
        for mode in ('ok','lost','cancel','mismatch','rejected','changed','stale'):
            with self.subTest(mode=mode):
                e=Engine('washer')
                e.mode=mode
                e.armed=e.due-1800
                for value in e.states.values():
                    value.last_changed=e.armed-1
                def report(**changes):
                    for key,value in changes.items():
                        e.states.add(e.e[key],value,e.now)
                e.states.add(e.plan,'W|'+str(e.due)+'|Cotton|Cold|800 rpm|Medium|Rinse|off|on|off',e.armed)
                e.trigger={'platform':'state'}
                e.now=e.armed+720
                report(last_report=e.now,power='off',last_power='Off',status='Off',course='unknown')
                e.evaluate()
                self.assertTrue(e.states(e.plan).startswith('Q|'))
                e.now+=100
                report(connection='Quiet',power='unknown',status='unknown',remote_start='unknown')
                e.evaluate()
                self.assertTrue(e.states(e.plan).startswith('Q|'))
                self.assertFalse(e.ops)
                e.trigger={'platform':'time_pattern'}
                e.now=e.due-60
                e.evaluate()
                self.assertEqual(e.ops.count('power_on'),1)
                self.assertFalse(e.sent)
                e.now=e.due
                report(last_report=e.now-(48 if mode=='stale' else 10))
                if mode=='changed':report(temp='40 °C')
                e.evaluate()
                e.now+=60
                e.evaluate()
                self.assertEqual(e.ops.count('power_on'),1)
                self.assertEqual(e.ops.count('apply_settings'),int(mode not in ('lost','cancel')))
                self.assertEqual(len(e.sent),int(mode=='ok'))
                if mode=='ok':
                    self.assertEqual(e.ops,['power_on','apply_settings','start'])

    def test_washer_restore(self):
        for mode in ('ok','cancel','lost','mismatch','rejected','manual_off','late'):
            e=Engine('washer')
            e.mode=mode
            e.states.add(e.plan,'W|'+str(e.due)+'|Cotton|Cold|800 rpm|Medium|Rinse|off|on|off',e.armed)
            e.now=e.due-100
            e.trigger={'platform':'state'}
            for f,v in dict(last_report=e.now,power='off',last_power='Off',status='Off',course='unknown').items():e.states.add(e.e[f],v,e.now)
            if mode=='manual_off':e.states.add(e.e['remote_start'],'off',e.now)
            e.evaluate()
            self.assertTrue(e.states(e.plan).startswith('S|' if mode=='manual_off' else 'Q|'))
            e.trigger={'platform':'time_pattern'}
            e.now=e.due-60
            if mode!='late':e.evaluate()
            if mode=='ok':self.assertTrue(e.states(e.plan).startswith('A|'),e.ops)
            e.now=e.due
            e.states[e.e['last_report']].state=e.now
            e.evaluate()
            e.evaluate()
            self.assertEqual(len(e.sent),int(mode=='ok'),mode)
            if mode in ('late','manual_off'):self.assertFalse(e.ops)
    def test_washer_still_awake(self):
        for changed in (True,False):
            e=Engine('washer')
            e.states[e.plan].state='W'+e.states[e.plan].state[1:]
            if changed:e.states[e.e['temp']].state='changed'
            e.evaluate()
            e.evaluate()
            self.assertEqual(e.ops,[] if changed else ['start'])

    def test_quiet_without_sleep_does_not_wake(self):
        e=Engine('washer')
        e.states[e.plan].state='W'+e.states[e.plan].state[1:]
        e.now=e.due-60
        e.states[e.e['connection']].state='Quiet'
        e.states[e.e['power']].state='unknown'
        e.states[e.e['last_power']].state='Off'
        e.states[e.e['remote_start']].state='unknown'
        e.evaluate()
        e.now=e.due
        e.evaluate()
        self.assertFalse(e.ops)

    def test_exactly_once(self):
        for k in FIELDS:
            e=Engine(k)
            e.now-=10
            e.evaluate()
            self.assertFalse(e.sent)
            e.now+=10
            e.evaluate()
            e.evaluate()
            self.assertEqual(len(e.sent),1)
            self.assertTrue(e.states(e.plan).startswith('D|'))
    def test_fails_closed(self):
        for k in FIELDS:
            cases={'remote_start':'off','power':'off','status':'Off','course':'Drum Care','start':'unavailable',
                   'last_report':1799999940,'verification':'unknown','connection':'Quiet','target_option':'On',
                   FIELDS[k][0]:'changed',**({'delay':'3'} if k=='washer' else {})}
            for field,value in cases.items():
                with self.subTest(model=k,field=field):
                    e=Engine(k)
                    e.states[e.e[field]].state=value
                    e.evaluate()
                    self.assertFalse(e.sent)
                    self.assertTrue(e.states(e.plan).startswith('S|'))
    def test_rearm_missed_and_cancel(self):
        for k in FIELDS:
            for fail in ['rearm','past','cancel','manual','missing']:
                e=Engine(k)
                if fail=='rearm':e.states[e.e['remote_start']].last_changed=e.armed+1
                if fail=='past':e.now+=30
                if fail=='cancel':e.states[e.plan].state='idle'
                if fail=='manual':e.trigger={}
                if fail=='missing':del e.states[e.e['start']]
                e.evaluate()
                self.assertFalse(e.sent)

if __name__=='__main__':unittest.main()

