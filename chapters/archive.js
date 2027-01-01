'use strict';
// The same two candidate paths, positive costs and closures as FloodDrill.swift.
// All other streets are geographic context and cannot change the route calculation.
const drillRoads=[
  ['Home','Canal underpass',2],
  ['Canal underpass','Canal junction',2,1],
  ['Canal junction','Community hall',2],
  ['Home','School Lane',3],
  ['School Lane','Ridge Road',3],
  ['Ridge Road','Community hall',2,2]
];
const drillPaths={canal:[0,1,2],ridge:[3,4,5]};
function drillRoute(stage,requested){
  const closed=drillRoads.flatMap((road,id)=>stage>=road[3]?[id]:[]);
  const time=path=>path.reduce((total,i)=>total+drillRoads[i][2],0);
  const open=Object.keys(drillPaths).filter(key=>!drillPaths[key].some(id=>closed.includes(id)));
  const fastest=open.sort((a,b)=>time(drillPaths[a])-time(drillPaths[b]))[0];
  const selected=requested||fastest;
  const path=open.includes(selected)?drillPaths[selected]:[];
  return {closed,path,minutes:time(path),fastest,selected};
}
(() => {
  const map=document.querySelector('.archive-map');
  const buttons=map.querySelectorAll('.archive-tools button');
  const roads=map.querySelectorAll('.atlas-links use');
  const choices=map.querySelectorAll('.atlas-choice');
  const targets=map.querySelectorAll('.atlas-hit g');
  const itinerary=map.querySelector('.atlas-legs');
  const legs=itinerary.querySelectorAll('li');
  const reset=itinerary.querySelector('button');
  const names={canal:'Canal underpass',ridge:'Ridge Road'};
  let stage=0,inspecting;

  function inspect(key,closed){
    drillPaths[key].forEach((id,i)=>{
      const [from,to,cost]=drillRoads[id];
      const row=legs[i],blocked=closed.includes(id);
      row.dataset.closed=String(blocked);
      row.querySelector('span').textContent=from+' → '+to;
      row.querySelector('b').textContent=blocked?'Closed':cost+' min';
    });
  }
  function show(requested){
    inspecting=requested;
    const {closed,path,minutes,selected,fastest}=drillRoute(stage,requested);
    const via=minutes?names[selected]:requested?names[requested]:'Both roads closed';
    map.dataset.flood=['dry','rising','blocked'][stage];
    map.dataset.route=minutes?selected:'none';
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(stage===i)));
    roads.forEach((edge,i)=>{
      edge.classList.toggle('blocked',closed.includes(i));
      edge.classList.toggle('route',path.includes(i));
      edge.classList.toggle('faded',!!requested&&!drillPaths[requested].includes(i));
    });
    choices.forEach(button=>{
      const key=button.dataset.path;
      const time=drillRoute(stage,key).minutes;
      button.dataset.closed=String(!time);
      button.setAttribute('aria-expanded',String(key===requested));
      const action=requested===key?'Hide details for ':'Inspect ';
      button.setAttribute('aria-label',action+names[key]+', '+(time?time+' minutes':'closed'));
      button.querySelector('span').textContent=time?time+' min':'Closed';
    });
    map.querySelector('.map-time').textContent=minutes?minutes+' min':requested?'Closed':'No route';
    map.querySelector('.atlas-via').textContent=via;
    const message=[
      'Both routes are open. The fastest takes 6 minutes via the underpass and junction.',
      'The canal underpass is flooded. The detour past the school takes 8 minutes.',
      'Both roads are flooded. Neither route reaches the hall.'
    ][stage];
    let details=message;
    if(requested){
      inspect(requested,closed);
      if(minutes)details=names[requested]+' · '+minutes+' minutes from home to the hall.';
      else if(fastest)details='The underpass is flooded. The route via Ridge Road is still open.';
      else details=names[requested]+' is cut off. Neither route reaches the hall.';
      reset.textContent=fastest&&requested!==fastest?'Back to fastest route':'Close details';
    }
    map.querySelector('#map-answer').textContent=details;
    itinerary.hidden=!requested;
  }
  buttons.forEach((button,i)=>button.onclick=()=>{stage=i;show()});
  for(const entry of [...choices,...targets]){
    entry.onclick=()=>show(inspecting===entry.dataset.path?undefined:entry.dataset.path);
  }
  reset.onclick=()=>{
    show();
    buttons[stage].focus({preventScroll:true});
  };
  show();
})();
