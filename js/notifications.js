const Prefs={get:()=>({assign:true,exam:true,sound:true,tone:'chime',vol:.6,...S.get(key('prefs'),{})}),set:p=>S.set(key('prefs'),p)};
const Notify={
async ask(){if(!('Notification' in window)){toast('This browser does not support notifications.','err');return}
const p=await Notification.requestPermission();toast(p==='granted'?'Browser reminders enabled.':'Notifications are blocked. In-app alerts still work.',p==='granted'?'ok':'err');return p},
chime(tone,vol){try{const C=this.ctx||(this.ctx=new(window.AudioContext||window.webkitAudioContext)());C.resume&&C.resume();
const N={chime:[[784,0],[988,.18],[1175,.36]],bell:[[523,0],[659,.25],[784,.5],[1047,.75]],soft:[[392,0],[523,.3]]}[tone]||[[784,0]];
N.forEach(([f,t])=>{const o=C.createOscillator(),g=C.createGain(),s=C.currentTime+t;o.type=tone=='soft'?'triangle':'sine';o.frequency.value=f;
g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(Math.max(.002,vol*.5),s+.03);g.gain.exponentialRampToValueAtTime(.0001,s+1.1);o.connect(g);g.connect(C.destination);o.start(s);o.stop(s+1.2)})}catch{}},
async show(m,id){if(!('Notification' in window)||Notification.permission!=='granted')return;const o={body:m,icon:'assets/images/icon-192.png',badge:'assets/images/icon-192.png',tag:'rem-'+id,requireInteraction:true,vibrate:[200,100,200],silent:Prefs.get().sound};
try{const r=await navigator.serviceWorker.getRegistration();if(r)return await r.showNotification('Student Productivity AI',o)}catch{}
try{new Notification('Student Productivity AI',o)}catch{}},
fire(m,id){const P=Prefs.get();toast(m,'warn');this.show(m,id);if(P.sound)this.chime(P.tone,P.vol)},
check(){const P=Prefs.get(),now=new Date(),all=Tasks.all();let ch=false;
all.forEach(t=>{if(!t.done&&t.remind&&!t.notified&&new Date(t.remind)<=now){t.notified=true;ch=true;if(P.assign)this.fire(`Reminder: "${t.title}" is due ${fmt(t.due)}.`,t.id)}});
if(ch)Tasks.save(all);
const ex=S.get(key('exams'),[]);let ec=false;
ex.forEach(x=>{const at=new Date(x.date+'T'+x.time);if(!x.notified&&at-x.lead*864e5<=now){x.notified=true;ec=true;if(P.exam&&at>now)this.fire(`Exam reminder: ${x.subject} on ${fmt(x.date+'T'+x.time)}.`,x.id)}});
if(ec)S.set(key('exams'),ex);if((ch||ec)&&window.render)render()},
start(){this.check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.check()});addEventListener('focus',()=>this.check());setInterval(()=>this.check(),5000)}};
