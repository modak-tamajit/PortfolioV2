'use strict';
(() => {
 const root=document.querySelector('#devops');
 const all=sel=>Array.from(root.querySelectorAll(sel));
 const q=sel=>root.querySelector(sel);
 const data=JSON.parse(q('#ops-data').textContent);
 const check=q('.ops-corrupt input');
 const advance=q('#ops-next'),reset=q('#ops-reset');
 const delay=q('.ops-delay input'),compare=q('.ops-output input');
 const traceButtons=all('[data-trace]');
 const diagram=q('.ops-diagram'),readouts=all('.ops-readouts div');
 const events=all('.ops-events li'),gates=all('.ops-pipeline li');
 const list=q('.ops-record dl');
 let index=0,stage=0,previewDelay=false;

 function drawClock(seconds){
   const remaining=900-seconds;
   const clock=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
   const label=previewDelay && stage<2?'After delay':stage>0?'Time left':'Round limit';
   const rem=q('.ops-remaining'),fill=q('.ops-meter-fill'),cap=q('.ops-clock-label');
   if(rem)rem.textContent=clock;
   if(cap)cap.textContent=label;
   if(fill&&fill.style)fill.style.transform='scaleX('+Math.max(0,remaining/900)+')';
   events.forEach((row,i)=>{
     row.classList.toggle('active',i===stage);
     row.classList.toggle('done',i<stage);
     row.classList.toggle('dropped',i===2&&stage>=2);
   });
   const syncTime=q('.ops-ev-sync');
   if(syncTime){
     const m=Math.floor(seconds/60),s=seconds%60;
     syncTime.textContent='12:'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
   }
   drawRows(label+' '+clock,[
     ['Start','12:00'],
     ['Deadline',stage?'12:15':'—'],
     ['Reply',['Waiting','Pending','Lost','Synced'][stage]]
   ]);
   return clock;
 }
 function drawRows(summary,values){
   readouts.forEach((row,i)=>{
     row.querySelector('dt').textContent=values[i][0];
     row.querySelector('dd').textContent=values[i][1];
   });
   diagram.setAttribute('aria-label',summary+'. '+values.map(pair=>pair.join(' ')).join('. '));
 }
 function drawBackup(blocked){
   const changed=check.checked;
   diagram.dataset.disk=changed?'changed':stage?'verified':'waiting';
   const statuses=['Intact',changed?'Changed':stage?'Verified':'Saved',blocked?'Blocked':['—','Ready','Written','Checked'][stage],stage>=3?'Passed':'—'];
   gates.forEach((row,i)=>{
     row.classList.toggle('active',i===stage&&!blocked);
     row.classList.toggle('done',i<stage||(i===3&&stage===3));
     row.classList.toggle('blocked',blocked&&i===1);
     const em=row.querySelector('em');
     if(em)em.textContent=statuses[i];
   });
   drawRows('Event backup',[
     ['Original','Intact'],
     ['Backup',statuses[1]],
     ['Restore',statuses[2]]
   ]);
 }
 function drawChannels(both){
   const out=stage?'84':'—',err=both?'184':'—';
   q('.ops-stdout strong').textContent=out;
   q('.ops-stderr strong').textContent=err;
   q('.ops-stdout').classList.toggle('observed',stage>0);
   q('.ops-stderr').classList.toggle('observed',both);
   diagram.setAttribute('aria-label','Recorded run. Standard output, assertions passed '+out+'. Standard error, diagnostics '+err+'.');
 }

 function render(){
   const incident=data[index];
   const blocked=index===1 && check.checked && stage===1;
   const both=index===2 && (stage>=2 || stage===1 && compare.checked);
   let [action,value,description]=blocked?incident.failure:incident.steps[stage];
   diagram.dataset.stage=String(stage);
   if(index===0){
     const clock=drawClock(stage>=2 || previewDelay?Number(delay.value):0);
     if(stage===3)value=clock+' left';
     q('.ops-delay output').textContent=delay.value+' s';
     delay.setAttribute('aria-valuetext',delay.value+' seconds');
   }else if(index===1){
     drawBackup(blocked);
     check.disabled=stage>0;
   }else{
     drawChannels(both);
     compare.disabled=stage>=2;
     if(stage>=2)compare.checked=true;
     if(stage===1 && both){
       action='Compare streams';
       value='184 errors';
       description='The same run shows 84 passing assertions on stdout and 184 allocation errors on stderr. Which part did the test check?';
     }
   }
   const fault=blocked || value==='No reply' || both;
   diagram.classList.toggle('fault',fault);
   q('.ops-report').classList.toggle('fault',fault);
   q('.ops-report span').textContent='0'+(stage+1)+' / '+action;
   q('.ops-report b').textContent=value;
   q('.ops-report p').textContent=description;
   advance.textContent=blocked?'Take fresh backup':incident.steps[stage+1]?.[0]||'Replay';
   if(index===2){
     if(stage===0 && compare.checked)advance.textContent='Read both streams';
     if(stage===1 && both)advance.textContent='Review coverage';
   }
   reset.disabled=stage===0 && !check.checked && !compare.checked && !previewDelay;
 }
 function restart(){
   stage=0;
   previewDelay=false;
   check.checked=compare.checked=false;
   delay.value='30';
   render();
 }
 function select(i){
   index=i;
   const incident=data[i];
   traceButtons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
   q('.ops-detail h3').textContent=incident.title;
   q('.ops-detail>p').textContent=incident.question;
   q('.ops-delay').hidden=i!==0;
   q('.ops-corrupt').hidden=i!==1;
   q('.ops-output').hidden=i!==2;
   diagram.dataset.mode=['clock','backup','streams'][i];
   q('#ops-caption').textContent=incident.project;
   const kindEl=q('#ops-kind');
   kindEl.textContent=incident.kind||(i===2?'Recorded run':'Simulation');
   kindEl.dataset.kind=i===2?'recorded':'sim';
   q('.ops-kicker').textContent=incident.source;
   q('#ops-finding').textContent=incident.evidence;
   const link=q('.case-related');
   link.textContent=incident.link+' ↗';
   link.href='#'+incident.route;
   list.replaceChildren();
   for(const [term,text] of [['Input',incident.question],['Expected',incident.expected],['Observed',incident.observed],['Test',incident.test],['Remaining risk',incident.risk]]){
     const dt=document.createElement('dt'),dd=document.createElement('dd');
     dt.textContent=term;dd.textContent=text;list.append(dt,dd);
   }
   restart();
 }
 traceButtons.forEach((button,i)=>button.onclick=()=>{if(index!==i)select(i)});
 window.selectTrace=project=>select(project==='forgeos'?2:1);
 advance.onclick=()=>{
   if(index===1 && check.checked && stage===1)check.checked=false;
   else if(index===2 && stage===1 && compare.checked)stage=3;
   else if(stage+1<data[index].steps.length)stage++;
   else {restart();return}
   render();
 };
 check.onchange=compare.onchange=render;
 delay.oninput=()=>{previewDelay=true;render()};
 reset.onclick=()=>{restart();advance.focus({preventScroll:true})};
 select(0);
})();
