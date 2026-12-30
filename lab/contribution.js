(() => {
  'use strict';
  const repository = 'https://github.com/HamidKhan1001/campus-expert-tracker/';
  const steps = [
    {
      nav:'Issue #3', title:'Does the guide work on a fresh PC?',
      note:'The maintainer had a green Windows build. They opened issue #3 to find out where someone following the setup guide for the first time might get stuck.',
      tag:'8 Dec 2026 · Maintainer', proof:'Original issue', path:'issues/3',
      prompt:'What should I test first?', options:['The CI badge','A clean setup'],
      answers:['A passing build covers the configured runner. It cannot confirm a new reader can follow the guide.','Exactly. I tried the instructions from the beginning on Windows 11.'], correct:1
    },
    {
      nav:'Windows', title:'The package installed. The command failed.',
      note:'I tested tracker v0.3.0 in PowerShell. The installer completed, but PowerShell could not find the new command. Python had installed it under my user account.',
      tag:'Windows 11 · My reproduction', proof:'My test report', path:'issues/3#issuecomment-7534732177',
      prompt:'Where would you look next?', options:['The PATH variable','The project licence'],
      answers:['That was it. The folder containing the user scripts was missing from PATH.','The licence does not affect command lookup. PowerShell needs to know where to look.'], correct:0
    },
    {
      nav:'The change', title:'Make the next step discoverable.',
      note:'I proposed a PowerShell setup guide and a troubleshooting step. A reader could check the Python scripts folder and make it available in that session.',
      tag:'Documentation · My proposal', proof:'Review the changes', path:'pull/10/files',
      prompt:'Which detail makes the fix portable?', options:['A fixed user path','Discover the folder'],
      answers:['A fixed path can depend on one username or Python version.','Right. Ask Python where it installed the user scripts on this machine.'], correct:1
    },
    {
      nav:'PR #10', title:'The maintainer decides.',
      note:'I submitted the documentation in pull request #10. The public record showed an open proposal at review. The maintainer decides which changes to accept.',
      tag:'Documentation · Under review', proof:'Open pull request', path:'pull/10',
      prompt:'What can I claim here?', options:['Proposed a fix','Merged a fix'],
      answers:['Yes. The test report and proposed guide are public.','A pull request alone does not establish that a change reached the main branch.'], correct:0
    }
  ];
  function mount({host,log,link,signal}) {
    link('community','Community work');
    host.innerHTML = `
      <div class="lab-git">
        <nav aria-label="Trace the contribution">
          ${steps.map(({nav},i)=>'<button type="button"><span>0' + (i+1) + '</span>' + nav + '</button>').join('')}
        </nav>
        <div class="lab-git-body">
          <div role="status" aria-atomic="true">
            <small></small><h4></h4><p></p>
          </div>
          <a target="_blank" rel="noopener"></a>
          <h5 id="lab-choice-title"></h5>
          <div class="lab-choices" role="group" aria-labelledby="lab-choice-title">
            <button type="button"></button><button type="button"></button>
          </div>
          <div class="lab-git-answer">
            <p role="status"></p>
            <button class="lab-go" type="button"></button>
          </div>
        </div>
      </div>`;
    const nav = host.querySelectorAll('nav button');
    const options = host.querySelectorAll('.lab-choices button');
    const next = host.querySelector('.lab-go');
    const feedback = host.querySelector('.lab-git-answer p');
    const proof = host.querySelector('a');
    let index;
    function select(i) {
      index = i;
      const step = steps[i];
      nav.forEach((b,j)=> {
        if (i===j) b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
      });
      host.querySelector('small').textContent = step.tag;
      host.querySelector('h4').textContent = step.title;
      host.querySelector('p').textContent = step.note;
      proof.href = repository + step.path;
      proof.textContent = step.proof + ' ↗';
      host.querySelector('h5').textContent = step.prompt;
      options.forEach((b,j) => {
        b.textContent = step.options[j];
        b.setAttribute('aria-pressed','false');
      });
      feedback.textContent = '';
      next.textContent = i===steps.length-1 ? 'Back to issue' : 'Next step →';
      log(step.nav + ' · ' + step.note);
    }
    nav.forEach((b,i)=>b.addEventListener('click',()=>select(i),{signal}));
    next.addEventListener('click',()=>select((index+1)%steps.length),{signal});
    options.forEach((b,i)=>b.addEventListener('click',()=>{
      const step = steps[index];
      options.forEach((o,j)=>o.setAttribute('aria-pressed',String(i===j)));
      feedback.textContent = (step.correct===i ? '✓ ' : 'Try again. ') + step.answers[i];
      log(step.prompt + ' ' + step.options[i] + '. ' + feedback.textContent);
    }, {signal}));
    select(0);
    return () => {index = null};
  }
  window.firstPCLab.contribution = {title:'Campus expert tracker · First contribution',mount,steps};
})();
