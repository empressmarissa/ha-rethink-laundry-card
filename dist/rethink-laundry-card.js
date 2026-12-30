// Local Rethink Laundry card. No polling of appliances, external resources or credentials.
const STYLE="\n*{box-sizing:border-box}\n:host{\n color-scheme:light;--bg:#edf1f5;--card:#fff;--fg:#182435;--sub:#56687a;--hair:#dbe2ea;\n --faint:#e4e9ef;--selected:#182b40;--inverse:white;--shadow:0 2px 3px #16283a05,0 6px 15px -9px #112b4530;\n --ice:#e6f4ff;--sea:#0966ba;--amber:#a54b04;--peach:#ffefd9;\n --idle-bg:#eef1f4;--idle:#536475;--positive:#087659;--positive-bg:#d9f6e8;\n --bad:#bc314f;--bad-bg:#ffe8eb;--hold:#7852ad;--hold-bg:#f0e9fb;\n --sky:#d5e7ee;--tile:#b8d2dc;--sun:.43;--shelf:#eabe88;--trim:#b87d54;--bench:#b1c2cc;\n --water:#109eff;--flame:#ff963b;--show:1;\n font:14px/1.35 \"Inter\",\"Adwaita Sans\",system-ui,sans-serif;\n font-synthesis:none;\n}\n:host([data-mode=dark]){\n color-scheme:dark;--bg:#0e151e;--card:#1b2532;--fg:#f2f6fa;--sub:#aabbcc;--hair:#314051;--faint:#303e4d;\n --selected:#e0eafa;--inverse:#132032;--shadow:0 3px 14px #0002;\n --ice:#193b57;--sea:#80caff;--amber:#ffbd75;--peach:#493626;\n --idle-bg:#303c4c;--idle:#b1c3d6;--positive:#70e1bd;--positive-bg:#193f3c;\n --bad:#ff9aab;--bad-bg:#512936;--hold:#c8afff;--hold-bg:#3e305e;\n --sky:#243c50;--tile:#395369;--sun:.11;--shelf:#a87d5c;--trim:#765748;--bench:#384755;--show:.87;\n}\nbody{margin:0;color:var(--fg);background:var(--bg);-webkit-font-smoothing:antialiased}\nbutton{color:inherit;font:inherit;border:0;padding:0;cursor:pointer;background:none;text-align:inherit;-webkit-tap-highlight-color:transparent;border-radius:10px}\nbutton:focus-visible{outline:3px solid #009ff5;outline-offset:3px;z-index:4}\nbutton:active{opacity:.82}\nsvg{display:block;flex-shrink:0;overflow:visible}\n.ico{display:inline-block;width:1em;height:1em;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.14em}\nmain{width:min(1140px,100% - 32px);margin:clamp(28px,7vh,86px) auto 40px}\nnav,header,.switches,.controlbar,.heading,.title,.tools,.chip,.label,.readout,.meta,.time,.dialogHead,.dataRow,.cellTitle,.circle-head,.rowTime,.caption,.foot{display:flex;align-items:center}\nheader,nav,.controlbar,.heading,.cellTitle,.circle-head,.caption,.footer,.dataRow,.foot{justify-content:space-between}\n.heading{justify-content:flex-start;gap:14px}\nh1,h2,p{margin:0}h1{font-size:30px;font-weight:720;letter-spacing:-.95px;line-height:1.18}\nheader p{font-size:14px;margin-top:5px;color:var(--sub)}\n.tools,.switches{gap:4px;padding:4px;border:1px solid var(--hair);border-radius:14px;background:var(--card)}\n.tools button,.switches button{border-radius:10px;display:flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 13px;font-size:13px;font-weight:570;color:var(--sub)}\n.tools button{min-width:36px;padding:0 10px;font-size:18px}\nbutton[aria-pressed=true]{color:var(--inverse);background:var(--selected)}\n.controlbar{margin:28px 0 34px;gap:8px;flex-wrap:wrap}\n.switches{flex-wrap:wrap}\n.caption{color:var(--sub);font-size:13px;gap:8px}.caption .ico{font-size:16px}\n.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px}\n.preview{display:flex;flex-direction:column;container-type:inline-size}\n.title{gap:8px;font-size:15px;font-weight:680;letter-spacing:-.25px}\n.letter{font-weight:730;font-size:12px;line-height:24px;width:24px;border:1px solid var(--hair);border-radius:8px;background:var(--card);text-align:center;letter-spacing:0}\n.size{font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}\n.heading{justify-content:space-between;margin:0 1px 14px}\n.card{background:var(--card);border-radius:20px;box-shadow:var(--shadow);border:1px solid color-mix(in srgb,var(--hair) 85%,transparent);overflow:hidden}\n.machine{--tone:var(--sea);--wash:var(--ice);--pop:var(--water);position:relative;min-width:0}\n.machine.d{--tone:var(--amber);--wash:var(--peach);--pop:var(--flame)}\n.machine.dim{--tone:var(--idle);--wash:var(--idle-bg);--pop:#8697a9}\n.machine.good{--tone:var(--positive);--wash:var(--positive-bg);--pop:#19c394}\n.machine.fault{--tone:var(--bad);--wash:var(--bad-bg);--pop:#fa6278}\n.machine.hold{--tone:var(--hold);--wash:var(--hold-bg);--pop:#b689ff}\n.machine.cool{--tone:var(--sea);--wash:var(--ice);--pop:var(--water)}\n.machine:focus-visible{outline-offset:-3px}\n.machine:hover{background-color:color-mix(in srgb,var(--pop) 5%,var(--card))}\n.name{font-weight:670;letter-spacing:-.4px;font-size:15px}\n.chip{display:inline-flex;font-weight:650;font-size:11.5px;line-height:21px;gap:4px;letter-spacing:-.1px;padding:0 7px;border-radius:7px;background:var(--wash);color:var(--tone);white-space:nowrap;min-width:0}\n.chip .ico{font-size:13px}\n.sub{font-size:13px;color:var(--sub);letter-spacing:-.17px}\n.trim{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}\n.time{align-items:baseline;color:var(--fg);font-weight:700;letter-spacing:-.65px;font-size:23px;line-height:1.1;white-space:nowrap;font-variant-numeric:tabular-nums}\n.time small{align-self:baseline;margin:0 0 0 2px;font-size:.64em;font-weight:590;letter-spacing:-.3px}\n.time small+span{margin-left:4px}\n.time.word{color:var(--tone);font-size:18px;font-weight:650;letter-spacing:-.37px;white-space:normal}\n.eta{font-size:12px;font-weight:540;display:flex;align-items:center;gap:4px;line-height:1.3;letter-spacing:-.1px;white-space:nowrap;color:var(--sub);font-variant-numeric:tabular-nums}\n.eta .ico{width:13px;height:13px;stroke-width:1.85}\n.room{position:relative}\n.roomArt{display:block;width:100%;height:auto;overflow:hidden}\n.room .pair{display:grid;grid-template-columns:1fr 1fr}\n.room .pair:after{position:absolute;height:71px;width:1px;left:50%;bottom:14px;content:'';background:var(--faint)}\n.room .machine{position:static;padding:13px 15px 14px;min-height:99px;border-radius:0 0 17px 17px}\n.room .machine:hover:after{background:linear-gradient(transparent 8%,#afc9de12)}.room .machine:after{content:'';position:absolute;top:0;width:50%;height:100%}\n.room .w:after{left:0}.room .d:after{right:0}\n.room .sub{display:block;margin:4px 0 8px}\n.room .readout{justify-content:space-between;align-items:center;gap:3px}\n.room .time.word{font-size:16px;line-height:25.3px}\n.cellTitle{gap:4px}\n.room .cellTitle .name{font-size:15px}\n.room .machine .chip{padding:0 6px}\ndialog{padding:0;border:1px solid var(--hair);width:min(370px,100% - 26px);background:var(--card);color:var(--fg);border-radius:24px;box-shadow:0 32px 68px #06183230;overflow:auto}\n.cycle{animation:tumble 6s linear infinite;transform-origin:0 0}\n.toss{animation:tumble 3s linear infinite reverse}\n@keyframes tumble{to{transform:rotate(360deg)}}\n.shimmer{animation:shimmer 3s ease-in-out infinite alternate}\n@keyframes shimmer{0%{transform:translate(-3px,1px)}100%{transform:translate(3px,-1px)}}\n.bubble{animation:bubble 3s ease-in-out both infinite}\n@keyframes bubble{0%{opacity:0;translate:0 4px}30%{opacity:.95}100%{opacity:0;translate:1px -11px}}\n.heat{animation:heat 2s ease-in-out infinite}\n@keyframes heat{0%,100%{opacity:.42;translate:0 2px}48%{opacity:1;translate:0 -1px}}\n:host.freeze *{animation-play-state:paused!important}\n@media (prefers-reduced-motion:reduce){*{animation:none!important}}\n:host{--accent:#116dc1;--fill:#f4f7fa;--active:#196ec0;--active2:#f0f8ff;--tip:#614480;--tipbg:#f4effb}\n:host([data-mode=dark]){--fill:#243141;--accent:#79c4ff;--active:#1778c8;--active2:#18324b;--tip:#d3afff;--tipbg:#362a4e}\nbody{min-height:100vh}\nmain{width:min(380px,100% - 28px);margin:clamp(16px,9vh,112px) auto 24px}\nh1{font-size:26px;letter-spacing:-.7px}\nheader p{font-size:13px;margin-top:3px}\n#home{margin:24px 0 0;container-type:inline-size}\n.room .pair:after{top:calc(34.73cqw + 13px);height:auto;bottom:14px}\n.room .machine{display:flex;flex-direction:column;justify-content:flex-start;gap:6px;min-height:0;padding:13px 15px}\n.room .cellTitle,.room .sub,.room .readout{width:100%;margin:0}\n.room .name{letter-spacing:-.2px}\n.room .readout{margin:1px 0}\n.room .time{font-size:21px}\n.room .chip{font-size:11.5px}\n.radio,.read,.spread,.boxHead,.setting-head,.actions,.step,.chipline,.labels,.summaryRow,.timing,.choice,.textIcon,.row,.btn,.bar,.notice,.note,.tab{display:flex;align-items:center}\n.radio{gap:5px;font-weight:625;font-size:12px;padding:2px 0 0;color:var(--sub)}\n.radio .ico{width:15px;height:15px;stroke-width:2}\n.radio.ready{color:var(--positive)}\n.radio.live{color:var(--tone)}\n.radio .go{margin-left:auto;color:var(--sub)}\n.room .radio{width:100%}\n.room .radio.ready{margin-top:1px;background:var(--positive-bg);padding:5px 7px;border-radius:8px;line-height:16px}\n.room .radio.ready .go{color:inherit}\n.room .radio.unarmed,.room .radio.locked{background:var(--fill);padding:5px 7px;border-radius:8px;line-height:16px;margin-top:auto}\n.room .radio.locked{color:var(--sub)}\n.room .radio.ready,.room .radio.unarmed,.room .radio.locked{margin-top:auto}\n.room .sub{padding-bottom:1px}\n.chip.neutral{background:var(--fill);color:var(--sub)}\n.under{margin:15px 0 22px}\n#guide{font-size:13px;letter-spacing:-.03px;color:var(--sub);line-height:1.55;display:flex;align-items:start;gap:9px}\n#guide .ico{width:18px;height:18px;margin-top:2px}\n.lab{border-top:1px solid var(--hair);padding-top:17px}\n.caption{margin:0 0 10px 0}\n.caption strong{color:var(--fg);font-weight:620;font-size:14px}\n.switches{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:5px}\n.switches button{min-height:35px;padding:0 4px;font-weight:545}\n.foot{margin:13px 0 0;border:none;padding:0;font-size:12px;gap:6px;flex-wrap:wrap}\n.foot span,.foot button{display:flex;align-items:center;gap:5px}\n.foot button{padding:5px 0}\ndialog{width:min(404px,100% - 24px);max-width:100%;max-height:min(94dvh,850px);padding:0;overscroll-behavior:contain}\ndialog::backdrop{background:#09152659;backdrop-filter:blur(4px)}\ndialog[open]{animation:enter .2s ease-out}\n@keyframes enter{from{transform:translateY(12px);opacity:.2}}\n.panel{padding:0 20px;position:relative;font-size:14px;--button:var(--active);--control:var(--tone);--pale:var(--wash);--soft:color-mix(in srgb,var(--wash) 52%,var(--card))}\n.panel.d{--button:#ae5209}\n.panel .boxHead{justify-content:flex-start;gap:12px;padding:17px 0 14px;background:var(--card);border-bottom:1px solid var(--faint);margin-bottom:15px}\n.boxHead .unit{width:44px}\n.boxHead h2{font-size:20px;letter-spacing:-.5px;font-weight:680;line-height:1.2}\n.boxHead .labels{gap:10px}\n.boxHead .radio{font-size:12.5px}\n.dismiss{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--fill);margin-left:auto;align-self:start;color:var(--sub);font-size:18px}\nselect,input{font:inherit;border:0;color:inherit;min-width:0;background:transparent;outline-offset:2px}\nselect{appearance:none;display:block;width:100%;cursor:pointer;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-.19px;padding:0 24px 0 0}\noption{background:var(--card);color:var(--fg)}\n.field{display:flex;flex-direction:column;position:relative;border:1px solid var(--hair);background:var(--card);border-radius:13px;gap:4px;padding:9px 11px;min-width:0}\n.field:hover{border-color:var(--control)}\n.field .hint{display:flex;align-items:center;gap:5px;font-weight:535;font-size:11.8px;color:var(--sub)}\n.field .hint .ico{width:14px;height:14px}\n.field select{font-size:14px;line-height:20px;font-weight:640;position:static;padding-right:25px}\n.field .value{font-size:14px;font-weight:640;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:16px}\n.field .chev{position:absolute;right:9px;bottom:12px;color:var(--sub);display:flex;pointer-events:none}\n.field .chev .ico{width:14px;transform:rotate(90deg)}\n.field select{opacity:0;position:absolute;inset:0;height:100%;padding:0;font-weight:500;font-size:16px}\n.field:focus-within{outline:2px solid var(--control)}\n.field.programme{padding:10px 13px;border-color:color-mix(in srgb,var(--control) 22%,var(--hair));background:var(--soft);gap:3px}\n.programme .value{font-size:17px;line-height:23px;letter-spacing:-.37px}\n.field.programme .chev{bottom:22px;right:14px;color:var(--control)}\n.field.programme .chev .ico{width:18px;height:18px}\n.programme .hint{color:var(--tone);font-weight:640}\n.split,.extras{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}\n.split .field:only-child,.split .field:nth-child(3):last-child{grid-column:span 2}\n.extras{grid-template-columns:repeat(var(--n),minmax(0,1fr))}\n.extras .field{padding:9px 10px;gap:3px;background:var(--fill);border:1px solid transparent}\n.extras .field.chosen{color:var(--control);background:var(--pale)}\n.extras .field .chev{bottom:11px;right:8px}\n.extras .hint{font-size:12px}\n.textIcon{gap:6px}.textIcon .ico{font-size:16px}\n.setting-head,.bar,.spread,.summaryRow,.row{justify-content:space-between;gap:8px}\n.setting-head,.bar{font-weight:650;font-size:14px;letter-spacing:-.25px}\n.setting-head{margin:0 0 10px}\n.bar{margin:16px 0 9px}\n.minor{font-weight:565;font-size:12.5px;color:var(--control);padding:2px 0}\n.minor:disabled{color:var(--sub);cursor:default}\n.detailHint{margin:9px 0 3px}\n.notice{color:var(--sub);font-size:12.5px;line-height:1.48;background:var(--fill);border-radius:12px;margin:12px 0 0;gap:9px;padding:11px 12px}\n.notice .ico{font-size:17px}\n.notice.yes{background:var(--positive-bg);color:var(--positive)}\n.notice.planned{background:var(--tipbg);color:var(--tip)}\n.actions{position:sticky;bottom:0;padding:15px 0 17px;gap:8px;background:var(--card);z-index:3}\n.actions:before{content:'';position:absolute;top:-9px;left:0;right:0;height:10px;background:linear-gradient(transparent,var(--card));pointer-events:none}\n.btn{justify-content:center;flex:1;gap:7px;min-height:43px;border-radius:12px;font-size:13.6px;font-weight:645;letter-spacing:-.1px;line-height:1.27;padding:8px 7px;text-align:center}\n.btn .ico{font-size:15px}\n.btn.main{background:var(--button);color:white}\n.btn.alt{background:var(--fill);color:var(--fg)}\n.btn:disabled{background:var(--fill);color:var(--sub);opacity:.65;cursor:default}\n.preview-tag{font-size:11px;font-weight:550;letter-spacing:.1px;color:var(--sub);display:flex;align-items:center;gap:5px}\n.readout .eta{font-size:12px}\n.summaryRow{font-size:13px;padding:10px 0;border-bottom:1px solid var(--faint);align-items:flex-start}\n.summaryRow span{color:var(--sub)}.summaryRow strong{font-weight:605;text-align:right}\n.summaryRow:last-child{border-bottom:0}\n.lead{padding:2px 0 6px;font-size:18px;letter-spacing:-.45px;font-weight:670;line-height:1.27}\n.tagTime{padding:13px 14px;border-radius:15px;background:var(--soft);margin-top:4px}\n.tagTime .label{font-weight:665;color:var(--control);gap:6px}\n.tagTime .eta{margin-top:5px}\n.tagTime .time{font-size:19px}\n@media(max-width:520px){dialog{max-height:95dvh;width:100%;margin:auto 0 0;border-radius:23px 23px 0 0;max-width:none}.actions{padding-bottom:calc(14px + env(safe-area-inset-bottom))}main{margin-top:25px}#home{margin:20px 0 0}.panel{padding:0 16px}.boxHead .unit{width:37px}.panel .boxHead{padding:14px 0 12px;margin-bottom:12px}.btn{min-height:45px}}\n@media(max-width:360px){.panel{padding:0 11px}.extras .field{padding:8px}.field .value{font-size:13px}.btn{font-size:12.5px}.tools button{padding:0 5px}.switches button{font-size:12px}h1{font-size:24px}header p{font-size:12px}.panel .boxHead{gap:8px}.dialogHead .name{font-size:16px}.step{gap:3px!important}.foot{font-size:11px}}\n@container(max-width:345px){.room .machine{padding:12px 10px}.room .time{font-size:19px}.room .name{font-size:14px}.room .chip{font-size:11px}.room .radio{font-size:11.5px}.room .chip .ico{display:none}.room .eta{font-size:11px}}\n@container(max-width:310px){.room .machine{padding:11px 8px}.room .chip{font-size:10px;padding:0 4px}.room .radio{font-size:11px;gap:3px}.room .radio .ico{width:13px}.room .time{font-size:17px}.room .time.word{font-size:13px}.room .sub{font-size:12px}.room .name{font-size:13px}.eta .ico{display:none}}\n@media(prefers-reduced-motion:reduce){*{animation:none!important}}\n.room .chip.neutral{background:var(--fill);color:var(--sub)}\n.panel .chip{padding:0 7px;font-size:11.5px}\n.panel .notice{margin:12px 0}\n.panel .actions{padding-top:12px}\n.record{font-size:12px;color:var(--sub);padding:11px 1px 0;line-height:1.55;display:flex;align-items:flex-start;gap:7px}\n.record .ico{margin-top:1px;font-size:16px}\n.record strong{font-weight:620;color:var(--fg)}\n.panel .inline{font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:5px;color:var(--sub);min-height:32px}\n.subbar{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--hair);padding:6px 0 12px;gap:5px}\n.btn.main:disabled{background:var(--fill);color:var(--sub)}\n.btn.alt{background:var(--soft);color:var(--tone)}\n.btn.alt:disabled{background:var(--fill);color:var(--sub)}\n.panel .aux{display:flex;align-items:center;gap:5px;color:var(--sub);font-size:11.5px}\n.statusLine{display:flex;align-items:center;gap:6px;margin:6px 0;font-size:13px;font-weight:640;color:var(--tone)}\n.sampleLink{border-radius:8px;color:var(--sub);font-weight:600;padding:8px 0;font-size:12px}\n.sampleLink:hover{text-decoration:underline}\n.mini{display:flex;align-items:center;gap:6px}\n.note{line-height:1.45;font-size:13px;color:var(--sub);margin:10px 0 15px}\n.panel .inline .ico{font-size:15px}\n.record .ico, .panel .aux .ico{color:var(--sub)}\n.colorIcon{height:30px;width:30px;border-radius:10px;display:grid;place-items:center;background:var(--card);color:var(--tone)}\n.panel .field[data-option=rinse] .value{font-size:13.5px;letter-spacing:-.24px}\n@media(max-width:360px){.panel .field[data-option=rinse] .value{font-size:12px}.panel .field .chev{right:7px}.panel .field{padding-left:9px;padding-right:8px}.panel .extras .field{padding:7px}.panel .extras .hint{font-size:11.5px}}\n@media(max-width:330px){.panel .field[data-option=rinse] .value{font-size:11.5px}.boxHead .labels{gap:6px}.switches button{font-size:11.8px}.panel .extras .hint{font-size:11px}.room .radio{font-size:10.8px}}\n:host.freeze dialog[open]{animation:none}\n.panel h3{margin:0}\n.btn .ico{flex-shrink:0}\n.room .machine .radio{white-space:nowrap;letter-spacing:-.21px}\n.panel .field[data-option=rinse] .value{padding-right:12px}\n.dialogFoot{height:auto}\n.titleHint{font-size:12px;line-height:1.55;color:var(--sub)}\n.panel .field .chev{bottom:11px}\n.panel .field.programme .chev{bottom:22px}\n@container(max-width:325px){.radio.locked .ico{width:12px}.room .radio.locked .go{display:none}}\n.panel.machine:hover{background:var(--card)}\n.panel .record{padding-bottom:5px}\n.panel .minor:disabled{opacity:.68}\n.panel .summaryRow strong{max-width:70%}\n\n.timingBlock{border-top:1px solid var(--faint);padding-top:12px;margin:14px 0 3px}\n.timingLine,.timingLine strong,.whenSwitch,.timingHint,.numbers,.picker,.due,.dateBanner,.dateBanner>div:first-child{display:flex;align-items:center}\n.timingLine{justify-content:space-between;gap:6px}\n.timingLine strong{gap:7px;font-size:14px;font-weight:650;letter-spacing:-.25px}\n.timingLine strong .ico{width:17px;height:17px;color:var(--sub)}\n.whenSwitch{background:var(--fill);border-radius:12px;padding:4px;gap:3px}\n.whenSwitch button{display:grid;place-items:center;min-height:32px;padding:1px 14px;min-width:76px;color:var(--sub);font-weight:620;font-size:13px;border-radius:9px}\n.whenSwitch button[aria-pressed=true]{color:white;background:var(--button);box-shadow:0 1px 4px #07192a15}\n.pickers{display:grid;grid-template-columns:1fr 1.26fr;gap:8px;margin-top:10px;font-variant-numeric:tabular-nums}\n.numbers{gap:5px;font-weight:650;font-size:18px;min-width:0}\n.picker{position:relative;cursor:pointer;min-height:46px;background:var(--card);border:1px solid var(--hair);border-radius:12px;flex:1;justify-content:center;gap:6px;font-size:18px;font-weight:640;letter-spacing:-.4px}\n.picker.day{font-size:14px;letter-spacing:-.21px;padding:0 12px;justify-content:space-between}\n.picker .ico{font-size:14px;color:var(--sub);transform:rotate(90deg)}\n.picker:hover{border-color:var(--control)}\n.picker:focus-within{outline:2px solid var(--control)}\n.picker select{opacity:0;position:absolute;inset:0;height:100%;font-size:16px;padding:0}\n.timingHint{gap:6px;font-size:12px;color:var(--control);font-weight:560;letter-spacing:-.07px;margin:10px 0 6px}\n.timingHint .ico{font-size:14px}\n.timingBlock+.actions{margin-top:5px}\n.chip.planned{background:var(--wash);color:var(--tone)}\n.due{gap:5px;width:100%;line-height:24px;color:var(--tone);font-size:16px;margin:1px 0;font-variant-numeric:tabular-nums}\n.due .ico{font-size:16px}\n.due strong{font-size:18px;letter-spacing:-.44px;font-weight:680}\n.due span{color:var(--sub);font-size:12px;letter-spacing:-.15px;margin-left:auto}\n.due.missed{color:var(--bad)}\n.notice.missed{background:var(--bad-bg);color:var(--bad)}\n.dateBanner{gap:12px;background:var(--soft);border:1px solid color-mix(in srgb,var(--control) 15%,var(--hair));padding:13px 15px;border-radius:15px;margin:7px 0 8px}\n.dateBanner>div:first-child{background:var(--pale);color:var(--control);width:40px;height:40px;border-radius:12px;flex-shrink:0;justify-content:center;font-size:23px}\n.dateBanner span,.dateBanner strong{display:block}\n.dateBanner span{font-size:12px;color:var(--control);font-weight:620;margin-bottom:2px}\n.dateBanner strong{font-size:20px;letter-spacing:-.52px;font-weight:685}\n.screenNote{font-size:11.5px;text-align:center;padding:0 0 16px;color:var(--sub)}\n.panel .btn.danger{background:#b43147;color:#fff}\n.panel .notice+.actions{padding-top:3px}\n@container(max-width:345px){.due{gap:4px}.due strong{font-size:16px}.due .ico{font-size:14px}.due span{font-size:11.5px}.room .cellTitle .name{font-size:14px}.room .machine .chip{padding:0 5px}}\n@container(max-width:310px){.due .ico{display:none}.due span{font-size:11px}.room .cellTitle .name{font-size:13px}.room .machine .chip.planned{font-size:10px;padding:0 4px}}\n@media(max-width:360px){.picker{font-size:16px;gap:3px}.picker.day{padding:0 8px;font-size:13px}.whenSwitch button{min-width:65px;padding:0 8px}.timingBlock{padding-top:9px;margin-top:10px}.timingLine strong{font-size:13px}.dateBanner strong{font-size:18px}.screenNote{font-size:11px}}\n@media(max-height:760px){.panel .boxHead{padding:12px 0 10px;margin-bottom:10px}.panel .field{padding-top:7px;padding-bottom:7px}.panel .setting-head{margin-bottom:7px}.panel .notice{margin:8px 0;padding:9px 10px}.timingBlock{margin-top:10px;padding-top:8px}.panel .actions{padding-top:8px}}\n\ndialog{scroll-padding:84px 0 78px}\ndialog .panel .boxHead{position:sticky;top:0;z-index:4}\ndialog .panel .boxHead:after{content:'';position:absolute;top:100%;left:0;right:0;height:6px;pointer-events:none;background:linear-gradient(var(--card),transparent)}\n@media(max-height:500px){dialog .panel .boxHead{position:static}dialog{scroll-padding-top:8px}}\n\n:host{display:block;min-width:0;font:14px/1.35 \"Inter\",var(--primary-font-family,system-ui),sans-serif;color:var(--fg)}\n:host([data-mode=dark]){color-scheme:dark}\n#home{margin:0 auto;width:100%;container-type:inline-size}\nha-card{display:block;overflow:hidden;border:0;background:transparent;box-shadow:none}\n.room .cellTitle{gap:4px}\n.room .machine .chip{flex:0 1 auto;overflow:hidden;text-overflow:ellipsis}\n.room .radio{justify-content:flex-start}\n.room .machine{overflow:visible}\n#detail{color:var(--fg);text-align:left;line-height:1.35}\n#detail a{color:var(--control);font-size:13px;font-weight:600;text-decoration:none}\n#detail .panel{background:var(--card)}\n#detail[open]{animation:none}\n#detail .report{margin-bottom:8px}\n#detail .status{color:var(--sub);font-size:12px;line-height:1.4;margin:0 0 10px;overflow-wrap:anywhere}\n#detail .lead{overflow-wrap:anywhere}\n#detail .summaryRow strong{overflow-wrap:anywhere}\n#detail .aux{font-size:12px}\n#detail .note{display:block}\n#detail .panel[data-busy] .btn{pointer-events:none;opacity:.5}\n#detail .panel[data-busy] select{pointer-events:none}\n#detail .links{display:flex;gap:12px;justify-content:space-between;padding:9px 0 15px;border-top:1px solid var(--hair);align-items:center}\n#detail .links button{font-weight:600;font-size:13px;color:var(--control);min-height:34px}\n#detail .links button:disabled{opacity:.55}\n#detail .actions:empty{display:none}\n#detail .btn{min-width:0}\n#detail .screenNote{line-height:1.5}\n@container(max-width:300px){.room .machine{padding:10px 6px}.room .time.word{font-size:12px}.room .machine .radio{gap:3px;padding-left:4px;padding-right:4px;font-size:10px}.room .radio .go{display:none}.room .chip .ico{display:none}.room .machine .chip{font-size:10px;padding:0 4px}.room .eta{font-size:10px}}\n@container(max-width:240px){.room .pair{display:flex;flex-direction:column}.room .pair:after,.room .machine:after{display:none}}\n\n.room .radio.asleep{background:var(--fill);padding:5px 7px;border-radius:8px;line-height:16px;margin-top:auto}\n.radio.wake,.room .radio.wake .go{color:var(--sea)}\n.room .radio.wake{background:var(--ice);padding:5px 7px;border-radius:8px;line-height:16px;margin-top:auto}\n.panel .awakeHint{font-size:13px;font-weight:560;line-height:1.55;margin-bottom:12px}\n.panel .waiting{color:var(--tone);font-size:14px;font-weight:600;display:flex;align-items:center;gap:8px;padding:4px 0 12px}\n.panel .waiting .ico{width:19px;height:19px}\n\n.prior{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--soft);border:1px solid var(--hair);padding:10px 12px;border-radius:12px;margin:0 0 14px;font-size:12px;color:var(--sub)}\n.prior strong{display:block;color:var(--fg);font-size:15px;margin:3px 0}\n.prior button{padding:10px 12px;min-height:42px;font-size:13px;font-weight:625;background:var(--pale);color:var(--control);white-space:nowrap}\n\n"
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
 const icons={
 moon:'M20 14A8.7 8.7 0 0 1 10 4a8.6 8.6 0 1 0 10 10Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6.5V12l3.5 2',
 chevron:'M9 5l7 7-7 7',close:'M6 6l12 12M6 18 18 6',
 drop:'M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0c0-4-5-8-7-12ZM9 14q0 3 3 3',
 heat:'M6 20c4-5-4-10 0-15M12 18c4-5-4-10 0-15M18 20c4-5-4-10 0-15',
 check:'M4 13l5 5L20 6',pause:'M8 5v14m8-14v14',play:'M7 4v16l12-8-12-8Z',
 off:'M12 2v9m-5-6a9 9 0 1 0 10 0',alert:'M10 4a2.3 2.3 0 0 1 4 0l8 14a2 2 0 0 1-2 3H4a2 2 0 0 1-2-3L10 4ZM12 9v5m0 3v.2',
 detect:'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM17 17l4 4',wifi:'M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 20h.01',
 air:'M2 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3',
 tap:'M9 14V5a2 2 0 0 1 4 0v7-3l5 2a4 4 0 0 1 3 4l-2 6H9l-6-7a2 2 0 0 1 3-2l3 2M4 7a7 7 0 0 1 2-5m10 0a7 7 0 0 1 2 5',
 spin:'M12 12c0-4 6-4 6 1 0 8-14 7-14-2a8 8 0 0 1 16 0c0 6-3 10-9 10',
};
function icon(k){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const circle=(x,y,r,c,attr='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attr+'/>'
const rect=(x,y,w,h,r,c,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+attr+'/>'
const path=(d,c,attr='')=>'<path d="'+d+'" fill="'+c+'" '+attr+'/>'
const line=(d,c,w=1,attr='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+attr)
const group=(x,y,s,svg,attr='')=>'<g transform="translate('+x+' '+y+') scale('+s+')" '+attr+'>'+svg+'</g>'
const svg=(w,h,cls,body)=>'<svg viewBox="0 0 '+w+' '+h+'" class="'+cls+'" aria-hidden="true">'+body+'</svg>'
const grad=(id,colors,coords='x1="0" x2="1" y1="0" y2="1"')=>'<linearGradient id="'+id+'" '+coords+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
const paint=id=>'url(#'+id+')'
surface.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${grad('shell',['#858e9a','#c0c6ce','#b0b8c2','#929ca9','#76808f'])}
${grad('metal',['#d5dfe6','#f3f6f7','#a1b1c6','#535f6e','#253046','#738291','#dbe7f0'])}
${grad('face',['#636b74','#444b53','#575e68','#39404b','#363d47'],'x1="0" x2="1" y1="0" y2=".3"')}
${grad('panel',['#2d3742','#111824','#2e353f','#171d26'])}
${grad('black',['#182334','#4a5766','#18202b','#090d16'])}
${grad('glass',['#516278','#17273b','#152334','#0e1929'])}
${grad('orange',['#875745','#502739','#3b2438','#291f31'])}
${grad('cloth1',['#9ff4f8','#49cde7','#2698d7'])}
${grad('cloth2',['#61ceff','#3399f2','#1554c0'])}
${grad('cloth3',['#ffdd8d','#ffae4f','#e55e26'])}
${grad('cloth4',['#ffc199','#ff8a62','#e44a46'])}
${grad('cloth5',['#f5f9ff','#a3ccff','#8d99f0'])}
${grad('ceramic',['#f7f9fa','#d3e1e9','#bdc8d3'])}
${grad('leaves',['#8abf88','#498b77','#166562'])}
${grad('linen',['#ffefd0','#e8b880','#b07946'])}
${grad('plank',['#fad29e','#e7af75','#c89462'])}
<radialGradient id="tint"><stop offset="0" stop-color="#081320" stop-opacity=".85"/><stop offset=".55" stop-color="#0c1726" stop-opacity=".71"/><stop offset="1" stop-color="#172233" stop-opacity=".15"/></radialGradient>
<radialGradient id="shade"><stop offset=".69" stop-color="#0a1220" stop-opacity="0"/><stop offset="1" stop-color="#061123" stop-opacity=".52"/></radialGradient>
<linearGradient id="light" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#fff" stop-opacity=".61"/><stop offset=".54" stop-color="white" stop-opacity=".08"/><stop offset="1" stop-color="white" stop-opacity=".02"/></linearGradient>
<clipPath id="window"><circle r="28"/></clipPath>
<pattern id="tiles" width="18" height="13" patternUnits="userSpaceOnUse"><rect width="18" height="13" fill="var(--sky)" stroke="var(--tile)" stroke-width="1"/></pattern>
<pattern id="wicker" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M.6 1H3M2.6 3H5" stroke="#925633" stroke-width="1.3" stroke-linecap="round" opacity=".58"/></pattern>
</defs></svg>`)

function drum(m,dial=false){
  const dry=m.k==='d', hot=dry&&m.phase!=='Cooling', on=m.active, moving=on&&m.phase!=='Paused';
  const base=hot?'orange':'glass';
  const inside = on ? `
    <g class="${moving?'cycle'+(dry?' toss':''):''}" style="animation-delay:-.19s">
    ${path('M-25 16 Q-30 -3 -20 -10 C-14 -17 -11 -3 -4 -4 Q8 -8 12 3 L17 23 Z',paint(hot?'cloth4':'cloth5'))}
    ${path('M-23 4Q-16 -10 -9 0T7 -2L11 7Z','#fff','opacity=".32"')}
    ${path('M1 7Q5 -8 12 -11C18 -17 23 -4 28 1V26H-2L-5 15Z',paint(hot?'cloth3':'cloth1'))}
    ${path('M5 10Q16 -12 23 0 Q15 -4 14 8Z','#fff','opacity=".39"')}
    ${path('M-29 12 Q-20 -5 -8 5 Q6 20 17 10 L31 8V29H-24Z',paint(hot?'cloth5':'cloth2'))}
    ${path('M-17 2Q-8 9 -3 13Q-14 17 -17 2Z','#fff','opacity=".29"')}
    ${path('M-28 15Q-18 25 -4 18C7 9 10 5 19 13Q23 19 31 16V35H-27Z',paint(hot?'cloth3':'cloth1'))}
    ${path('M-21 25Q-6 28 0 17Q10 10 14 19T34 11V33H-21Z',paint(hot?'cloth4':'cloth2'))}
    </g>
    ${dry?`<g class="${moving?'heat':''}">${[-8,0,8].map(x=>line(`M${x} -8c4 -5 -4 -8 0 -12`,hot?'#ffcd85':'#ceebff',1.8)).join('')}</g>`:`
    <g class="${moving?'shimmer':''}">
    ${path('M-40 7 Q-27 2 -12 9 T14 8T40 8V32H-40Z','#0aa5ed','opacity=".36"')}
    ${line('M-40 7Q-27 2 -12 9T14 8T40 8','#b9efff',1.3)}
    </g>
    ${[[-15,-4,2.1],[-5,1,1.3],[6,-4,2.7],[15,-4,1.4],[2,4,1.6],[-8,-10,2],[13,-13,1.65]].map(([x,y,r],i)=>circle(x,y,r,'#aeecffa3',`class="${moving?'bubble':''}" stroke="#d7f6ff" stroke-width=".75" style="animation-delay:-${(i*.8+.35)%3}s"`)).join('')}`}
    ` : `${circle(0,0,21,'#263448','stroke="#425268" stroke-width="1"')}
        ${circle(0,0,16,'#192333')}
        ${Array.from({length:12},(_,i)=>circle(0,19,1,'#84909e55',`transform="rotate(${i*30})"`)).join('')}`;
  return `
  ${circle(0,1.3,36,'#09121e55')}
  ${circle(0,0,35.6,paint('metal'))}
  ${circle(0,0,34.4,paint('black'))}
  ${circle(0,0,32,'#091522')}
  ${circle(0,0,30,paint('metal'))}
  ${circle(0,0,29,paint('black'))}
  ${circle(0,0,28,paint(on?base:'glass'))}
  <g clip-path="url(#window)">${inside}
    ${circle(0,0,28,paint('shade'))}
    ${path('M-30 -30H20Q-2 2 -30 11Z',paint('light'),'opacity=".73"')}
    ${path('M-25 8Q0 -7 17 -28L24 -29Q3 -3 -25 11Z','#eff9ff1a')}
    ${dial?circle(0,0,28,paint('tint')):''}
  </g>
  ${line('M-20 -15Q-15 -22 -7 -23','#fff9',1.5)}
  ${line('M19 16Q12 23 4 24','#fff5',1)}
  ${dial?circle(0,0,32.1,'none','stroke="var(--pop)" stroke-width="2.1"'):''}
  `
}
function machine(m){
 const dry=m.k==='d',screen=m.phase==='Standby'||m.active||m.kind==='good'||m.kind==='fault'||m.kind==='hold',
 color=screen?(m.kind==='fault'?'#ff6875':dry?'#ffca91':'#86e0ff'):'#758398'
 const digits=m.t!=null?Math.floor(m.t/60)+':'+String(m.t%60).padStart(2,'0'):m.kind==='good'?'End':m.kind==='fault'?'!':screen?'– –':''
 return `
  ${rect(5,107,13,6,2,'#192739')+rect(82,107,13,6,2,'#192739')}
  ${rect(-.6,.6,101.2,110,5.6,'#14283d55')}
  ${rect(0,0,100,110,5,paint('shell'))}
  ${rect(.8,.9,98.4,108.2,4.2,paint('face'))}
  ${path('M1 5Q1 1 5 1H95Q99 1 99 5V20H1Z',paint('panel'))}
  ${rect(4,4,28,12,1.7,'#525e6960','stroke="#aabacc66" stroke-width=".7"')}
  ${rect(11,6,14,1.8,.8,'#111a29')}
  ${circle(50,10.5,9.3,'#0b1725')+circle(50,10,8.5,paint('metal'))+circle(50,10,7,paint('black'))}
  ${line('M50 4.3v2',color,1.5)}
  ${circle(37,10.8,1.3,color)}
  ${rect(63,5,23,11,1.5,'#0d151e')}
  <text font-family="monospace" font-size="7.5" font-weight="bold" letter-spacing=".25" x="74.5" y="13" text-anchor="middle" fill="${color}">${digits}</text>
  ${path('M90 8l4 2.5L90 13Z',color)}
  ${line('M1 20.1H99','#0c192570',1)+line('M1 21H99','#ffffff35',.7)}
  ${group(50,60,.994,drum(m))}
  ${dry?line('M1 99H99M41 102H59','#182333ad',1.2)+line('M2 100H98','#ffffff40',.7):
      rect(76,93,17,11,1.9,'none','stroke="#1c2a3a99" stroke-width=".9"')+line('M81 95H88','#15202e',1)}
  ${line('M3 107H97','#101f2d66',1.6)}
  ${line('M1.5 5Q1.5 1 5 1H94','#fff6',.8)}
  `
}
const unit=m=>svg(100,114,'unit',machine(m))
function plant(){
 return `
 ${line('M0 0Q-3 -18 -14 -21M1 0Q4 -22 13 -25M0 0Q1 -20 -2 -32','#2d7063',1.3)}
 ${[[-4,-27,-29,1],[9,-23,41,.93],[-11,-16,-56,1.05],[1,-15,11,.95],[9,-9,59,1.1],[-9,-5,-73,.9]].map(([x,y,t,s],i)=>group(x,y,s,`<g transform="rotate(${t})">
 ${path('M0 5C-10 2 -6 -11 0 -14Q11 -5 0 5Z',i%2?'#3e8974':paint('leaves'))}
 ${line('M0 5V-8M0 -3L-3 -6M0 0L3 -4','#deeda052',.7)}</g>`)).join('')}
 ${path('M-10 0H10L8 13Q8 16 4 16H-4Q-8 16 -8 13Z',paint('ceramic'))}
 ${rect(-11,-1,22,4,1.3,'#f8f6e8')}
 `
}
function towels(){
 return ['#de9345','#fff4d6','#59a897'].map((col,i)=>group(i%2?-1:0,-i*6,1,rect(-15,0,30,6.6,3,col)+rect(8,0,4,6,.5,'#fffae699')+line('M-10 5H12','#49382222',1.5))).join('')
}
function basket(){
 return `
 ${path('M-20 1Q-19 -9 -12 -6Q-3 -16 3 -8Q14 -9 19 0Z',paint('cloth5'))}
 ${path('M-13 0Q-12 -4 -4 -5Q8 -14 12 -4L18 1Z','#fff3dc')}
 ${path('M-21 0H21L17 23Q16 25 12 25H-12Q-16 25 -17 23Z',paint('linen'))}
 ${path('M-21 0H21L17 23Q16 25 12 25H-12Q-16 25 -17 23Z',paint('wicker'))}
 ${rect(-22,-1.7,44,4,1.8,'#efbd82')}
 ${rect(-6,4,12,4,2,'#9b6946')}
 ${path('M-17 0Q-15 -10 -8 -6Q-4 -5 -6 3L-7 14Q-14 16 -18 13Z',paint('cloth2'))}
 ${line('M-17 11Q-14 14 -8 12','#ceebff',1.2)}
 `
}
function bottle(x,c,s){
 return group(x,24,s,rect(-2,-18,4,4,.9,'#49647c')+path('M-2 -15H2Q2 -12 5 -10V-1Q5 0 4 0H-4Q-5 0 -5 -1V-10Q-2 -12 -2 -15Z',c)+rect(-3.6,-9,7.2,6,1,'#fafffaac')+line('M-1 -7H2','#668494',1))
}
function roomArt(arr){
 return svg(360,125,'roomArt',`
 ${rect(0,0,360,125,0,paint('tiles'))}
 <g style="opacity:var(--sun)">${path('M0 0H107L0 84ZM129 0H179L24 118H0V99Z','#fffceb')}</g>
 ${rect(0,114,360,12,0,'var(--bench)')}
 ${rect(0,25,360,8,2,'#0a1c3133')}
 ${rect(0,24,360,5,0,'var(--trim)')}
 ${rect(0,23,360,4,0,'var(--shelf)')}
 ${line('M0 23.5h360','#ffeed185',1)}
 <g style="opacity:var(--show)">
 ${group(23,16,.47,plant())}
 ${group(49,18,.82,towels())}
 
 ${group(176,23,1,
    rect(-13,-21,25,21,.8,'#946d50')+rect(-11.5,-19.5,22,18,.3,'#fef5de')+
    rect(-10,-18,19,15,0,'#a5d6e5')+circle(2,-13,3.8,'#ffd57b')+
    path('M-10 -3V-11Q-2 -10 3 -3Z','#598e90')+path('M-9 -3Q2 -12 9 -10V-3Z','#468382')+
    rect(9,-9,10,9,1,'#c36e51')+rect(8,-11,12,3,1,'#e38d5e')+
    line('M14 -10l1 -9m-1 6l-4 -4m5 3l4 -3','#44815b',1.8))}
 ${bottle(292,'#699fc1',.84)+bottle(304,'#f5a454',1.18)+bottle(316,'#8dc1aa',.96)}
 ${rect(326,11,16,12,3,'#eee8df')+rect(325,10,18,3,1,'#bb7951')+rect(330,15,8,4,1,'#efc791')}
 </g>
 ${[90,270].map(x=>`<ellipse cx="${x}" cy="120" rx="46" ry="3" fill="#192b3a42"/>`).join('')}
 ${group(50,30,.8,machine(arr[0]))}
 ${group(230,30,.8,machine(arr[1]))}
 <g style="opacity:var(--show)">
 ${group(24,103,.97,plant())}
 ${group(180,95,.97,basket())}
 ${group(333,113,.93,towels())}
 ${group(332,98.8,.59,rect(-15,-16,30,20,2,'#dca460')+rect(-15,-16,30,20,2,paint('wicker'))+rect(-16,-17,32,4,1.3,'#edc28b')+rect(-5,-11,10,4,1.8,'#ac713f'))}
 </g>
 ${line('M0 124h360','#1a2e3a18',1)}
 `)
}

const kind=m=>`machine ${m.k} ${m.kind}`
const chip=m=>`<span class="chip">${icon(m.ico)}${m.phase}</span>`
const title=m=>`<span class="cellTitle"><span class="name">${m.label}</span>${chip(m)}</span>`
function time(m){
 if(m.phase==='Sensing')return '<span class="time word">Estimating</span>'
 if(m.t==null) return `<span class="time word">${m.word}</span>`
 const h=Math.floor(m.t/60),n=m.t%60
 return `<span class="time">${h?`<span>${h}</span><small>h</small>`:''}<span>${h?String(n).padStart(2,'0'):n}</span><small>${h?'m':'min'}</small></span>`
}
const fmt=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')

const models={"w":{"AI Wash":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"]},"Cotton":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","95 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Eco 40-60":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"TurboWash 39":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Mixed Fabric":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Quick 14":{"temp":["Automatic","20 °C","30 °C","40 °C"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]},"Delicates":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"turbo":["Automatic","Off","On"]},"Easy Care":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Hand/Wool":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]},"Microplastic care":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]},"Activewear":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"turbo":["Automatic","Off","On"]},"Allergy care":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]},"Cold wash":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"prewash":["Automatic","Off","On"]},"Rinse+Spin":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"]},"Spin Only":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"]},"Rainy days":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","95 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Towels":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","95 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Duvet":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"turbo":["Automatic","Off","On"]},"Silent wash":{"temp":["Automatic","20 °C","30 °C","40 °C","60 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"]},"Baby steam care":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]},"Sleeve hems and collars":{"spin":["Automatic","400 rpm","800 rpm","1000 rpm","1200 rpm","1400 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"steam":["Automatic","Off","On"],"turbo":["Automatic","Off","On"],"prewash":["Automatic","Off","On"]},"Bed sheets":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"],"turbo":["Automatic","Off","On"]},"Down jacket":{"temp":["Automatic","20 °C","30 °C","40 °C","Cold"],"spin":["Automatic","400 rpm","800 rpm","1000 rpm","No spin"],"soil":["Automatic","Light","Medium","Heavy"],"rinse":["Automatic","No rinse","Rinse","Rinse+","Rinse++","Rinse & Hold","Rinse+ & Hold"]}},"d":{"AI Dry":{"wrinkle_care":["Automatic","Off","On"]},"Cotton":{"dry_level":["Automatic","Iron","Cupboard","Extra"],"damp":["Automatic","Off","On"],"wrinkle_care":["Automatic","Off","On"]},"Eco":{"mode":["Automatic","Efficiency","Turbo"],"dry_level":["Automatic","Iron","Cupboard","Extra"],"damp":["Automatic","Off","On"],"wrinkle_care":["Automatic","Off","On"]},"TurboDry":{"wrinkle_care":["Automatic","Off","On"]},"Mixed Fabric":{"mode":["Automatic","Efficiency","Turbo"],"dry_level":["Automatic","Iron","Cupboard","Extra"],"damp":["Automatic","Off","On"],"wrinkle_care":["Automatic","Off","On"]},"Quick 30":{"wrinkle_care":["Automatic","Off","On"]},"Delicates":{"wrinkle_care":["Automatic","Off","On"]},"Easy Care":{"mode":["Automatic","Efficiency","Turbo"],"dry_level":["Automatic","Iron","Cupboard"],"damp":["Automatic","Off","On"],"wrinkle_care":["Automatic","Off","On"]},"Wool":{"wrinkle_care":["Automatic","Off","On"]},"Timed Dry":{"wrinkle_care":["Automatic","Off","On"],"time_dry":["Automatic","20 min","30 min","40 min","50 min","60 min","80 min","100 min","120 min","150 min","180 min"]},"Activewear":{"wrinkle_care":["Automatic","Off","On"]},"Allergy care":{"wrinkle_care":["Automatic","Off","On"]},"Air Dry":{"wrinkle_care":["Automatic","Off","On"],"time_dry":["Automatic","20 min","30 min","40 min","50 min","60 min","80 min","100 min","120 min","150 min","180 min"]},"Super Dry":{"wrinkle_care":["Automatic","Off","On"]},"Easy Ironing":{"wrinkle_care":["Automatic","Off","On"]},"Rainy Days":{"wrinkle_care":["Automatic","Off","On"]},"Towels":{"wrinkle_care":["Automatic","Off","On"]},"Duvet":{"wrinkle_care":["Automatic","Off","On"]},"Bedding Refresh":{"wrinkle_care":["Automatic","Off","On"]},"Warm Air":{"mode":["Automatic","Efficiency","Turbo"],"wrinkle_care":["Automatic","Off","On"],"time_dry":["Automatic","20 min","30 min","40 min","50 min","60 min","80 min","100 min","120 min","150 min","180 min"]},"Crease Prevention":{},"Rack Dry":{"wrinkle_care":["Automatic","Off","On"],"time_dry":["Automatic","20 min","30 min","40 min","50 min","60 min","80 min","100 min","120 min","150 min","180 min"]},"Down Jacket Refresh":{"wrinkle_care":["Automatic","Off","On"]}}}
Object.assign(icons,{
 remote:'M12 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0M8 16a5.3 5.3 0 0 1 0-8m8 0a5.3 5.3 0 0 1 0 8M5 19a9.5 9.5 0 0 1 0-14m14 0a9.5 9.5 0 0 1 0 14',
 lock:'M6 10V8a6 6 0 1 1 12 0v2M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1m7 4v3',
 shirt:'M9 3 3 5 1 11l5 2v8h12v-8l5-2-2-6-6-2a3 3 0 1 1-6 0Z',
 temp:'M9 13V5a3 3 0 1 1 6 0v8a5 5 0 1 1-6 0ZM12 9v8m0-1a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
 waves:'M2 6q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 18q2-3 5 0t5 0 5 0 5 0',
 dirt:'M3 19V9m5 10V5m5 14V8m5 11V4',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.15',
 blocked:'M3 3l18 18M5 19A9.5 9.5 0 0 1 4 6M8 16a5.3 5.3 0 0 1-1-6m9-2a5.3 5.3 0 0 1 1 4m2-7a9.5 9.5 0 0 1 2 11',
 back:'M15 5l-7 7 7 7',restart:'M3 5v6h6M3 11a9 9 0 1 1 1 6'
})
const labels={course:'Programme',temp:'Temperature',spin:'Spin',rinse:'Rinse',soil:'Soil',steam:'Steam',turbo:'TurboWash',prewash:'Pre Wash',mode:'Dry mode',dry_level:'Dry level',time_dry:'Dry time',damp:'Damp Alert',wrinkle_care:'Anti Crease'}
const symbols={course:'shirt',temp:'temp',spin:'spin',rinse:'waves',soil:'dirt',mode:'heat',dry_level:'air',time_dry:'clock'}

function setTime(name,value){
 let clock=target%dayMinutes
 if(name==='day')tomorrowChosen=value===1
 if(name==='hour')clock=value*60+clock%60
 if(name==='minute')clock=60*Math.floor(clock/60)+value
 target=clock+((tomorrowChosen||clock<=nowMinute)?dayMinutes:0)
}
function timeSelect(name,label,options,selected){
 return `<label class="picker ${name}"><span>${options[selected]}</span>${icon('chevron')}
 <select data-part="${name}" aria-label="${label}">${options.map((v,i)=>`<option value="${i}"${i===selected?' selected':''}${name==='day'&&i===0&&target%dayMinutes<=nowMinute?' disabled':''}>${v}</option>`).join('')}</select></label>`
}
const digits=n=>Array.from({length:n},(_,i)=>String(i).padStart(2,'0'))
function timing(edit=false){
 const toggle=(cmd,label,on)=>`<button data-cmd="${cmd}" aria-pressed="${on}">${label}</button>`
 return `<div class="timingBlock">
 <div class="timingLine"><strong>${icon('clock')}${edit?'Change start time':'Start time'}</strong>
 ${edit?'':`<div class="whenSwitch" role="group" aria-label="When to start">${toggle('now','Now',!later)}${toggle('later','Later',later)}</div>`}</div>
 ${later?`<div class="pickers">
 ${timeSelect('day','Start day',['Today','Tomorrow'],Math.floor(target/dayMinutes))}
 <div class="numbers">${timeSelect('hour','Start hour',digits(24),Math.floor(target/60)%24)}<span aria-hidden="true">:</span>${timeSelect('minute','Start minute',digits(60),target%60)}</div>
 </div><div class="timingHint" aria-live="polite">${icon('clock')}${when(target)} · ${timeHint()}</div>`:''}</div>`
}

function dateBanner(at,title){
 return `<div class="dateBanner"><div>${icon('clock')}</div><div><span>${title}</span><strong>${when(at)}</strong></div></div>`
}

function badge(m){ if(m.canWake)return ['wake','off','Wake '+m.label.toLowerCase()]; if(['Off','Sleep'].includes(m.phase))return ['asleep','lock','Not ready'];
 const ready=m.phase==='Standby'&&m.remote==='On'&&m.start===true&&!m.pending
 return ready?['ready','remote','Remote ready']:m.remote==='Off'?['unarmed','lock','Remote off']:
 m.remote!=='On'?['locked','blocked','Unconfirmed']:m.phase==='Standby'?['locked','remote','Checking']:['live','remote','Remote on']
}
function radio(m,full=false){
 let [cls,s,label]=badge(m)
 if(full)label=({wake:'Wake to check Remote Start',asleep:'Remote Start unavailable',ready:'Remote Start ready',unarmed:'Remote Start off',locked:m.remote==='On'?'Checking readiness':'Remote Start unknown',live:'Remote Start on'})[cls]
 return `<span class="radio ${cls}">${icon(s)}${label}${full?'':'<span class="go">'+icon('chevron')+'</span>'}</span>`
}
function pill(m){
 if(m.saved)return '<span class="chip planned">Scheduled</span>'
 return m.phase==='Standby'?'<span class="chip neutral">Standby</span>':chip(m)}
function caption(m){
 if(!m.course || !m.settings || m.phase==='Error')return summary(m)
 const second=m.k==='w'?m.settings.temp:(m.settings.time_dry||m.settings.dry_level)
 return m.course+(second&&second!=='Automatic'&&m.phase!=='Done'?' · '+second:'')
}
function view(machines){
 return `<div class="room card">${roomArt(machines)}<div class="pair">${machines.map((m,i)=>`<button type="button" class="${kind(m)}" data-index="${i}" aria-label="${m.label}, ${m.phase}, ${m.saved?when(m.schedule)+", ":m.skipped?"Start skipped, ":""}${badge(m)[2]}, open controls">
 <span class="cellTitle"><span class="name">${m.label}</span>${pill(m)}</span>
 <span class="sub trim">${caption(m)}</span>
 ${m.saved||m.skipped||['Standby','Off','Sleep'].includes(m.phase)?onCard(m):`<span class="readout">${time(m)}${eta(m)}</span>`}
 ${radio(m)}</button>`).join('')}</div></div>`
}

function options(m,course){return models[m.k][course]||{}}
function data(m){return {course:m.course,...m.settings}}
function edited(m){return Object.entries(draft).some(([k,v])=>v!==data(m)[k])}

function field(key,values){
 const value=draft[key]||'Automatic'
 if(key==='temp'||key==='spin')values=[...values].sort((a,b)=>(a==='Automatic'?-2:parseInt(a)||0)-(b==='Automatic'?-2:parseInt(b)||0))
 return `<label class="field ${key==='course'?'programme':''} ${value==='On'?'chosen':''}" data-option="${key}">
 <span class="hint">${symbols[key]?icon(symbols[key]):''}${labels[key]}</span>
 <span class="value">${value==='Automatic'?'Auto':value}</span><span class="chev">${icon('chevron')}</span>
 <select aria-label="${labels[key]}" name="${key}">${values.map(v=>`<option${v===value?' selected':''}>${v}</option>`).join('')}</select>
 </label>`
}
const btn=(op,text,s,style='main',disabled=false)=>`<button class="btn ${style}" data-cmd="${op}" ${disabled?'disabled':''}>${s?icon(s):''}${text}</button>`
const notice=(text,cls='',s='info')=>`<div role="status" class="notice ${cls}">${icon(s)}<span>${text}</span></div>`
const actions=(...a)=>`<div class="actions">${a.join('')}</div>`
const row=(k,v)=>`<div class="summaryRow"><span>${k}</span><strong>${v}</strong></div>`
function fields(m){
 const opts=options(m,draft.course)
 const normal=Object.keys(opts).filter(k=>symbols[k])
 const extras=Object.keys(opts).filter(k=>!symbols[k])
 const dirty=edited(m)
 return `<div class="setting-head"><span>Cycle options</span><button class="minor" data-cmd="reset" ${dirty?'':'disabled'}>Reset edits</button></div>
 ${field('course',m.programmes)}
 ${normal.length?`<div class="split">${normal.map(k=>field(k,opts[k])).join('')}</div>`:''}
 ${extras.length?`<div class="extras" style="--n:${extras.length}">${extras.map(k=>field(k,opts[k])).join('')}</div>`:''}
 ${timing()}
 ${dirty?notice('Apply your settings before '+(later?'scheduling.':'starting.')):''}
 ${actions(btn('apply','Apply settings','check',dirty?'main':'alt',!allowed(m,'apply')),btn('review',later?'Schedule':'Start',later?'clock':'play',dirty?'alt':'main',!allowed(m,'start')))}
 `
}
function readings(m){
 const items=Object.entries(m.settings||{}).filter(([k,v])=>v&&v!=='Automatic')
 const other=Object.values(m.settings||{}).includes('Automatic')
 return `<div class="report">${row('Programme',m.course)}
 ${items.filter(([k])=>symbols[k]).map(([k,v])=>row(labels[k],v)).join('')}
 ${items.some(([k])=>!symbols[k])?row('Extras',items.filter(([k])=>!symbols[k]).map(([k,v])=>labels[k]+' '+v.toLowerCase()).join(', ')):''}
 ${other?row('Other options','Automatic'):''}</div>`
}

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

