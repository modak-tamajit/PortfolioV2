(() => {
  'use strict';
  // Dot-matrix symbols mirror the current command. Every stroke stays inside the 16 × 12 grid.
  const glyphs = {
    help: 'M2 2l4 4-4 4 M8 10h6',
    about: 'M6 1h4v4H6z M3 10V8l3-1h4l3 1v2',
    projects: 'M1 3h5l2 2h7v6H1z M1 3V1h5l2 2h6',
    skills: 'M5 2 1 6l4 4 M11 2l4 4-4 4 M7 11 9 1',
    communities: 'M4 1v9M12 1v3Q12 7 4 7 M3 1h2v2H3zM3 9h2v2H3zM11 1h2v2h-2z',
    infrastructure: 'M2 1h12v4H2z M2 7h12v4H2z M4 3h1 M4 9h1',
    contact: 'M1 2h14v8H1z M1 2l7 5 7-5'
  };
  function commands(studies, bio, address) {
    return {
      help: ['Choose a command.', 'Type a name below or select one of the seven commands. Try projects to open a case study.', 'forgeos', 'Explore the ForgeOS shell'],
      about: ['Tamajit Modak', bio, 'about', 'Read my story'],
      projects: ['Selected work', 'Choose a project to open its technical walkthrough.', 'work', 'All projects', studies.map(s => [s.id, s.title])],
      skills: ['My toolkit', studies.map(s => s.stack.split(' / ').slice(0,2).join(' · ')).join('  /  '), 'echonav', 'Inside EchoNav'],
      communities: ['Pass the keyboard', 'I teach Git by asking students to predict when a teammate can see their work.', 'community', 'Try the workshop'],
      infrastructure: ['After deployment', 'I’m learning how to test recovery. What happens if the server starts a round but the reply disappears?', 'nexux', 'Trace the lost reply'],
      contact: ['Write to me', address, 'contact', 'All contact options']
    };
  }
  function lookup(records, text) {
    const key = text.trim().toLowerCase();
    return Object.hasOwn(records, key) ? key : 'help';
  }
  function mount({host, log, link, signal}) {
    const records = commands(studies, document.querySelector('.bio .lede').textContent, document.querySelector('.email a').textContent);
    host.innerHTML = `
      <div class="lab-console">
        <div class="lab-reply" role="status" aria-atomic="true">
          <h4></h4><p></p><div class="lab-reply-links"></div>
        </div>
        <form class="lab-prompt">
          <label for="lab-input">tm <span>~</span> $</label>
          <input type="text" id="lab-input" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="42" aria-label="Portfolio command" placeholder="projects" enterkeyhint="go">
          <button type="submit" aria-label="Run command">Run ↵</button>
        </form>
        <div class="lab-choices" role="group" aria-label="Portfolio commands"></div>
      </div>
      <svg class="lab-matrix" viewBox="0 0 224 164" aria-hidden="true">
        <defs><pattern id="lab-dots" width="8" height="8" x="4" y="6" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.6" fill="white" stroke="none"/>
        </pattern><mask id="lab-screen"><rect width="224" height="164" fill="url(#lab-dots)" stroke="none"/></mask></defs>
        <g mask="url(#lab-screen)">
          <rect width="224" height="164" stroke="none" fill="#28605c" opacity=".65"/>
          <path transform="translate(48,34) scale(8)" stroke="currentColor" stroke-width="1.62"/>
        </g>
      </svg>`;
    const input = host.querySelector('input');
    const choices = host.querySelector('.lab-choices');
    const caseLinks = host.querySelector('.lab-reply-links');
    function run(text) {
      const key = lookup(records,text);
      const [title,copy,id,label,projects] = records[key];
      const heading = key !== text.trim().toLowerCase() ? 'Unknown command. Try one below.' : title;
      host.querySelector('h4').textContent = heading;
      host.querySelector('p').textContent = copy;
      host.querySelector('path').setAttribute('d', glyphs[key]);
      caseLinks.replaceChildren();
      for (const [slug,name] of projects || []) {
        const anchor = document.createElement('a');
        anchor.href = '#' + slug;
        anchor.textContent = name;
        caseLinks.append(anchor);
      }
      link(id,label);
      for (const b of choices.children) b.setAttribute('aria-pressed', String(b.textContent === key));
      log('$ ' + key + ' → ' + heading + ' ' + copy + ' ' + (projects || []).map(s => s[1]).join(', '));
      input.value = '';
    }
    for (const key of Object.keys(records)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = key;
      choices.append(button);
      button.addEventListener('click', () => run(key), {signal});
    }
    host.querySelector('form').addEventListener('submit', e => {e.preventDefault(); run(input.value || 'projects')}, {signal});
    run('help');
    return () => {input.value = ''};
  }
  window.firstPCLab.terminal = {title:'Portfolio terminal', commands, lookup, mount};
})();
