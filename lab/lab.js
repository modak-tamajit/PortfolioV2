(() => {
  'use strict';
  const lab = document.getElementById('lab');
  const find = s => lab.querySelector(s);
  const host = find('#lab-stage');
  const current = find('#lab-live');
  const plain = find('#lab-text');
  const history = find('.lab-footer ol');
  const destination = find('.lab-case');
  const templates = new Map(Array.from(lab.querySelectorAll('template[data-lab]'), t => [t.dataset.lab, t]));
  const modules = window.firstPCLab = Object.create(null);
  const pending = new Map();
  let selected, dispose;

  // Copy only the selected static script. In the portable file it is already inline.
  function load(key) {
    if (modules[key]) return Promise.resolve(modules[key]);
    if (pending.has(key)) return pending.get(key);
    const source = templates.get(key).content.querySelector('script');
    const task = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const finish = () => {
        script.remove();
        if (modules[key]) resolve(modules[key]);
        else reject(new Error('Missing experiment'));
      };
      if (source.hasAttribute('src')) {
        script.onload = script.onerror = finish;
        script.src = source.getAttribute('src');
        document.head.append(script);
      } else {
        script.textContent = source.textContent;
        document.head.append(script);
        finish();
      }
    }).finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  }
  function log(message) {
    const row = document.createElement('li');
    row.textContent = message;
    history.append(row);
    if (history.childElementCount > 100) history.firstElementChild.remove();
    find('summary span').textContent = '(' + history.childElementCount + ')';
    history.scrollTop = history.scrollHeight;
  }
  function link(id, label) {
    destination.href = '#' + id;
    destination.textContent = label;
  }
  function mount(mod,project) {
    dispose?.();
    host.replaceChildren();
    history.replaceChildren();
    find('details').open = false;
    find('#lab-label').textContent = mod.title;
    const events = new AbortController();
    const cleanup = mod.mount({host, log, link, project, signal:events.signal});
    dispose = () => {events.abort(); cleanup?.()};
    plain.hidden = true;
    current.hidden = false;
  }
  async function select(hash = '#lab',project) {
    const key = hash === '#lab' ? 'terminal' : hash.replace(/^#lab-/, '');
    const warning=find('.lab-warning');
    if (!templates.has(key)) return;
    if (selected === key) {
      if(key==='architecture' && project && modules[key]){
        const target=Array.from(host.querySelectorAll('[data-map]')).find(b=>b.dataset.map===project);
        if(target && target.getAttribute('aria-pressed')!=='true')target.click();
      }
      return;
    }
    warning.hidden=true;
    selected = key;
    for (const a of lab.querySelectorAll('.lab-switcher a')) {
      if (a.id === 'lab-' + key) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    lab.setAttribute('aria-busy','true');
    try {
      const module = await load(key);
      if (selected !== key) return;
      lab.dataset.experiment = key;
      mount(module,project);
    } catch {
      if (selected !== key) return;
      dispose?.();
      selected = null;
      current.hidden = true;
      warning.hidden = false;
      plain.hidden = false;
    } finally {
      if (selected === key || !selected) lab.removeAttribute('aria-busy');
    }
  }
  // Before enhancement, each URL lands on its matching reading paragraph.
  for(const a of lab.querySelectorAll('.lab-switcher a')){
    const id=a.hash.slice(1);
    document.getElementById(id).removeAttribute('id');
    a.id=id;
  }
  lab.dataset.ready = 'true';
  find('.lab-reset').addEventListener('click', () => {
    if (modules[selected]) {
      mount(modules[selected]);
    }
  });
  window.selectLab = select;
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => window.dispatchEvent(new Event('labresize'))).observe(lab);
  }
  function init() {
    if (!selected) select(templates.has(location.hash.slice(5)) ? location.hash : '#lab');
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        init();
      }
    }, {rootMargin:'400px 0px'});
    observer.observe(lab);
  } else init();
})();
