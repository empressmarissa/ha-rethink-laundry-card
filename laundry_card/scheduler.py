"""One-shot HA automations. Persist a due time and a fingerprint of the reported panel, never a command."""
import json
from pathlib import Path

FIELDS = {
    'washer': 'temp spin soil rinse steam turbo_wash pre_wash'.split(),
    'dryer': 'dry_mode dry_level time_dry damp_alert wrinkle_care'.split(),
}
TARGET = {
    'turbo_wash': 'turbo', 'pre_wash': 'prewash',
    'dry_mode': 'mode', 'damp_alert': 'damp',
}
BOOT_COURSE = {'washer': 'AI Wash', 'dryer': 'AI Dry'}


def helper(key):
    # The blueprint replaces this example ID with the user's text helper.
    return 'input_text.example_' + key + '_plan'


def options(key):
    return json.loads(Path(__file__).with_name(key + '-options.json').read_text())


def parts(key,e):
    plan=helper(key)
    snapshot=['course', *FIELDS[key]]
    current='['+', '.join("states('%s')"%e[f] for f in snapshot)+"] | join('|')"
    interlocks=['status','power','connection','remote_start','verification',*snapshot]
    seen='['+', '.join("'%s'"%e[f] for f in interlocks)+']'
    guard=[
        "trigger is defined and trigger.platform | default('') == 'time_pattern'",
        "due | int(0) > 0 and due | int(0) % 60 == 0",
        "0 <= as_timestamp(now()) - due | int(0) < 15",
        "0 < due | int(0) - armed | float(0) < 180000",
        f"ticket == 'A|' ~ (due | int(0)) ~ '|' ~ ({current})",
        f"not is_state('{e['start']}','unavailable') and expand('{e['start']}') | count == 1",
        f"has_value('{e['course']}') and states('{e['course']}') not in ['Drum clean','Drum Care']",
        f"0 <= as_timestamp(now()) - as_timestamp(states('{e['last_report']}'),0) <= 45",
        f"expand({seen}) | count == {len(interlocks)}",
        f"(expand({seen}) | map(attribute='last_changed') | map('as_timestamp') | max) <= armed | float(0)",
        f"'unavailable' not in (expand({seen}) | map(attribute='state') | list)",
        *[f"is_state('{e[f]}','{v}')" for f,v in [('power','on'),('connection','Connected'),('remote_start','on'),('verification','Verified'),('status','Standby')]],
        *[f"is_state('{e[f]}','Automatic')" for f in e if f.startswith('target_')]]
    if 'delay' in e: guard.append(f"states('{e['delay']}') | float(-1) == 0")
    live='{{ '+ ' and\n   '.join('('+v+')' for v in guard)+' }}'
    due="{{ ticket.split('|')[1] | int(0) if ticket.startswith('A|') else 0 }}"
    variables={'ticket':"{{ states('"+plan+"') }}",'due':due,'armed':"{{ as_timestamp(states."+plan+".last_changed, 0) if has_value('"+plan+"') else 0 }}"}
    return variables,live

def basic(key,e):
    plan=helper(key)
    variables,live=parts(key,e)
    def test(value):return {'condition':'template','value_template':value}
    def store(value):
        return {'action':'input_text.set_value','target':{'entity_id':plan},'data':{'value':value}}
    # Consume first, check again, then issue one press. Never catch up or retry.
    marker="{{ 'S|' ~ due }}"
    unchanged="{{ states('"+plan+"') == ticket and due | int(0) > 0 and as_timestamp(now()) >= due | int(0) }}"
    consumed="{{ states('"+plan+"') == 'S|' ~ due }}"
    return {
        'alias':'Rethink Laundry start '+key,
        'description':'Local one-time start from the Laundry card. Missed times and changed panel settings are skipped.',
        'mode':'single',
        'triggers':[{'trigger':'time_pattern','seconds':'0'}],
        'conditions':[test("{{ states('"+plan+"').startswith('A|') }}")],
        'actions':[
            {'variables':variables},
            test(unchanged),
            store(marker),
            test(consumed),
            test(live),
            {'action':'button.press','target':{'entity_id':e['start']}},
            test(consumed),
            store("{{ 'D|' ~ due }}"),
        ],
    }


def build(key,e):
    cfg=basic(key,e)
    table=options(key)
    plan=helper(key)
    snapshot=['course',*FIELDS[key]]
    fields=[TARGET.get(f, f) for f in snapshot]
    def wrap(expr):return '{{ '+expr+' }}'
    def test(expr):return {'condition':'template','value_template':wrap(expr)}
    def state(f):return "states('"+e[f]+"')"
    def is_(f,v):return "is_state('"+e[f]+"','"+v+"')"
    def available(f):return f"(expand('{e[f]}')|count == 1 and not is_state('{e[f]}','unavailable'))"
    def target(f,service,data=None):
        out={'action':service,'target':{'entity_id':e[f]}}
        if data:out['data']=data
        return out
    def press(f):return target(f,'button.press')
    def store(expr):return {'action':'input_text.set_value','target':{'entity_id':plan},'data':{'value':wrap(expr)}}
    def wait(expr,secs):
        return {'wait_template':wrap(expr),'timeout':{'seconds':secs},'continue_on_timeout':False}
    def branch(expr,actions):
        return {'conditions':[test(expr)],'sequence':actions}
    readplan="states('"+plan+"')"
    same=readplan+" == ticket"
    restoring=readplan+" == 'R' ~ ticket[1:]"
    current="(["+', '.join(state(f) for f in snapshot)+"] | join('|'))"
    match="("+current+" == ticket.split('|', 2)[2])"
    fresh="(0 <= as_timestamp(now()) - as_timestamp("+state('last_report')+",0) <= 45)"
    verified=is_('verification','Verified')
    no_delay=state('delay')+" | float(-1) == 0" if 'delay' in e else 'true'
    clean=' and '.join([is_('target_'+f,'Automatic') for f in fields]+[no_delay])
    connected=is_('connection','Connected')
    on=' and '.join([verified,connected,fresh,is_('power','on'),is_('status','Standby'),is_('remote_start','on')])
    ready=' and '.join([on,available('start'),clean])
    now='as_timestamp(now())'
    clock="trigger is defined and trigger.platform | default('') == 'time_pattern'"
    panel="trigger is defined and trigger.platform | default('') == 'state'"
    remote_since="as_timestamp(states."+e['remote_start']+".last_changed, 0)"
    standby_sleep=' and '.join([is_('power','off'),state('status')+" in ['Off','Sleep']",state('last_power')+" == "+state('status'),
        fresh,verified,connected,is_('remote_start','on'),remote_since+' <= armed | float(0)',clean])
    # W = armed in verified standby. Q requires an observed Off or Sleep transition
    # with the original Remote Start still on. Unknown alone never authorizes wake.
    watch=[e[f] for f in ['remote_start','power','status','verification',*snapshot]]
    cfg['triggers'].append({'trigger':'state','entity_id':watch,'to':None,'for':{'seconds':2}})
    cfg['conditions']=[test(readplan+"[:2] in ['A|','W|','Q|','R|']")]
    variables=cfg['actions'][0]['variables']
    variables['due']=wrap("ticket.split('|')[1] | int(0) if '|' in ticket else 0")
    vars_action=cfg['actions'][0]
    default=cfg['actions'][1:]
    default[3]['value_template']=default[3]['value_template'].replace("ticket == 'A|' ~","ticket[:2] in ['A|','W|'] and ticket[2:] == ")
    cfg['max_exceeded']='silent'
    failed=store("'S|' ~ due")
    settings={}
    for i,f in enumerate(fields):
        value=f"values_at_booking[{i+2}]"
        if f in ('steam','prewash','turbo','damp','wrinkle_care'):
            value="("+value+" | capitalize)"
        if f=='time_dry':
            value="("+value+" ~ ' min')"

        settings[f]=wrap(value if i==0 else f"{value} if '{f}' in offered else 'Automatic'")
    # After an observed sleep, power on only once. There is no operation
    # to enable Remote Start. Wait for the machine to supply the signal.
    booking={'variables':{
        'values_at_booking':wrap("ticket.split('|')"),
        'offered':wrap("("+json.dumps(table,ensure_ascii=False)+").get(values_at_booking[2], [])"),
        **{'want_'+f:v for f,v in settings.items()}}}
    supported="want_course in "+json.dumps(list(table),ensure_ascii=False)
    valid=supported+" and "+' and '.join(f"want_{f} not in ['unknown','unavailable','Unknown','Unavailable','']" for f in fields)
    if key=='dryer':
        valid+=" and (want_time_dry == 'Automatic' or want_time_dry in ['20 min','30 min','40 min','50 min','60 min','80 min','100 min','120 min','150 min','180 min'])"
    remaining="due | int(0) - as_timestamp(now())"
    restore_ok=restoring+" and "+on+" and "+remaining+" > 4"
    selectable=' and '.join(["(want_"+f+" == 'Automatic' or want_"+f+" in (state_attr('"+e['target_'+f]+"','options') or []))" for f in fields[1:]])
    exact=' and '.join([state('target_'+f)+" == want_"+f for f in fields])
    apply=[test(restore_ok),target('target_course','select.select_option',{'option':wrap('want_course')}),
           wait(state('target_course')+' == want_course and '+selectable,5)]
    for f in fields[1:]:
        apply.append({'if':[test("want_"+f+" != 'Automatic'")],'then':[test(restore_ok),target('target_'+f,'select.select_option',{'option':wrap('want_'+f)})]})
    apply.extend([wait(exact+' and '+available('apply_settings'),5),
                  test(restore_ok+' and '+exact+" and "+no_delay+" and "+state('course')+" == boot_course"),
                  press('apply_settings'),
                  wait(ready+' and '+match+" and "+state('result')+" in ['Course and requested settings match the appliance','Course reported. Check each option on the panel']",17)])
    wake_ok=" and ".join([same,verified,clean,available('power_on'),state('last_power')+" in ['Off','Sleep']",
        "("+state('connection')+" in ['Quiet','Connected'])","("+state('remote_start')+" in ['on','unknown'])",
        "("+state('power')+" in ['off','unknown'])","("+state('status')+" in ['Off','Sleep','unknown'])",
        "0 < due | int(0) - armed | float(0) < 180000","due | int(0) % 60 == 0",f"ticket.split('|') | count == {len(snapshot)+2}"])
    prepare=[test(wake_ok),booking,test(valid),test(same),store("'R' ~ ticket[1:]"),test(restoring+" and "+available('power_on')),
        press('power_on'),wait(ready+' and '+is_('result','Power on confirmed by appliance'),21),
        {'delay':{'seconds':2}},test(restoring+' and '+ready),
        {'variables':{'boot_course':wrap(state('course'))}},
        test(f"boot_course in [{BOOT_COURSE[key]!r},want_course]"),
        {'if':[test('not '+match)],'then':apply},
        test(restoring+' and '+ready+' and '+match+' and '+remaining+' > 2'),
        store("'A' ~ ticket[1:]")]
    cfg['description']=f'Local scheduled {key} start. Restore settings only after an observed armed sleep. No late starts or retries.'
    # R can never activate Start. If preparation aborts, consume it as
    # skipped at the due tick. Only a verified restoration returns to A.
    cfg['actions']=[vars_action,test(same+' and due | int(0) > 0'),
        {'choose':[
            branch(clock+' and '+now+' >= due | int(0)',default),
            branch(clock+" and ticket.startswith('Q|') and 48 <= "+remaining+" <= 60",prepare),
            branch(panel+" and ticket.startswith('W|') and "+standby_sleep,[store("'Q' ~ ticket[1:]")]),
            branch(panel+" and ticket.startswith('W|') and not ("+on+' and '+match+')',[failed]),
            branch(panel+" and ticket.startswith('Q|') and ("+is_('power','on')+' or '+is_('remote_start','off')+')',[failed]),
        ]}]
    return cfg

