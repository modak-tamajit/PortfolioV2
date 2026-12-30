'use strict';
(() => {
 const root=document.querySelector('#devops');
 const all=sel=>Array.from(root.querySelectorAll(sel));
 const q=sel=>root.querySelector(sel);
 const data=JSON.parse(q('#ops-data').textContent);
 const check=q('.ops-corrupt input');
 const advance=q('#ops-next');
 const reset=q('#ops-reset');
 const delay=q('.ops-delay input'),compare=q('.ops-output input');
 const traceButtons=all('[data-trace]');
 const stations=all('[data-node]');
 const list=q('.ops-record dl');
 let index=0, stage=0;

 function render(){
   const incident=data[index];
   const blocked=index===1 && check.checked && stage===1;
   let [action,value,description,station]=blocked?incident.failure:incident.steps[stage];
   q('.ops-delay').hidden=index!==0 || stage<2;
   q('.ops-delay output').textContent=delay.value+' s';
   delay.setAttribute('aria-valuetext',delay.value+' seconds');
   q('.ops-output').hidden=index!==2 || stage!==1;
   if(index===0 && stage===3){
     const remaining=900-Number(delay.value);
     value=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+' left';
   }
   if(index===2 && stage===1 && compare.checked){
     value='184 errors';
     description='The same run shows 84 passing assertions on stdout and 184 allocation errors on stderr. Which part did the test check?';
     station=2;
   }
   traceButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   q('.ops-detail h3').textContent=incident.title;
   q('.ops-detail>p').textContent=incident.question;
   q('.ops-report span').textContent='0'+(stage+1)+' / '+action;
   q('.ops-report b').textContent=value;
   q('.ops-report p').textContent=description;
   const diagram=q('.ops-diagram');
   diagram.dataset.lit=String(station);
   const wire=q('.ops-wire');
   if(document.documentElement.dataset.motion==='on' && wire.animate && (stage || index)){
     wire.animate([{strokeDashoffset:88},{strokeDashoffset:0}],{duration:820,easing:'ease-out'});
   }
   q('.ops-diagram').classList.toggle('fault',blocked || value==='No reply' || value==='184 errors');
   q('#ops-caption').textContent=incident.project;
   stations.forEach(node=>{
     const i=Number(node.dataset.node);
     node.classList.toggle('lit',i===station);
     node.querySelector('text').textContent=incident.stations[i];
   });
   all('.ops-stations span').forEach((el,i)=>el.textContent=incident.labels[i]);
   q('.ops-corrupt').hidden=index!==1;
   check.disabled=stage>0;
   advance.textContent=blocked?'Take fresh backup':incident.steps[stage+1]?.[0]||'Replay';
   if(index===2 && stage===1 && compare.checked)advance.textContent='Review coverage';
   reset.disabled=stage===0&&!check.checked;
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
 }
 function restart(){stage=0;check.checked=false;compare.checked=false;delay.value='30';render()}
 function select(i){index=i;restart()}
 traceButtons.forEach((button,i)=>button.onclick=()=>select(i));
 window.selectTrace=project=>select(project==='forgeos'?2:1);
 advance.onclick=()=>{
   if(index===1 && check.checked && stage===1){stage=1;check.checked=false}
   else if(index===2 && stage===1 && compare.checked)stage=3;
   else if(stage+1<data[index].steps.length)stage++;
   else {restart();return}
   render();
 };
 check.onchange=compare.onchange=delay.oninput=render;
 reset.onclick=()=>{restart();advance.focus({preventScroll:true})};
 render();
})();
