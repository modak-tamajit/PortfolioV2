// Draw-one Klondike. The deck and all undo positions live only in this page.
(() => {
  'use strict';
  const suits = ['clubs','diamonds','spades','hearts'];
  const marks = ['♣','♦','♠','♥'];
  const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const suit = card => Math.floor(card/13);
  const rank = card => card % 13;
  const name = card => ({A:'Ace',J:'Jack',Q:'Queen',K:'King'}[ranks[rank(card)]] || ranks[rank(card)]) + ' of ' + suits[suit(card)];
  const columns = Array.from({length:7}, (_,i) => 't'+i);
  const homes = suits.map((_,i) => 'f'+i);
  const destinations = [...homes,...columns];
  const isColumn = id => columns.includes(id);
  const pileName = id => id === 'w' ? 'waste' : isColumn(id) ? 'column '+(+id[1]+1) : suits[id[1]]+' foundation';
  const progress = game => homes.reduce((n,id) => n + game[id].length,0);

  function deal(random = Math.random) {
    const stock = Array.from({length:52}, (_,i) => i);
    for(let i=51;i>0;i--){
      const j = Math.floor(random() * (i+1));
      [stock[i],stock[j]] = [stock[j],stock[i]];
    }
    const game = {stock,w:[],hidden:{},moves:0};
    for(const id of homes) game[id] = [];
    for(const id of columns) {
      game[id] = [];
      game.hidden[id] = Number(id[1]);
    }
    for(let row=0;row<7;row++) {
      for(const id of columns.slice(row)) game[id].push(stock.pop());
    }
    return game;
  }

  function draw(game) {
    if(!game.stock.length && !game.w.length) return null;
    const next = {...game,moves:game.moves+1};
    if(game.stock.length){
      next.stock = game.stock.slice(0,-1);
      next.w = [...game.w,game.stock.at(-1)];
    } else {
      next.stock = game.w.slice().reverse();
      next.w = [];
    }
    return next;
  }

  function fits(card,below) {
    return rank(card)+1 === rank(below) && suit(card)%2 !== suit(below)%2;
  }
  function legal(game,{from,at},to) {
    if(from===to || !destinations.includes(to) || (from!=='w' && !destinations.includes(from))) return false;
    const source = game[from];
    if(!Number.isInteger(at) || at<0 || at>=source.length) return false;
    if(isColumn(from)) {
      if(at<game.hidden[from]) return false;
      for(let i=at+1;i<source.length;i++) if(!fits(source[i],source[i-1])) return false;
    } else if(at!==source.length-1) return false;
    const card = source[at], target = game[to];
    if(homes.includes(to)) return at===source.length-1 && to==='f'+suit(card) && rank(card)===target.length;
    return target.length ? fits(card,target.at(-1)) : rank(card)===12;
  }

  // Copy only changed piles. No move mutates a snapshot in the undo stack.
  function move(game,source,to) {
    if(!legal(game,source,to)) return null;
    const {from,at} = source;
    const next = {...game,[from]:game[from].slice(0,at),[to]:game[to].concat(game[from].slice(at)),moves:game.moves+1};
    if(at && at===game.hidden[from]) next.hidden = {...game.hidden,[from]:at-1};
    return next;
  }

  function hint(game) {
    let best;
    for(const from of ['w',...columns]) {
      for(let at=game.hidden[from] ?? game[from].length-1;at<game[from].length;at++) {
        for(const to of destinations) {
          const source = {from,at};
          if(!legal(game,source,to)) continue;
          // Do not keep suggesting that an exposed king switch empty columns.
          if(at===0 && isColumn(from) && game[to].length===0 && isColumn(to)) continue;
          const score = (at>0 && at===game.hidden[from] ? 4 : 0) + (homes.includes(to) ? 3 : from==='w' ? 2 : 1);
          if(!best || score>best.score) best = {source,to,score};
        }
      }
    }
    return best;
  }

  if(typeof window==='undefined') {
    module.exports = {deal,draw,legal,move,hint,progress};
    return;
  }

  // Each card face is built from its rank, suit and original court artwork.
  const motifs = [
    'M16 4l6 7 6-3-2 13H6L4 8l6 3zM7 25h18',
    'M5 11l5 3 6-10 6 10 5-3-3 11H8zM8 26h16M16 14v4',
    'M3 6l8 8 5-11 5 11 8-8-4 16H7zM7 26h18M16 14v4'
  ];
  // Keep corner indices unobstructed on the full-size number cards.
  function pips(n,mark) {
    const points = [];
    const center = row => points.push([50,row]);
    if(n<4) {center(0);center(100);}
    else {
      const rows = n<6 ? [0,100] : n<9 ? [0,50,100] : [0,33,67,100];
      for(const row of rows) points.push([5,row],[95,row]);
    }
    if([3,5,9].includes(n)) center(50);
    if(n===7 || n===8) center(25);
    if(n===8) center(75);
    if(n===10) {center(17);center(83);}
    return '<span class="kd-pips">'+points.map(([x,y])=>'<span style="left:'+x+'%;top:'+y+'%;rotate:'+(y>50?180:0)+'deg">'+mark+'</span>').join('')+'</span>';
  }
  function face(card) {
    const mark = marks[suit(card)], n = rank(card);
    const index = '<span class="kd-index">'+ranks[n]+'<span>'+mark+'</span></span>';
    const emblem = n<10 ? mark : '<svg viewBox="0 0 32 30"><path d="'+motifs[n-10]+'"/></svg>';
    return index+'<span class="kd-emblem">'+emblem+'</span>'+(n>0 && n<10 ? pips(n+1,mark) : '')+index;
  }
  function cardHTML(card,from,at) {
    const label = name(card)+', '+pileName(from);
    return '<button type="button" draggable="true" class="kd-card kd-face'+(suit(card)%2?' kd-red':'')+
      '" data-pile="'+from+'" data-at="'+at+'" aria-pressed="false" aria-label="'+label+'">'+face(card)+'</button>';
  }
  function slot(game,id) {
    const top = game[id].length-1;
    if(top>=0) return cardHTML(game[id][top],id,top);
    const icon = id==='w' ? '' : isColumn(id) ? 'K' : marks[id[1]];
    return '<button type="button" class="kd-card kd-slot" data-pile="'+id+'" aria-label="Empty '+pileName(id)+
      '"'+(id==='w'?' disabled':'')+'>'+icon+'</button>';
  }
  function boardHTML(game) {
    const n = game.stock.length;
    const stock = '<button type="button" data-draw class="kd-card '+(n?'kd-back':'kd-slot')+'" '+
      (n?'aria-label="Draw a card, '+n+' left"':game.w.length?'aria-label="Recycle waste pile"':'aria-label="Stock empty" disabled')+'>'+
      (n?'<span class="kd-count">'+n+'</span>':game.w.length?'↻':'')+'</button>';
    return '<div class="kd-row">'+stock+slot(game,'w')+
      '<span class="kd-total" aria-label="'+progress(game)+' cards home">'+progress(game)+'<small>/ 52</small></span>'+
      homes.map(id=>slot(game,id)).join('')+'</div><div class="kd-row kd-layout">'+
      columns.map(id=>'<div class="kd-stack">'+(game[id].length ?
        game[id].map((card,i) => i<game.hidden[id] ? '<span class="kd-card kd-back" aria-hidden="true"></span>' :
          cardHTML(card,id,i)).join('') : slot(game,id))+'</div>').join('')+'</div>';
  }

  let game,history = [];
  window.deskApps ||= {};
  window.deskApps.solitaire = host => {
    game ||= deal();
    const root = document.createElement('div');
    root.className = 'kd-root';
    root.innerHTML = `
      <div class="kd-tools">
        <button type="button" data-do="new">New deal</button>
        <button type="button" data-do="undo" title="Undo (Ctrl+Z)">Undo</button>
        <button type="button" data-do="hint">Hint</button>
        <button type="button" data-do="help" aria-expanded="false">Rules</button>
        <span class="kd-moves"></span>
      </div>
      <div class="kd-ask" hidden>Replace this deal?
        <button type="button" data-do="yes">Deal</button>
        <button type="button" data-do="no">Keep playing</button>
      </div>
      <div class="kd-help" hidden>
        <b>Get all 52 cards home.</b> Build the four suit piles from ace to king.
        In the seven columns, build down in alternating colors. Only a king can fill an empty column.
        Select a face-up card to move it and the cards below it. Choose a highlighted destination or drag with a mouse.
        Double-click a single card to send it home when allowed.
        Draw one at a time from the blue deck. Select the circular arrow to turn the waste back over.
        Tab or use the arrow keys to reach a card. Enter or Space selects it.
      </div>
      <div class="kd-note" role="status"></div>
      <div class="kd-field"><div class="kd-board"></div></div>`;
    host.replaceChildren(root);
    const find = selector => root.querySelector(selector);
    const board = find('.kd-board'), note = find('.kd-note'), ask = find('.kd-ask'), help = find('.kd-help');
    let selected = null, dragging = false;
    const ready = 'Select a card, then a lit spot. Or draw from the deck.';
    const byPile = id => [...board.querySelectorAll('[data-pile="'+id+'"]')];
    const sourceOf = btn => ({from:btn.dataset.pile,at:Number(btn.dataset.at)});
    const highlight = source => {
      selected = source;
      for(const btn of board.querySelectorAll('[data-pile]')) {
        const {from,at} = sourceOf(btn);
        if(btn.hasAttribute('data-at')) btn.setAttribute('aria-pressed',String(source?.from===from && source.at===at));
        const top = Number.isNaN(at) || at===game[from].length-1;
        const allowed = !!source && top && legal(game,source,from);
        btn.classList.toggle('kd-target',allowed);
        const label = btn.getAttribute('aria-label').replace(/, available destination$/,'');
        btn.setAttribute('aria-label',label+(allowed?', available destination':''));
      }
    };
    function render(message,focus) {
      selected = null;
      dragging = false;
      ask.hidden = true;
      const won = progress(game)===52;
      board.innerHTML = boardHTML(game);
      find('.kd-moves').textContent = 'Moves: '+game.moves;
      find('[data-do=undo]').disabled = !history.length;
      find('[data-do=hint]').disabled = won;
      note.classList.toggle('kd-won',won);
      note.textContent = won ? 'All 52 home! You won in '+game.moves+' moves.' : message;
      const target = focus==='draw' ? find('[data-draw]') : focus && byPile(focus).at(-1);
      if(target) (target.disabled ? find('[data-do=new]') : target).focus({preventScroll:true});
    }
    function apply(next,message,focus) {
      if(!next) return;
      history.push(game);
      if(history.length>200) history.shift();
      game = next;
      render(message,focus);
    }
    function undo() {
      if(history.length) {
        game = history.pop();
        render('Move undone.',history.length && !board.contains(document.activeElement) ? null : 'draw');
      }
    }
    function action(key) {
      if(key==='help'){
        help.hidden = !help.hidden;
        find('[data-do=help]').setAttribute('aria-expanded',String(!help.hidden));
      } else if(key==='new' && game.moves && progress(game)!==52) {
        ask.hidden = false;
        find('[data-do=no]').focus();
      } else if(key==='new' || key==='yes'){
        game = deal();
        history = [];
        render(ready,'draw');
      } else if(key==='no'){
        ask.hidden = true;
        find('[data-do=new]').focus();
      } else if(key==='undo') undo();
      else if(key==='hint'){
        const idea = hint(game);
        highlight(idea?.source ?? null);
        if(idea) {
          const {source:{from,at},to} = idea;
          note.textContent = 'Try '+name(game[from][at])+' on '+pileName(to)+'.';
          byPile(to).at(-1).focus();
        } else if(game.stock.length || game.w.length) {
          note.textContent = game.stock.length ? 'Try drawing from the deck.' : 'Recycle the waste to see earlier cards.';
          find('[data-draw]').focus();
        } else note.textContent = 'Try moving a card back from a foundation, or undo.';
      }
    }
    function transfer(to) {
      if(!selected) return false;
      const next = move(game,selected,to);
      if(!next) return false;
      const {from,at} = selected;
      const flipped = at && at===game.hidden[from] ? ' · Revealed '+name(next[from].at(-1)) : '';
      apply(next,name(game[from][at])+' → '+pileName(to)+flipped,to);
      return true;
    }
    function choose(btn,double) {
      const source = sourceOf(btn), {from,at} = source;
      if(transfer(from)) return;
      if(selected?.from===from && selected.at===at){
        if(double && transfer('f'+suit(game[from][at]))) return;
        highlight(null);
        note.textContent = ready;
        return;
      }
      if(Number.isNaN(at)){
        note.textContent = isColumn(from) ? 'Only a king can start an empty column.' : 'Start here with the ace of '+suits[from[1]]+'.';
        return;
      }
      const previous = !!selected;
      highlight(source);
      const card = name(game[from][at]);
      note.textContent = find('.kd-target') ? card+' selected. Choose a lit spot.' :
        (previous?'Try again. ':'')+'No open spot for the '+card+'.';
    }
    root.addEventListener('click',e=>{
      const btn = e.target.closest('button');
      if(!btn) return;
      const key = btn.dataset.do;
      if(!['yes','no'].includes(key)) ask.hidden = true;
      if(key) action(key);
      else if(btn.hasAttribute('data-draw')){
        const next = draw(game);
        if(next) apply(next,next.w.length?'Drew '+name(next.w.at(-1))+'.':'Deck recycled.','draw');
      } else if(btn.dataset.pile) choose(btn,e.detail===2);
    });
    root.addEventListener('keydown',e=>{
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z' && !e.shiftKey){
        e.preventDefault();
        undo();
      } else if(e.key==='Escape' && (!ask.hidden || !help.hidden || selected)) {
        e.preventDefault();
        if(!ask.hidden) action('no');
        else if(!help.hidden) action('help');
        else {highlight(null);note.textContent=ready;}
      } else if(e.key.startsWith('Arrow') && board.contains(e.target)){
        const rows = [
          [...board.querySelectorAll('.kd-row:first-child button:not(:disabled)')],
          ...columns.map(byPile)
        ];
        const i = rows.findIndex(row=>row.includes(e.target));
        if(i<0) return;
        e.preventDefault();
        const j = rows[i].indexOf(e.target);
        const step = e.key==='ArrowRight'||e.key==='ArrowDown' ? 1 : -1;
        const vertical = e.key==='ArrowDown'||e.key==='ArrowUp';
        const upper = Array.from(find('.kd-row').children);
        if(i && vertical && (j+step>=0 && j+step<rows[i].length)) rows[i][j+step].focus();
        else if(!i && !vertical) rows[0].at((j+step)%rows[0].length).focus();
        else if(!i) rows[1+upper.indexOf(e.target)].at(step>0?0:-1).focus();
        else if(vertical) (rows[0].includes(upper[i-1]) ? upper[i-1] : rows[0][0])?.focus();
        else rows[1+(i-1+step+7)%7].at(-1).focus();
      }
    });
    root.addEventListener('dragstart',e=>{
      const btn = e.target.closest('[data-at]');
      if(!btn) return;
      dragging = true;
      highlight(sourceOf(btn));
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain',btn.getAttribute('aria-label'));
    });
    root.addEventListener('dragover',e=>{
      if(dragging && e.target.closest('.kd-target')){
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }
    });
    root.addEventListener('drop',e=>{
      const dest = e.target.closest('.kd-target');
      if(!dragging || !dest) return;
      e.preventDefault();
      transfer(dest.dataset.pile);
    });
    root.addEventListener('dragend',()=>{
      dragging = false;
      highlight(null);
    });
    render(ready);
    return () => root.remove();
  };
})();
