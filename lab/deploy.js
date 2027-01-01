(() => {
  'use strict';
  const phases = [
    ['Source','Build release','A candidate change is ready. Pick a scenario and take the release through each gate.', 'M7 6v12m10-12v2q0 5-10 5M5 4h4v4H5zm10 0h4v4h-4zM5 16h4v4H5z'],
    ['Build','Run tests','The candidate bundle is ready. Check that it behaves as expected before sending traffic to it.', 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10'],
    ['Test','Deploy v2','Tests passed. The current release stays available while you prepare to switch versions.', 'M9 2h6M10 2v7L3 20q-1 2 1 2h16q2 0 1-2L14 9V2M8 14h8'],
    ['Deploy','Check health','Traffic now reaches v2. A request to the health endpoint will tell you whether to keep it.', 'M12 15V3m-6 6 6-6 6 6M3 15v5h18v-5'],
    ['Monitor','Record outcome','The candidate responded successfully. It becomes the latest healthy release.', 'M2 13h5l3-9 4 16 3-7h5'],
    ['Improve','New run','The release is healthy. Keep the verification step and compare outcomes by trying a failure.', 'M4 10a8 8 0 1 1 1 7M4 4v6h6']
  ];
  const scenarios = [['ok','Clean run'],['test','Fail a test'],['health','Fail health check']];
  const initial = (scenario='ok') => ({scenario, step:0, outcome:''});
  function advance({scenario, step, outcome}) {
    if (step === 5 || outcome === 'restored') return initial();
    if (outcome === 'unhealthy') return {scenario,step,outcome:'restored'};
    if (outcome === 'blocked') return {scenario,step,outcome:'retried'};
    step += 1;
    const failure = step === 2 && scenario === 'test' ? 'blocked'
      : step === 4 && scenario === 'health' ? 'unhealthy' : '';
    return {scenario,step,outcome:failure};
  }
  function describe({step,outcome}) {
    const [name,action,copy] = phases[step];
    const [next,message] = ({
      blocked:['Fix & retry test','A regression failed the test. Deployment is blocked. Apply the sample fix and run that test again.'],
      retried:['Deploy v2','The corrected build passed on retry. You can now deploy it.'],
      unhealthy:['Roll back to v1','The health check failed after the switch. Restore traffic to the last healthy version.'],
      restored:['New run','Traffic is back on v1. Add this health check to the pre-release checks before trying again.']
    })[outcome] || [action,copy];
    const version = step < 3 || outcome === 'restored' ? 'v1' : 'v2';
    return {name,next,message,version};
  }
  function mount({host,log,link,signal}) {
    link('devops','See engineering evidence');
    host.innerHTML = `
      <div class="lab-choices lab-faults" role="group" aria-label="Start a simulation scenario">
        ${scenarios.map(([id,label]) => '<button type="button" data-fault="' + id + '">' + label + '</button>').join('')}
      </div>
      <ol class="lab-pipeline">
        ${phases.map(([name,,,d]) => '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>' + name + '<small></small></li>').join('')}
      </ol>
      <div class="lab-event">
        <div role="status" aria-atomic="true"><h4></h4><p></p></div>
        <button type="button" class="lab-go"></button>
      </div>`;
    const buttons = host.querySelectorAll('[data-fault]');
    const action = host.querySelector('.lab-go');
    const steps = host.querySelectorAll('li');
    let state;
    function render(value) {
      state = value;
      const {name,next,message,version} = describe(state);
      const failure = ['blocked','unhealthy'].includes(state.outcome);
      const scenario = scenarios.find(pair=>pair[0]===state.scenario)[1];
      for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.fault===state.scenario));
      steps.forEach((item,i) => {
        const active = i === state.step;
        const flag = active && failure ? 'failed' : active && state.outcome==='restored' ? 'restored'
          : active && i<5 ? 'current' : i<=state.step ? 'done' : 'pending';
        item.dataset.state = flag;
        item.querySelector('small').textContent = flag;
        if (active) item.setAttribute('aria-current','step');
        else item.removeAttribute('aria-current');
      });
      const headline = 'Simulation · ' + name + ' · Serving ' + version;
      host.querySelector('h4').textContent = headline;
      host.querySelector('p').textContent = message;
      action.textContent = next;
      log(headline + ' · ' + scenario + ' — ' + message);
    }
    for (const b of buttons) b.addEventListener('click',() => render(initial(b.dataset.fault)),{signal});
    action.addEventListener('click',() => render(advance(state)), {signal});
    render(initial());
    return () => {state = null};
  }
  window.firstPCLab.deploy = {title:'Deployment simulation', mount, initial, advance, describe};
})();
