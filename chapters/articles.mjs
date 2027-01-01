import register from '../projects.js';
const {studies}=register;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Use the same object as the flat gallery, with separate SVG paint references.
function plate(id) {
  return register.illustration(studies.findIndex(study=>study.id===id),'plate');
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
