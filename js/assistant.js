const u=shell('assistant');const first=u.name.split(' ')[0];
// To connect a real AI: set AI_ENDPOINT to YOUR backend route (it holds the API key). Never put API keys in frontend code.
const AI_ENDPOINT='';
const log=$('#log');
const TIPS={'Time management':['Plan tomorrow tonight and pick 3 must-do tasks.','Use 45-minute study blocks with short breaks.'],'Concentration':['Put your phone in another room.','Study in the same quiet spot each day.'],
'Study techniques':['Test yourself with flashcards instead of rereading.','Explain a topic aloud in your own words.'],'Exam preparation':['Work backwards from the exam date and schedule revision.','Practise past papers under timed conditions.'],
'Avoid procrastination':['Start with just 5 minutes, momentum follows.','Do the hardest task first while you are fresh.'],'Consistency':['Study at the same time daily.','Track a streak and never skip two days in a row.']};
const pending=()=>rank(Tasks.all().filter(t=>!t.done));
const when=t=>isOverdue(t)?'overdue':daysLeft(t)==0?'due today':`due in ${daysLeft(t)} day${daysLeft(t)==1?'':'s'}`;
const tipsText=k=>Object.entries(TIPS).filter(([n])=>!k||k.test(n.toLowerCase())).map(([n,a])=>`<b>${n}</b><br>${a.join('<br>')}`).join('<br><br>');
function rules(m){m=m.toLowerCase();const p=pending();
if(/timetable|schedule/.test(m))return 'Use the <b>Study Timetable</b> builder on this page: add your hours, subjects and break length, and I will plan your session.';
if(/first|which task|priorit/.test(m)){if(!p.length)return 'You have no pending tasks. Enjoy the break!';return `Start with <b>${esc(p[0].title)}</b> (${p[0].priority} priority, ${when(p[0])}).`+(p[1]?` Then do <b>${esc(p[1].title)}</b>.`:'')}
if(/study today|what should/.test(m)){const t=p.filter(t=>isToday(t)||isOverdue(t)).slice(0,3),l=t.length?t:p.slice(0,3);return l.length?'Here is your focus list:<br>'+l.map((x,i)=>`${i+1}. ${esc(x.title)} (${when(x)})`).join('<br>'):'Nothing pending. Review a past topic or get ahead on next week.'}
if(/exam/.test(m))return tipsText(/exam/);
if(/procrastinat|motivat/.test(m))return tipsText(/procrast/);
if(/focus|concentrat/.test(m))return tipsText(/concentr/);
if(/productiv|improve|tip/.test(m))return tipsText(/time|techniq|consist/);
if(/^(hi|hello|hey)/.test(m))return `Hi ${esc(first)}! Ask me what to study, which task comes first, or for a timetable.`;
return 'I can help with your tasks, a study timetable, exam prep and productivity tips. Try one of the suggested questions.'}
async function askAI(m){if(AI_ENDPOINT){try{const r=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:m,tasks:Tasks.all()})});return esc((await r.json()).reply)}catch{toast('AI service unavailable. Using demo replies.','err')}}return rules(m)}
function bubble(t,who){const d=document.createElement('div');d.className='msg-b '+who;d.innerHTML=who=='ai'?t:esc(t);log.append(d);log.scrollTop=log.scrollHeight;return d}
async function send(m){m=m.trim();if(!m)return;bubble(m,'me');$('#msg').value='';const ty=bubble('<span class="dots" aria-label="Typing"><i></i><i></i><i></i></span>','ai');
const [r]=await Promise.all([askAI(m),new Promise(r=>setTimeout(r,700))]);ty.innerHTML=r;log.scrollTop=log.scrollHeight}
function greet(){bubble(`Hi ${esc(first)}! I'm your study mentor. What would you like help with?`,'ai')}
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();send($('#msg').value)});
$('#clear').onclick=()=>{log.innerHTML='';greet()};
$$('.chips button').forEach(b=>b.onclick=()=>send(b.textContent));
$('#ttForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,h=+f.hours.value,brk=+f.brk.value;
const subs=f.subjects.value.split(',').map(s=>s.trim()).filter(Boolean).map(s=>{const[n,d]=s.split(':');return{n:n.trim(),w:1/(d&&!isNaN(new Date(d))?Math.max(1,Math.ceil((new Date(d)-new Date())/864e5)):14)}});
if(!subs.length||h<=0)return toast('Enter study hours and at least one subject.','err');
const len=45,n=Math.max(1,Math.floor(h*60/(len+brk))),tw=subs.reduce((a,x)=>a+x.w,0),c=subs.map(()=>0),rows=[];let t=16*60;
for(let k=0;k<n;k++){let bi=0,bs=-9;subs.forEach((s,i)=>{const sc=s.w/tw*(k+1)-c[i];if(sc>bs){bs=sc;bi=i}});c[bi]++;
const hm=m=>`${pad(Math.floor(m/60)%24)}:${pad(m%60)}`;rows.push(`<tr><td>${hm(t)} to ${hm(t+len)}</td><td>${esc(subs[bi].n)}</td><td>${brk} min break</td></tr>`);t+=len+brk}
$('#ttOut').innerHTML=`<table class="tt"><tr><th>Time</th><th>Subject</th><th>After</th></tr>${rows.join('')}</table><p class="empty">Subjects with closer exam dates get more sessions. Starts at 16:00.</p>`});
$('#recs').innerHTML=pending().slice(0,4).map(t=>`<li class="dl"><div><b>${esc(t.title)}</b><small>${esc(t.subject)}, ${when(t)}</small></div><span class="pri ${t.priority}">${t.priority}</span></li>`).join('')||'<li class="empty">No pending tasks. Nice work!</li>';
$('#tips').innerHTML=Object.entries(TIPS).map(([n,a])=>`<div><b>${n}</b><br>${a.join(' ')}</div>`).join('');
greet();
