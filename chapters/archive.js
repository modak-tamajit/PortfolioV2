'use strict';
// This six-edge exercise has two disjoint paths. Compare the costs of the open ones.
function drillRoute(stage){
 const costs=[2,2,2,3,3,2];
 const closed=[[],[1],[1,5]][stage];
 const paths=[[0,1,2],[3,4,5]].filter(path=>!path.some(edge=>closed.includes(edge)));
 const time=path=>path.reduce((total,i)=>total+costs[i],0);
 const path=paths.sort((a,b)=>time(a)-time(b))[0]||[];
 return {closed,path,minutes:time(path)};
}
(() => {
 function choices(container,initial,select){
   const buttons=Array.from(document.querySelectorAll(container+' .archive-tools button'));
   function pick(i){
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     select(i);
   }
   buttons.forEach((b,i)=>b.onclick=()=>pick(i));
   pick(initial);
 }
 const images=document.querySelectorAll('.archive-shot img');
 choices('.archive-store',1,i=>images.forEach((image,j)=>image.hidden=i!==j));
 choices('.archive-map',0,i=>{
   const {closed,path,minutes}=drillRoute(i);
   document.querySelectorAll('.map-roads path').forEach((edge,j)=>{
     edge.classList.toggle('blocked',closed.includes(j));
     edge.classList.toggle('route',path.includes(j));
   });
   document.querySelector('.map-time').textContent=minutes?minutes+' min':'No route';
   document.getElementById('map-answer').textContent=[
    'The underpass route takes six minutes.','The school route takes eight minutes.','Neither path reaches the hall.'
   ][i];
 });
})();
