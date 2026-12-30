import register from '../projects.js';
const {studies}=register;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');

// Each plate echoes the geometry of its corresponding gallery model.
function plate(id) {
 const shapes = {
  forgeos:()=>repeat(16,i=>{
    const u=i%4,v=i>>2, lift=[2,9,11,12].includes(i);
    return `<path transform="translate(${190+(u-v)*37} ${48+(u+v)*18-(lift?26:0)})" fill="${lift?'currentColor':'#131c2a'}" fill-opacity="${lift?.62:.88}" d="M0 0l34 17v32L0 66l-34-17V17zM-34 17L0 34l34-17M0 34v32"/>`;
  }),
  echonav:()=>repeat(42,i=>`<path stroke-opacity="${(i+3)/48}" d="M20 110C100 ${60+i} 94 ${-55+i*8} 193 108S287 ${220-i*7} 367 110"/>`)+repeat(19,i=>`<circle cx="192" cy="110" r="${12+5*i}" opacity=".21"/>`),
  nexux:()=>repeat(30,i=>`<ellipse cx="193" cy="111" rx="142" ry="33" transform="rotate(${-39+2.6*i} 193 111)" opacity="${.38+.55*(i%3===0)}"/>`)+
    '<circle cx="193" cy="111" r="13" fill="currentColor"/><circle cx="295" cy="149" r="5" fill="white"/>',
  extracta:()=>repeat(11,i=>`<g transform="translate(${22+i*16} ${76-i*6}) skewY(12)"><rect width="171" height="87" rx="10" fill="#091a21" fill-opacity=".8"/><path d="M15 20h90m-90 11h57M15 57h103m-103 9h120" stroke-width="2"/></g>`)
 };
 return `<svg class="plate" viewBox="0 -24 390 266" aria-hidden="true">${shapes[id]()}</svg>`;
}

function article(s,i) {
 const {id}=s;
 const sources=s.evidence.map(([name,url])=>`<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)} ↗</a>`).join('');
 return `<article class="case-article" id="${id}" style="--accent:${s.tint}" aria-labelledby="${id}-title">
  <header class="case-heading">
    <div><p class="eyebrow">${esc(s.stack)}</p><h2 id="${id}-title">${esc(s.title)}</h2><h3>${esc(s.question)}</h3></div>
    ${plate(id)}
  </header>
  <div class="case-role"><div><h4>My part</h4><small>${esc(s.credit)}</small></div><p>${esc(s.role)}</p></div>
  <div class="case-guide">
    <h4>Try it <em>yourself.</em></h4>
    <p>${esc(s.example)}</p>
  </div>
  <div class="case-demo"></div>
  <div class="case-research">
    <h4>How it works</h4>
    <ol class="case-path" aria-label="System flow">${s.diagram.map((d,j)=>`<li><small>0${j+1}</small>${esc(d)}</li>`).join('')}</ol>
    <p>${esc(s.mechanism)}</p>
    <div class="case-findings"><div><h4>Evidence</h4><small>${esc(s.scope)}</small></div>
      <div><p>${esc(s.observed)}</p>${sources?`<div class="proof-links">${sources}</div>`:`<p class="case-private">${esc(s.privateSource)}</p>`}</div>
    </div>
    <div class="case-findings"><h4>Open question</h4><div><p>${esc(s.limits)}</p><p><b>Next test</b> ${esc(s.next)}</p>
    <a class="case-related" href="#${s.related[0]}">${esc(s.related[1])} ↗</a></div></div>
  </div>
  <nav class="case-static-links" aria-label="More from ${id}"><a href="#work">← Work</a><a href="#${studies[(i+1)%4].id}">Next project →</a></nav>
 </article>`;
}

export function renderArticles(){
  return '<div id="case-shelf">'+studies.map(article).join('\n')+'</div>';
}
