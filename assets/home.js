/* Home page: the leak check, the pipe, the leak list and the demos. Needs lead.js. */
{
const {$,esc,low,many,calm,track,capture}=Lead,cap=t=>t.charAt(0).toUpperCase()+t.slice(1),gbp=n=>'£'+Math.round(n).toLocaleString('en-GB');
/* ---------- Who it's for: wording, examples and prices by type of business ---------- */
const W1=['Fri 2.00pm','Fri 4.30pm','Sat 9.00am','Sat 10.00am','Sat 11.30am','Tue 1.00pm'];
const K1={
 clinic:{t:'Clinic',o:'clinic or dentist',who:'patient',pl:'patients',my:'clinic',near:'dentist near me',line:'Dental clinic, open until 6pm',svc:[['Check-up',45,65],['Whitening',250,320],['Clear aligners',1800,2600]],ask:'Can I get an appointment this week?',ans:'Hi, thanks for getting in touch. Here are the appointments still free this week. Pick one and it\u2019s yours.',dep:20,due:'You\u2019re due a check-up. Here are three times that usually suit you.',val:120,q:10,b:3},
 salon:{t:'Salon',o:'salon or beauty business',who:'client',pl:'clients',my:'salon',near:'hair salon near me',line:'Hair and beauty, open until 7pm',svc:[['Cut and finish',38,48],['Balayage',120,165],['Gel nails',30,38]],ask:'Do you have anything on Saturday?',ans:'Hi, thanks for getting in touch. Here are the times still free on Saturday. Pick one and it\u2019s yours.',dep:20,due:'Your colour is due a refresh. Your usual day is free.',val:60,q:10,b:3},
 tattoo:{t:'Tattoo',o:'tattoo or piercing studio',who:'client',pl:'clients',my:'studio',near:'tattoo studio near me',line:'Tattoo studio, open until 6pm',svc:[['Small piece',80,120],['Half day',220,280],['Full day',400,500]],ask:'How much for something small on my wrist?',ans:'Hi, thanks for asking. Here\u2019s the price guide. You can send a picture of your idea and pick a date from the same page.',dep:50,due:'Your piece should be fully healed now. Free touch-up, or thinking about the next one?',val:150,q:12,b:3},
 trade:{t:'Trade',o:'trade or home service',who:'customer',pl:'customers',my:'business',near:'roofer near me',line:'Roofing and repairs, open now',svc:[['Small repair',120,220],['Gutter clean',80,140],['New roof',5500,8500]],ask:'Can you look at a leak in my roof?',ans:'Hi, yes, we cover that. Send a photo and your postcode, then pick a time for us to come out.',dep:50,due:'It\u2019s been a while since we did your roof. Want us to check it over?',val:450,q:8,b:3},
 venue:{t:'Venue',o:'venue or restaurant',who:'guest',pl:'guests',my:'venue',near:'wedding venue near me',line:'Weddings and events, viewings this week',svc:[['Full day wedding',4500,7000],['Evening party',900,1600],['Private dinner',400,750]],ask:'Are you free in June for 80 people?',ans:'Hi, June still has a few dates open. Here\u2019s the calendar. You can hold one while you decide.',dep:250,due:'Your anniversary is coming up. Here\u2019s a dinner for two to mark it.',val:3000,q:6,b:1,slots:['Sat 5 June','Sun 6 June','Sat 12 June','Fri 18 June','Sat 19 June','Sat 26 June']},
 firm:{t:'Firm',o:'professional firm',who:'client',pl:'clients',my:'firm',near:'accountant near me',line:'Accountants, taking new clients',svc:[['Tax return',150,250],['Monthly books',120,220],['Company accounts',600,950]],ask:'Can you do my tax return?',ans:'Hi, yes, we can. Here\u2019s what it costs and what we\u2019d need from you. Pick a time to get started.',dep:50,due:'Your next return is coming up. Shall we book you in before the rush?',val:300,q:8,b:3},
 shop:{t:'Shop',o:'shop or online store',who:'customer',pl:'customers',my:'shop',near:'gift shop near me',line:'Gifts and cards, open until 5.30pm',svc:[['Gift box',25,45],['Personalised order',35,60],['Bulk order',180,400]],ask:'Can you personalise one by Friday?',ans:'Hi, usually, yes. Here\u2019s what we need from you. Pay now and your place is held.',dep:10,due:'You ordered a birthday gift last time. Want to see what\u2019s new?',val:40,q:15,b:4},
 other:{t:'Other',o:'different kind of business',who:'customer',pl:'customers',my:'business',near:'your service near me',line:'Open now, taking bookings',svc:[['Small job',50,90],['Standard job',120,200],['Large job',400,700]],ask:'Can you help me this week?',ans:'Hi, thanks for getting in touch. Here are the times still free this week. Pick one and it\u2019s yours.',dep:20,due:'It\u2019s about time for your next visit. Here are a few times.',val:100,q:10,b:3}};

/* ---------- The eight joints ---------- */
const J=[
 {n:'Get found',fix:'found',pri:6,q:()=>'Do you show up when someone nearby searches for what you do?',l:()=>"People nearby can't find you",ok:()=>'People nearby can find you',f:'Google profile, search pages and the details AI tools look for'},
 {n:'Enquire',fix:'catch',pri:2,q:k=>`Can ${k.pl} get in touch at 9pm without ringing you?`,l:()=>'No way to enquire out of hours',ok:()=>'People can enquire any time',f:'An enquiry form, instant price guide or chat that never closes'},
 {n:'Reply',fix:'reply',pri:1,q:()=>'Does every enquiry get a reply within minutes, even when you\u2019re busy?',l:()=>'Enquiries wait for a reply',ok:()=>'Enquiries get a fast reply',f:'An automatic reply in seconds, in your own words'},
 {n:'Chase',fix:'reply',pri:3,q:k=>`Does someone follow up when a ${k.who} goes quiet?`,l:k=>`Quiet ${k.pl} never get chased`,ok:k=>`Quiet ${k.pl} get chased`,f:'Polite follow-ups that stop when they answer'},
 {n:'Get paid',fix:'paid',pri:4,q:k=>`Can ${k.pl} book or pay on the spot?`,l:k=>`${cap(k.pl)} can't book or pay on the spot`,ok:k=>`${cap(k.pl)} can book or pay on the spot`,f:'Online booking, deposits and payments'},
 {n:'Come back',fix:'back',pri:5,q:k=>`Do past ${k.pl} hear from you again?`,l:k=>`Past ${k.pl} never hear from you`,ok:k=>`Past ${k.pl} hear from you`,f:'Reminders, offers and loyalty'},
 {n:'Reviews',fix:'trust',pri:7,q:k=>`Do you ask every ${k.who} for a review?`,l:k=>`${cap(k.pl)} aren't asked for reviews`,ok:k=>`Every ${k.who} gets asked for a review`,f:'An automatic review request every time'},
 {n:'Numbers',fix:'nums',pri:8,q:()=>'Do you know how many enquiries you got last month, and how many booked?',l:()=>"You can't see what you're losing",ok:()=>'You know your numbers',f:'A simple report of where people come from and where they stop'}];
const S={k:'',biz:'',a:Array(8).fill(null),i:0,open:'reply',when:null};
const KEY='aie-check-2',kind=()=>K1[S.k]||K1.other,myName=()=>S.biz.trim()||'Your '+kind().my;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({k:S.k,a:S.a,i:S.i,when:S.when}))}catch(e){}};
// Getting found waits behind every leak that loses the customers a business already has. The emails do the same (backend/leads/logic.js).
const holesFirst=L=>{const i=L.findIndex(x=>x.pri===6),j=L.reduce((n,x,k)=>x.pri<6?k:n,-1);if(i>-1&&j>i)L.splice(j,0,L.splice(i,1)[0]);return L};
const leaks=()=>holesFirst(J.map((j,i)=>({...j,i,s:S.a[i],l:j.l(kind())})).filter(j=>j.s==='no'||j.s==='maybe').sort((x,y)=>(x.s==='no'?0:1)-(y.s==='no'?0:1)||x.pri-y.pri));
const done=()=>S.a.every(Boolean);

/* ---------- Question card ---------- */
let back=false;
function card(){
  const c=$('#card');
  if(!S.k){
    c.innerHTML=`<div class="count"><span>Takes about a minute</span></div><h2 class="h3">What kind of business is it?</h2><div class="kinds">${Object.entries(K1).map(([k,v])=>`<button type="button" data-k="${k}" aria-label="${cap(v.o)}">${v.t}</button>`).join('')}</div>`;
    c.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{setKind(x.dataset.k);track('kind');refocus()});
  }else if(S.i>=8&&done()){
    const L=leaks(),n=L.length;
    c.innerHTML=`<div class="count"><span>${back?'Welcome back. Your last check, '+new Date(S.when).toLocaleDateString('en-GB',{day:'numeric',month:'long'}):'Check finished'}</span><button class="link" type="button" id="redo">${back?'Check again':'Start again'}</button></div>
    <h2 class="h3" tabindex="-1">${n?`${many(n)}. Start with this one: ${low(L[0].l)}.`:'No leaks from your answers. That\u2019s rare, so it\u2019s worth a second look.'}</h2><div id="cardSend"></div>`;
    $('#redo').onclick=redo;
    if(Lead.S.sent)$('#cardSend').innerHTML=`<p class="msg" style="margin:0">Sent. We replied in ${Lead.S.sent.secs} seconds.</p><a class="btn" href="#send" style="width:100%;margin-top:14px">See the reply</a>`;
    else{capture($('#cardSend'),'c1','Send me the full list');$('#cardSend').insertAdjacentHTML('beforeend','<p class="small" style="margin-top:12px"><a href="#list">Read it on this page first</a></p>')}
  }else{
    const j=J[S.i],b=(v,t)=>`<button type="button" data-v="${v}" aria-pressed="${S.a[S.i]===v}">${t}</button>`;
    c.innerHTML=`<div class="count"><span>Question ${S.i+1} of 8</span><button class="link" type="button" id="prev">Back</button></div><h2 class="h3" tabindex="-1">${j.q(kind())}</h2><div class="ans">${b('yes','Yes')}${b('no','No')}${b('maybe','Not sure')}</div>`;
    c.querySelectorAll('.ans button').forEach(x=>x.onclick=()=>{S.a[S.i]=x.dataset.v;S.i=S.a.findIndex((v,k)=>k>S.i&&!v);if(S.i<0)S.i=S.a.findIndex(v=>!v);if(S.i<0){S.i=8;S.when=Date.now();track('finish')}back=false;save();paint();refocus()});
    $('#prev').onclick=()=>{if(S.i)S.i--;else S.k='';paint();refocus()};
  }
}
const refocus=()=>{const h=$('#card h2');h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})};
function redo(){S.a.fill(null);S.i=0;S.when=null;S.k='';back=false;save();paint();refocus()}
function setKind(k){S.k=k;const v=K1[k];$('#kind2').value=k;$('#cQuiet').value=v.q;$('#cBook').value=v.b;$('#cVal').value=v.val;save();paint();worth();demos()}

/* ---------- Leak list ---------- */
function list(){
  const L=leaks(),n=S.a.filter(Boolean).length,t=L[0],k=kind();
  $('#listTitle').textContent=!n?'Your leak list':done()?(L.length?`You have ${many(L.length)}`:'No leaks found'):(L.length?`${many(L.length)} so far, ${8-n} to check`:`No leaks so far, ${8-n} to check`);
  $('#first').innerHTML=t?`<div class="first"><h3>Fix this first: ${low(t.l)}</h3><p>${t.pri<5?'These people already want to buy, so it\u2019s often the quickest one to win back.':'Nothing closer to the sale is leaking, so this is the next one worth fixing.'}</p><p><strong>The fix:</strong> ${t.f}.</p></div>`
    :`<div class="first calm"><h3>${done()?'Your answers look watertight':'Nothing checked yet'}</h3><p>${done()?'Leave an email or mobile number and we\u2019ll look for the leaks that don\u2019t show up in eight questions.':'Answer the eight questions above and your first fix shows here.'}</p></div>`;
  const at=j=>L.findIndex(x=>x.i===j.i),rank=j=>at(j)>-1?at(j):(j.s?20:10)+j.pri;
  $('#leaks').innerHTML=J.map((j,i)=>({...j,i,s:S.a[i]})).sort((a,b)=>rank(a)-rank(b)).map(j=>`<li><i class="dot ${j.s||''}"></i><div><b>${j.s==='yes'?j.ok(k):j.s?j.l(k):j.n}</b><span>${j.s==='yes'?'Holding':j.s==='maybe'?'Worth checking. '+j.f:j.s?j.f:'Not checked yet'}</span></div></li>`).join('');
  $('#pipe').setAttribute('aria-label','A pipe carrying people through eight joints. '+(n?`${L.length} leaking so far: ${L.map(x=>x.n).join(', ')||'none'}.`:'Joints you answer no to spring a leak.'));
}

/* ---------- What it could be worth ---------- */
function worth(){
  const v=id=>Math.max(0,parseFloat($(id).value)||0),m=v('#cQuiet')*Math.min(10,v('#cBook'))/10*v('#cVal');
  $('#sum').textContent=`About ${gbp(m)} a month`;
  $('#sumYear').textContent=`That\u2019s around ${gbp(m*12)} a year. An estimate, based on how many you normally book.`;
}
['#cQuiet','#cBook','#cVal'].forEach(i=>$(i).addEventListener('input',worth));

/* ---------- The fixes, each with a demo in the visitor's own terms ---------- */
const F=[['found',found],['catch',quote],['reply',reply],['paid',book],['back',again],['trust',review],['time',board],['nums',nums]].map(([id,go])=>({id,go}));
const demos=()=>F.forEach(f=>f.go($('#s-'+f.id)));
$('#kind2').onchange=e=>setKind(e.target.value);$('#bizName').oninput=e=>{S.biz=e.target.value;demos()};
function openFix(id){S.open=id;document.querySelectorAll('[data-f]').forEach(b=>{const o=b.dataset.f===id;b.setAttribute('aria-expanded',o);$('#d-'+b.dataset.f).hidden=!o})}
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>openFix(S.open===b.dataset.f?null:b.dataset.f));
function marks(){F.forEach(f=>{const s=J.map((j,i)=>j.fix===f.id?S.a[i]:0);$('#m-'+f.id).textContent=s.includes('no')?'Leaking in your check':s.includes('maybe')?'Worth checking':''})}
function chips(el,items,cur,fn){el.innerHTML=items.map((x,i)=>`<button type="button" class="chip" aria-pressed="${i===cur}">${x}</button>`).join('');[...el.children].forEach((b,i)=>b.onclick=()=>{const at=el.parentNode,r=[...at.querySelectorAll('.row')].indexOf(el);fn(i);const n=at.querySelectorAll('.row')[r];n&&n.children[i]&&n.children[i].focus({preventScroll:true})})}
const who=()=>`<div class="who">${esc(myName())}</div>`;

function found(el,on=1){const k=kind();
  el.innerHTML=`<div class="row"></div><div class="bub out">${k.near}</div>${on?`<div class="bub in" style="max-width:100%"><b>${esc(myName())}</b><br>${k.line}<br>Photos, prices and reviews<br><span class="ok">Book or enquire</span></div><p class="small">A complete profile, up-to-date hours and a link that works.</p>`:`<div class="bub in" style="max-width:100%">Three others nearby, with photos, hours and a booking link.</div><p class="small">${esc(myName())} is round the corner, but nothing tells Google that.</p>`}`;
  chips(el.firstChild,['Before','After'],on,i=>found(el,i));
}
function quote(el,n=1,x=0){const k=kind(),P=k.svc,a=P[n],T=['This week','This month','Just looking'];
  el.innerHTML=`${who()}<p class="small">What do you need?</p><div class="row"></div><p class="small">How soon?</p><div class="row"></div><div class="big">${gbp(a[1])} to ${gbp(a[2])}</div><div class="row"><button type="button" class="btn">Send my enquiry</button></div><p class="small" aria-live="polite">They see a guide price straight away, and you get their details.</p>`;
  const r=el.querySelectorAll('.row');chips(r[0],P.map(p=>p[0]),n,i=>quote(el,i,x));chips(r[1],T,x,i=>quote(el,n,i));
  r[2].firstChild.onclick=()=>{el.lastChild.innerHTML=`<span class="ok">Caught.</span> You get: ${low(a[0])}, ${low(T[x])}, guide price seen, and how to reach them.`};
}
function reply(el){const k=kind();
  el.innerHTML=`${who()}<div class="bub in">Type a message as if you were a ${k.who}.</div><div class="rt" style="display:contents"></div><form class="row" style="margin-top:auto"><label class="sr" for="rIn">Message as a ${k.who}</label><input id="rIn" autocomplete="off"><button class="btn" type="submit">Send</button></form><div class="row rc"></div>`;
  const rt=el.querySelector('.rt'),rc=el.querySelector('.rc'),inp=el.querySelector('input');inp.value=k.ask;
  el.querySelector('form').onsubmit=e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;const t0=performance.now();
    rt.innerHTML=`<div class="bub out">${esc(t)}</div>`;rc.innerHTML='';
    setTimeout(()=>{const a=t===k.ask?k.ans:`Hi, thanks for your message. We\u2019re with a ${k.who} right now, so here\u2019s where you can book or see prices. A person will answer your question today.`;
      rt.insertAdjacentHTML('beforeend',`<div class="bub in">${a}</div><p class="small">Replied in ${((performance.now()-t0)/1000).toFixed(1)} seconds</p>`);
      let n=0;const M=['Hi, still thinking about it? We can hold a place for you this week.','Hi, just checking you saw this. Reply stop and we won\u2019t message again.','Last one from us. The link still works whenever you\u2019re ready.'],D=['Next day','Day 4','Day 8'];
      const step=()=>{rc.innerHTML=n<3?'<button type="button" class="chip">They go quiet</button><button type="button" class="chip">They answer</button>':'<p class="small">Three follow-ups, then it stops for good.</p>';if(n<3){rc.children[0].onclick=()=>{rt.insertAdjacentHTML('beforeend',`<p class="small">${D[n]}</p><div class="bub in">${M[n]}</div>`);n++;step()};rc.children[1].onclick=()=>{rt.insertAdjacentHTML('beforeend','<div class="bub out">Yes please, let\u2019s go ahead</div><p class="ok">Follow-ups stopped. You get an alert.</p>');rc.innerHTML=''}}};step();
    },600)};
}
function book(el,n=-1){const k=kind(),T=k.slots||W1,G=[1,4];
  el.innerHTML=`${who()}<p class="small">${k.slots?'Choose a date':'Choose a time'}</p><div class="row"></div><div aria-live="polite">${n<0?'<p class="small">Crossed-out ones are already taken.</p>':`<div class="big">${T[n]}</div><p class="small" style="margin:6px 0 14px">A ${gbp(k.dep)} deposit holds it and comes off the bill.</p><button type="button" class="btn">Pay ${gbp(k.dep)} and book</button>`}</div>`;
  const r=el.querySelector('.row');chips(r,T,n,i=>book(el,i));G.forEach(i=>r.children[i].disabled=true);
  const b=el.querySelector('.btn');if(b)b.onclick=()=>{b.outerHTML=`<p class="ok">Booked for ${T[n]}. Deposit paid.</p><p class="small">Demo only, no money is taken. A real one goes in your calendar and sends a reminder.</p>`};
}
function again(el,w=2){const k=kind(),A=['1 week','1 month','3 months','6 months','1 year'];
  el.innerHTML=`${who()}<label for="wk">Time since their last visit: <b id="wkn"></b><input id="wk" type="range" min="0" max="4" value="${w}"></label><div class="bub in" id="wm" aria-live="polite"></div><div style="margin-top:auto"><p class="small" style="margin-bottom:8px">Loyalty: four visits so far, money off the sixth</p><div class="stamps" aria-hidden="true">${[1,1,1,1,0,0].map(x=>`<i class="${x?'on':''}"></i>`).join('')}</div></div>`;
  const i=el.querySelector('#wk'),f=()=>{const v=+i.value;i.setAttribute('aria-valuetext',A[v]);el.querySelector('#wkn').textContent=A[v];el.querySelector('#wm').textContent=v<2?'Thanks for choosing us. Any questions, just reply here.':v<4?k.due:'We haven\u2019t seen you for a while. Here\u2019s something off if you come back this month.'};i.oninput=f;f();
}
function review(el,on=0){const k=kind();
  el.innerHTML=who()+(on?`<div class="bub in">Thanks for choosing us. If you have a minute, how did we do? It helps other people decide.<br><span style="text-decoration:underline">Leave a Google review</span></div><p class="small">Sent the same day, to every ${k.who}, without anybody having to remember.</p><div class="row" style="margin-top:auto"><button type="button" class="chip">Reset</button></div>`:`<p class="small">You\u2019ve just finished with a ${k.who}.</p><div class="big">${k.svc[0][0]}</div><div class="row"><button type="button" class="btn">Mark as finished</button></div>`);
  el.querySelector('button').onclick=()=>review(el,on?0:1);
}
function board(el,P=null,m='Tap a name to move them on.'){const k=kind();P=P||[['Amy',k.svc[1][0],0],['Jo',k.svc[0][0],0],['Priya',k.svc[2][0],1]];
  const N=['New','Quoted','Booked'],A=['','Quote sent. A follow-up is set for tomorrow.','Booked. Confirmation sent, follow-ups stopped.'];
  el.innerHTML=`${who()}<div class="board">${N.map((n,c)=>`<div><h4>${n}</h4>${P.map((p,i)=>p[2]===c?`<button type="button" data-i="${i}"><b>${p[0]}</b><br>${p[1]}</button>`:'').join('')}</div>`).join('')}</div><p class="small" aria-live="polite" style="margin-top:auto">${m}</p>`;
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,Q=P.map(p=>[...p]);Q[i][2]=(Q[i][2]+1)%3;board(el,Q,Q[i][2]?`${Q[i][0]}: ${A[Q[i][2]]}`:'Back to new.');el.querySelector(`[data-i="${i}"]`).focus({preventScroll:true})});
}
function nums(el,n=0){
  const D=[['Instagram',42,6],['Google',18,11],['Referrals',9,7],['Facebook',12,2]],mx=[42,11][n];
  el.innerHTML=`<div class="row"></div>${D.map(d=>`<div class="bar"><span>${d[0]}</span><i class="${n&&d[2]/d[1]<.2?'low':''}" style="width:${d[n+1]/mx*100}%"></i><b>${d[n+1]}</b></div>`).join('')}<p class="small" style="margin-top:auto">${n?'Social media brings plenty of people but few bookings. That\u2019s the leak to look at.':'Example figures for one month. Now look at bookings.'}</p>`;
  chips(el.firstChild,['Enquiries','Bookings'],n,i=>nums(el,i));
}

$('#again').onclick=()=>{if(done())redo()};

/* ---------- The pipe ---------- */
const cv=$('#pipe'),cx=cv.getContext('2d');let W=0,H=0,T=16,pts=[],js=[],drops=[],seen=true,last=0,clock=0;
function size(){
  const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
  T=Math.max(15,Math.min(30,H*.056));pts=[];js=[];
  const fs=Math.max(13,Math.min(17,W*.03)),y0=T*.83+fs+18,rh=(H-y0-T*.6)/3.55,m=T*.9,R=rh/2,xl=m+R+(W>480?34:0),xr=W-m-R,add=(x,y)=>pts.push([x,y]);
  for(let k=0;k<4;k++){const y=y0+k*rh,rt=k%2===0,a=rt?(k?xl:-20):xr,b=rt?xr:(k===3?-20:xl),n=Math.ceil(Math.abs(b-a)/2);
    const fr=[.27,.73].map(f=>{const x=rt?W*f:W*(1-f);return x});let hit=0;
    for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;add(x,y);if(hit<2&&(rt?x>=fr[hit]:x<=fr[hit])){js.push(pts.length-1);hit++}}
    if(k<3){const s=rt?1:-1,c=rt?xr:xl,q=Math.ceil(Math.PI*R/2);for(let i=1;i<q;i++){const t=-Math.PI/2+Math.PI*i/q;add(c+s*Math.cos(t)*R,y+R+Math.sin(t)*R)}}
  }
  draw(0);
}
const stroke=(a,b,w,c)=>{cx.beginPath();for(let i=a;i<=b;i+=2)cx[i===a?'moveTo':'lineTo'](pts[i][0],pts[i][1]);cx.lineTo(pts[b][0],pts[b][1]);cx.lineWidth=w;cx.strokeStyle=c;cx.stroke()};
const K={no:.7,maybe:.85,yes:1,null:.95};
function draw(dt){
  if(js.length<8)return;clock+=dt;cx.clearRect(0,0,W,H);cx.lineJoin='round';cx.lineCap='butt';
  const e=pts.length-1;stroke(0,e,T,'#2a4c86');stroke(0,e,T-2.5,'#08101f');
  let lv=1,from=0;const lev=[];
  for(let j=0;j<=8;j++){const to=j<8?js[j]:e;stroke(from,to,Math.max(1.5,(T-8)*lv),'#1f9bff');stroke(from,to,Math.max(1.1,(T-8)*lv*.62),'#7fd6ff');stroke(from,to,Math.max(.6,(T-8)*lv*.2),'#f4fbff');lev.push([from,to,lv]);from=to;if(j<8)lv*=K[S.a[j]]}
  cx.save();cx.translate(0,-T*.3);stroke(0,e,Math.max(1,T*.07),'#ffffff3d');cx.restore();
  // customers moving through
  const gap=Math.max(26,T*1.9),sp=clock*62;
  cx.fillStyle='#fff';lev.forEach(([a,b,l],k)=>{for(let s=(sp%gap);s<=e*2;s+=gap){const i=Math.floor(s/2);if(i<a||i>=b)continue;const id=Math.round((s-sp%gap)/gap)-Math.floor(sp/gap);if((((id*37)%100)+100)%100>l*100)continue;cx.beginPath();cx.arc(pts[i][0],pts[i][1],Math.max(2,(T-9)*.34),0,7);cx.fill()}});
  // joints
  js.forEach((p,j)=>{const [x,y]=pts[p],s=S.a[j],cur=S.k&&S.i===j,w=T*.95,h=T*1.65;
    if(cur){const z=calm?.5:(Math.sin(clock*3.4)+1)/2;cx.strokeStyle=`rgba(236,247,247,${.35+.5*z})`;cx.lineWidth=2;cx.beginPath();cx.roundRect(x-w/2-6,y-h/2-6,w+12,h+12,7);cx.stroke()}
    const c=s==='no'?['#ffa596','#ff7561','#b3402f']:s==='maybe'?['#e88a7b','#c9604f','#7c3327']:s==='yes'?['#ffffff','#dfe5f3','#93a0c0']:['#8d97b4','#5f6a8a','#38425f'];
    const gr=cx.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,c[1]);gr.addColorStop(.22,c[0]);gr.addColorStop(.6,c[1]);gr.addColorStop(1,c[2]);
    cx.fillStyle=gr;cx.beginPath();cx.roundRect(x-w/2,y-h/2,w,h,4);cx.fill();cx.fillStyle='#0000002e';cx.fillRect(x-w/2,y-h/2+3,1.5,h-6);cx.fillRect(x+w/2-1.5,y-h/2+3,1.5,h-6);
    if(s==='no'){cx.strokeStyle='#5a120a';cx.lineWidth=2;cx.beginPath();cx.moveTo(x-1,y-h*.3);cx.lineTo(x+3,y-h*.05);cx.lineTo(x-3,y+h*.12);cx.lineTo(x+1,y+h*.5);cx.stroke()}
    const fs=Math.max(13,Math.min(17,W*.03));cx.font=`${cur||s==='no'?600:500} ${fs}px Archivo,"Helvetica Neue",Arial,sans-serif`;cx.textAlign='center';cx.fillStyle=s==='no'?'#ff9a8b':cur?'#fff':'#aebbd6';cx.fillText(J[j].n,x,y-h/2-(cur?11:8));
    const rate=s==='no'?11:s==='maybe'?3.5:s==='yes'?0:1.1;if(dt&&Math.random()<rate*dt)drops.push({x:x+(Math.random()-.5)*w*.5,y:y+h/2,v:8,u:(Math.random()-.5)*(s==='no'?26:6),r:Math.max(1.8,T*.13)*(.7+Math.random()*.6),a:1,c:s?'#ff7561':'#5cc3ff'});
    if(!dt&&rate)[0,1,2].slice(0,s==='no'?3:1).forEach(k=>{cx.fillStyle=s?'#ff7561':'#5cc3ff';cx.beginPath();cx.arc(x+(k-1)*3,y+h/2+6+k*7,2.4,0,7);cx.fill()})});
  drops=drops.filter(d=>{d.v+=190*dt;d.y+=d.v*dt;d.x+=d.u*dt;d.a-=dt*1.55;if(d.a<=0)return false;cx.globalAlpha=Math.min(1,d.a*1.4);cx.fillStyle=d.c;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.fill();return true});cx.globalAlpha=1;
}
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(seen&&!document.hidden)draw(dt);requestAnimationFrame(loop)}
function paint(){card();list();marks();Lead.boxes();Lead.bar();if(calm)draw(0)}

/* ---------- Start, picking up the visitor's last check or the type in the link ---------- */
Object.assign(Lead.ctx,{kind:()=>S.k,answers:()=>S.a,leaks:()=>leaks().map(x=>({l:x.l,f:x.f})),done,biz:()=>S.biz,people:()=>kind().pl,onChange:()=>{if(Lead.S.sent&&Lead.S.sent.biz&&!S.biz){S.biz=Lead.S.sent.biz;$('#bizName').value=S.biz;demos()}card()}});
{let o=null;try{o=JSON.parse(localStorage.getItem(KEY));back=!!(o&&o.i>=8)}catch(e){}
  if(o&&Array.isArray(o.a)&&o.a.length===8){S.k=K1[o.k]?o.k:'';S.a=o.a.map(v=>['yes','no','maybe'].includes(v)?v:null);S.i=Math.max(0,Math.min(8,o.i|0));if(S.i===8&&!done())S.i=S.a.findIndex(v=>!v);S.when=o.when||Date.now()}
  const k=new URLSearchParams(location.search).get('k');if(K1[k]&&!S.a.some(Boolean))S.k=k;
  if(S.k){$('#kind2').value=S.k;const v=K1[S.k];$('#cQuiet').value=v.q;$('#cBook').value=v.b;$('#cVal').value=v.val}}
openFix('reply');paint();worth();demos();
Lead.setBar(()=>{const n=leaks().length;return done()?[n?`${n} ${n>1?'leaks':'leak'} found`:'Check finished','Send me the list','#getcheck']:['Where are you leaking?','Start the check','#top']});
{const ro=new ResizeObserver(size);ro.observe(cv);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(cv)}
if(document.fonts)document.fonts.ready.then(()=>draw(0));if(!calm)requestAnimationFrame(t=>{last=t;loop(t)});
}
