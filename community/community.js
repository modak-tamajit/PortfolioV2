(() => {
  'use strict';
  const section = document.querySelector('#community');
  if (!section) return;
  const get = selector => section.querySelector(selector);
  const all = selector => Array.from(section.querySelectorAll(selector));

  // A workshop only advances through explicit input. There is no network or Git process.
  const steps = [
    {
      prompt: 'I save the file. Can you see “Hello!” on GitHub?',
      hint: 'I’m editing README.md on my laptop. You’re refreshing the shared branch in your browser.',
      type: 'Edit file',
      command: 'README.md  + Hello!',
      local: 'Saved locally',
      result: 'The edit is local.',
      detail: 'Saving changes the file on the laptop. GitHub still has the original version.'
    },
    {
      prompt: 'I commit the edit. Is it visible on GitHub now?',
      hint: 'The file is saved. I’ll stage it and make a commit. Predict what the shared branch will show.',
      type: 'Commit locally',
      command: 'git add README.md && git commit -m "Hello"',
      local: 'Committed locally',
      result: 'The commit is local, too.',
      detail: 'Git now has a snapshot of the edit on the laptop. The shared branch hasn’t moved.'
    },
    {
      prompt: 'I push to the shared branch. Can you see it now?',
      hint: 'Assume the push succeeds and you refresh the same branch on GitHub.',
      type: 'Push to GitHub',
      command: 'git push origin main',
      local: 'Pushed to main',
      result: '“Hello!” is on GitHub.',
      detail: 'Anyone with access can now see the commit on the shared branch. Other laptops still need to fetch the change.'
    }
  ];
  const workshop = get('.dr-workshop');
  const votes = all('[data-vote]');
  const next = get('#proceed');
  const reset = get('.reset-git');
  let typing = false;
  let completed = 0;
  let prediction = null;

  function render(moveFocus = false) {
    const finished = completed === steps.length;
    const predicting = !typing && prediction === null;
    const action = steps[completed];
    const last = steps[completed - 1];
    const shown = predicting || !completed ? completed + 1 : completed;
    workshop.dataset.step = String(completed);
    get('#dr-driver').textContent = typing ? 'Your laptop' : 'My laptop';
    get('#dr-reader').textContent = typing ? 'My browser' : 'Your browser';
    get('#dr-step').textContent = (typing ? 'Type' : 'Predict') + ' 0' + shown + ' / 03';
    get('#dr-left-state').textContent = last ? last.local : 'Working copy';
    get('#dr-right-state').textContent = finished ? 'Updated file' : 'Original file';
    get('#dr-command').textContent = '';
    if (predicting) {
      get('#dr-question').textContent = action.prompt;
      get('#dr-explain').textContent = action.hint;
    } else if (!completed) {
      get('#dr-question').textContent = 'Your turn to type.';
      get('#dr-explain').textContent = 'I’ll watch the shared branch in my browser. Add “Hello!” to the file on your laptop.';
    } else {
      const response = typing ? '' : prediction === finished ? 'You called it. ' : 'Here’s why. ';
      get('#dr-question').textContent = last.result;
      get('#dr-explain').textContent = response + last.detail;
      get('#dr-command').textContent = last.command;
    }
    for (const vote of votes) vote.hidden = !predicting;
    next.hidden = predicting;
    get('#proceed span').textContent = finished ? 'Swap roles'
      : typing ? action.type : completed === 1 ? 'Predict commit' : 'Predict push';
    reset.disabled = !typing && !completed;
    if (moveFocus) (predicting ? votes[0] : next).focus({ preventScroll: true });
  }
  for (const vote of votes) {
    vote.addEventListener('click', () => {
      if (typing || prediction !== null) return;
      prediction = vote.dataset.vote === 'yes';
      completed++;
      render(true);
    });
  }
  next.addEventListener('click', () => {
    if (completed === steps.length) {
      typing = !typing;
      completed = 0;
    } else if (typing) {
      completed++;
    }
    prediction = null;
    render(true);
  });
  reset.addEventListener('click', () => {
    completed = 0;
    typing = false;
    prediction = null;
    render(true);
  });
  render();
  get('.dr-static').hidden = true;
  get('.dr-prompt').hidden = false;

  // Keep the visible guide and its offline text download identical.
  const download = get('.dr-guide button');
  download.addEventListener('click', () => {
    const lines = all('.dr-guide li').map((item, i) => (i + 1) + '. ' + item.textContent.trim());
    const guide = ['First push · A paired Git exercise', 'Tamajit Modak', ...lines].join('\r\n\r\n');
    const link = document.createElement('a');
    link.download = 'First-push-workshop.txt';
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(guide);
    link.click();
  });
  download.hidden = false;

  // Native disclosure elements keep all five references usable without scripting.
  const notes = all('.dr-list details');
  const points = all('.dr-map button');
  const paths = all('.dr-branches > g:first-child path');
  function markSelection() {
    points.forEach((button, index) => {
      const selected = notes[index].open;
      button.setAttribute('aria-pressed', String(selected));
      paths[index].classList.toggle('dr-marked', selected);
    });
  }
  function selectNote(selected) {
    for (const note of notes) note.open = note === selected;
    markSelection();
  }
  notes.forEach((note, index) => {
    note.addEventListener('toggle', () => {
      if (note.open) selectNote(note);
      else markSelection();
    });
    points[index].addEventListener('click', () => {
      selectNote(note);
      const summary = note.querySelector('summary');
      summary.focus({ preventScroll: true });
      note.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  });
  markSelection();
  get('.dr-map').hidden = false;
})();
