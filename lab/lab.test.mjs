import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const studies = runInNewContext(read('../projects.js') + '\n;studies');

// Supply only the DOM calls used by the exercises. A real EventTarget lets us
// verify that the Lab's AbortController disconnects the old experiment.
function element(dataset = {}) {
  const attributes = new Map(), classes = new Set(), fields = new Map();
  return Object.assign(new EventTarget(), {
    dataset, children: [], textContent: '',
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; },
    setAttribute(key, value) { attributes.set(key, String(value)); },
    getAttribute(key) { return attributes.get(key); },
    removeAttribute(key) { attributes.delete(key); },
    classList: {
      toggle(key, on) { if (on) classes.add(key); else classes.delete(key); },
      contains(key) { return classes.has(key); }
    },
    querySelector(key) {
      if (!fields.has(key)) fields.set(key, element());
      return fields.get(key);
    },
    click() { this.dispatchEvent(new Event('click')); }
  });
}
function fixture(name) {
  const window = {firstPCLab:{}}, host = element(), transcript = [];
  const events = new AbortController();
  const document = {
    createElement: () => element(),
    querySelector: key => ({textContent:key === '.bio .lede' ? 'Sample bio' : 'test@example.org'})
  };
  runInNewContext(read(name + '.js'), {window,document,studies});
  const mod = window.firstPCLab[name];
  let destination;
  return {
    mod, host, transcript,
    get destination() { return destination; },
    mount() {
      const cleanup = mod.mount({
        host, signal:events.signal,
        log: line => transcript.push(line), link: id => { destination = id; }
      });
      return () => { events.abort(); cleanup(); };
    }
  };
}
const buttons = n => Array.from({length:n}, () => element());

test('terminal restricts input to portfolio commands and builds case links from the register', () => {
  const lab = fixture('terminal'), {host} = lab;
  const dispose = lab.mount();
  const choices = host.querySelector('.lab-choices').children;
  assert.deepEqual(choices.map(b => b.textContent), ['help','about','projects','skills','communities','infrastructure','contact']);
  function submit(value) {
    host.querySelector('input').value = value;
    const event = new Event('submit', {cancelable:true});
    host.querySelector('form').dispatchEvent(event);
    assert.ok(event.defaultPrevented);
    assert.equal(host.querySelector('input').value, '');
  }
  for (const value of ['constructor','__proto__','projects && whoami','<img>']) {
    submit(value);
    assert.match(host.querySelector('h4').textContent, /Unknown command/);
    assert.equal(host.querySelector('.lab-reply-links').children.length, 0);
    assert.ok(!lab.transcript.at(-1).includes(value));
  }
  submit('  ProJects  ');
  assert.deepEqual(host.querySelector('.lab-reply-links').children.map(a => a.href), Array.from(studies, s => '#' + s.id));
  choices.at(-1).click();
  assert.equal(host.querySelector('p').textContent, 'test@example.org');
  assert.equal(lab.destination, 'contact');
  const count = lab.transcript.length;
  dispose();
  choices[2].click();
  assert.equal(lab.transcript.length, count);
});

test('deployment advances through six gates and keeps v1 available through test failure or rollback', () => {
  const lab = fixture('deploy'), {host} = lab;
  const scenarios = ['ok','test','health'].map(fault => element({fault}));
  const steps = buttons(6), next = host.querySelector('.lab-go');
  host.querySelectorAll = key => key === 'li' ? steps : scenarios;
  const dispose = lab.mount();
  const heading = () => host.querySelector('h4').textContent;
  for (const phase of ['Source','Build','Test','Deploy','Monitor','Improve']) {
    assert.match(heading(), new RegExp('Simulation · ' + phase + ' · Serving'));
    next.click();
  }
  assert.match(heading(), /Source · Serving v1/);
  scenarios[1].click();
  next.click(); next.click();
  assert.match(heading(), /Test · Serving v1/);
  assert.equal(steps[2].dataset.state, 'failed');
  assert.equal(steps[3].dataset.state, 'pending');
  assert.match(next.textContent, /retry/i);
  next.click();
  assert.match(heading(), /Test · Serving v1/);
  next.click();
  assert.match(heading(), /Deploy · Serving v2/);
  scenarios[2].click();
  for (let i=0; i<4; i++) next.click();
  assert.equal(steps[4].dataset.state, 'failed');
  assert.match(next.textContent, /Roll back/);
  next.click();
  assert.equal(steps[4].dataset.state, 'restored');
  assert.match(heading(), /Serving v1/);
  assert.match(lab.transcript.at(-1), /back on v1/);
  next.click();
  assert.equal(scenarios[0].getAttribute('aria-pressed'), 'true');
  assert.equal(steps[0].getAttribute('aria-current'), 'step');
  assert.equal(lab.destination, 'devops');
  dispose();
});

test('architecture highlights the correct graph neighbours and explains every component in text', () => {
  const lab = fixture('architecture'), {host,mod} = lab;
  const charts = Object.keys(mod.models).map(map => element({map}));
  const map = host.querySelector('.lab-map'), nodes = buttons(4);
  host.querySelectorAll = () => charts;
  map.querySelectorAll = key => key === 'button' ? nodes : [];
  const dispose = lab.mount();
  assert.match(host.innerHTML, /role="status".*<ol>/);
  assert.equal(lab.destination, 'nexux');
  assert.deepEqual(Array.from(mod.connected(mod.models.nexux,1)), [0,2,3]);
  assert.deepEqual(Array.from(mod.connected(mod.models.echonav,2)), [1,3]);
  assert.deepEqual(Array.from(mod.connected(mod.models.extracta,0)), [1,2]);
  for (const chart of charts) {
    chart.click();
    const model = mod.models[chart.dataset.map];
    assert.equal(lab.destination, chart.dataset.map);
    assert.equal(chart.getAttribute('aria-pressed'), 'true');
    assert.equal(model.points.length, nodes.length);
    for (const [i,[label,...values]] of model.nodes.entries()) {
      map.closest = () => ({dataset:{node:i}});
      map.click();
      assert.equal(nodes[i].getAttribute('aria-pressed'), 'true');
      assert.equal(nodes.filter(b => b.getAttribute('aria-pressed')==='true').length, 1);
      for (const [j,node] of nodes.entries()) {
        assert.equal(node.classList.contains('lab-connected'), mod.connected(model,i).includes(j));
      }
      const facts = host.querySelector('ol').children;
      assert.deepEqual(facts.map(li=>li.children[0].textContent), ['Input','Output','Responsibility','Failure or limit']);
      assert.deepEqual(facts.map(li=>li.children[1]), values);
      assert.ok(lab.transcript.at(-1).includes(label));
    }
  }
  dispose();
});

test('contribution distinguishes issue ownership, Windows reproduction, proposal and review with feedback', () => {
  const lab = fixture('contribution'), {host} = lab;
  const nav = buttons(4), answers = buttons(2), next = host.querySelector('.lab-go');
  host.querySelectorAll = key => key === 'nav button' ? nav : answers;
  const dispose = lab.mount();
  const feedback = () => host.querySelector('.lab-git-answer p').textContent;
  const paths = ['issues/3','issues/3#issuecomment-7534732177','pull/10/files','pull/10'];
  for (const [i,correct] of [1,0,1,0].entries()) {
    assert.equal(nav[i].getAttribute('aria-current'), 'step');
    assert.equal(host.querySelector('a').href, 'https://github.com/HamidKhan1001/campus-expert-tracker/' + paths[i]);
    assert.equal(feedback(), '');
    answers[1-correct].click();
    assert.match(feedback(), /Try again/);
    answers[correct].click();
    assert.match(feedback(), /^✓/);
    assert.equal(answers[correct].getAttribute('aria-pressed'), 'true');
    assert.ok(lab.transcript.at(-1).includes(feedback()));
    if (i===3) assert.match(host.querySelector('p').textContent, /open proposal at review/);
    next.click();
  }
  assert.equal(nav[0].getAttribute('aria-current'), 'step');
  assert.match(host.querySelector('p').textContent, /maintainer/i);
  assert.equal(lab.destination, 'community');
  dispose();
});
