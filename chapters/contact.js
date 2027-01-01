// The cable is optional. The four subject links need no script or account.
(() => {
  const desk=document.querySelector('.connection');
  const find=q=>desk.querySelector(q);
  const email=find('.email a'), copy=find('.copy'), note=find('.copy-note');
  let clear;
  copy.hidden=false;
  copy.onclick=async()=>{
    clearTimeout(clear);
    if(copy.getAttribute('aria-busy')==='true')return;
    copy.setAttribute('aria-busy',"true");
    try {
      await navigator.clipboard.writeText(email.textContent);
      note.textContent='Copied email address.';
      clear=setTimeout(()=>note.textContent='',3500);
    } catch {
      try {
        const range=document.createRange();
        range.selectNodeContents(email);
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if(selection.toString()!==email.textContent)throw new Error();
        note.textContent='Selected. Use your device’s Copy command.';
      } catch {
        note.textContent='Select and copy the address manually.';
      }
    } finally { copy.removeAttribute('aria-busy') }
  };

  const cable=find('.cable'), board=find('.switchboard');
  const paths=cable.querySelectorAll('path');
  const compact=matchMedia('(max-width:800px)');
  function route(){
    const bounds=desk.getBoundingClientRect();
    const port=find('.socket').getBoundingClientRect();
    const jack=find('.plug').getBoundingClientRect();
    const px=jack.left+jack.width/2-bounds.left, py=jack.top+jack.height/2-bounds.top;
    const ex=port.left+port.width/2-bounds.left, ey=port.top+port.height/2-bounds.top;
    // The endpoints track the actual type, zoom and key assembly.
    const side=Math.max(ex+16,bounds.width-5);
    const span=Math.max(px-ex,1);
    const d=compact.matches
      ? 'M'+px+' '+py+' C'+px+' '+(py-51)+' '+side+' '+(py-15)+' '+side+' '+(ey+36)+' Q'+side+' '+ey+' '+ex+' '+ey
      : span<146
        ? 'M'+px+' '+py+' C'+(px-span*.84)+' '+py+' '+(px-span*.1)+' '+ey+' '+ex+' '+ey
        : 'M'+px+' '+py+' C'+(px-span*.47)+' '+py+' '+(ex+span*.63)+' '+(ey+78)+' '+(ex+span*.36)+' '+(ey+48)+' S'+(ex+span*.46)+' '+ey+' '+ex+' '+ey;
    paths.forEach(path=>path.setAttribute('d',d));
  }
  const keys=Array.from(board.querySelectorAll('a'));
  const bed=find('.key-bed');
  function illuminate(){
    const key=board.querySelector('a:focus-visible') || board.querySelector('a:hover');
    desk.classList.toggle('live',!!key);
    if(key)bed.style.setProperty('--ray',key.offsetTop+key.offsetHeight*.47+'px');
  }
  board.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const index=keys.indexOf(event.target);
    if(index<0)return;
    const dest={ArrowDown:(index+1)%keys.length,ArrowUp:(index+keys.length-1)%keys.length,Home:0,End:keys.length-1}[event.key];
    if(!Number.isInteger(dest))return;
    event.preventDefault();
    keys[dest].focus();
  });
  for(const event of ['focusin','focusout','pointerover','pointerout']){
    board.addEventListener(event,()=>requestAnimationFrame(illuminate));
  }
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(route);
    [desk,board,find('.email'),email].forEach(el=>observer.observe(el));
  }
  window.addEventListener('resize',route);
  document.fonts.ready.then(route);
  route();
})();
