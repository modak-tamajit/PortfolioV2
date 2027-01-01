import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('desktop.js',import.meta.url),'utf8');

// Exercise the event handlers with separate small and enlarged control sets.
function setup(programs){
  let focus,notify;
  const fields=new Map();
  const get=name=>{
    if(!fields.has(name))fields.set(name,make());
    return fields.get(name);
  };
  function make(){
    return {
      dataset:{},attributes:{},events:{},firstElementChild:{cloneNode:make},
      focus(){focus=this},
      addEventListener(type,fn){this.events[type]=fn},
      setAttribute(name,value){this.attributes[name]=value},
      removeAttribute(name){delete this.attributes[name]},
      querySelector:get,querySelectorAll:()=>[],cloneNode:make,
      showModal(){this.open=true},close(){this.open=false;this.events.close()},
      getContext:()=>({drawImage(){}}),remove(){},prepend(){},replaceChildren(){}
    };
  }
  const dialog=get('#xp'),mini=get('.display'),controls=make();
  const launcher=get('.inspect [data-xp="desktop"]');
  const miniButtons=[make(),make()],groups=[make(),make()],icons=[make(),make()];
  dialog.id='xp';
  mini.querySelectorAll=()=>miniButtons;
  mini.querySelector=s=>get('mini '+s);
  get('mini .xp-ui').cloneNode=()=>controls;
  controls.querySelectorAll=s=>s==='nav'?groups:s==='nav .xp-icon'?icons:[];
  const window={desktopPrograms:()=>programs,openMusicFolder(){this.openedMusic=true}},state={wallpaper:'xp',power:'on'};
  const document={querySelector:get,createElement:make,documentElement:{dataset:state}};
  class MutationObserver {constructor(fn){notify=fn}observe(){}}
  runInNewContext(source,{window,document,MutationObserver});
  window.setupDesktop({request(){},power(){state.power=state.power==='on'?'off':'on';notify()}});
  function click(xp,inside=dialog,task){
    const button={dataset:{xp,task},closest:s=>s==='[data-xp]'?button:null};
    inside.events.click({target:button});
  }
  const escape=()=>dialog.events.cancel({preventDefault(){}});
  return {get,launcher,dialog,mini,miniButtons,groups,icons,click,escape,state,window,focus:()=>focus};
}

test('the desktop launcher replaces miniature Tab stops and Escape restores focus in layers',()=>{
  const {get,launcher,dialog,miniButtons,groups,click,escape,focus}=setup();
  assert.ok(miniButtons.every(b=>b.tabIndex===-1));
  assert.equal(launcher.attributes['aria-controls'],'xp');
  launcher.events.click();
  assert.equal(focus(),get('.xp-close'));
  assert.equal(get('.xp-show').disabled,true);
  click('start');
  assert.equal(focus(),get('.xp-pins button'));
  assert.equal(get('.xp-start').attributes['aria-expanded'],'true');
  assert.ok(groups.every(n=>n.inert));
  click('luxor');
  assert.equal(get('.xp-menu').hidden,true);
  assert.equal(get('.xp-window').hidden,false);
  assert.equal(get('.xp-content h3').textContent,'Luxor');
  assert.equal(focus(),get('.xp-return'));
  escape();
  assert.equal(dialog.open,true);
  assert.ok(groups.every(n=>!n.inert));
  assert.equal(focus(),get('[data-xp="luxor"]'));
  escape();
  assert.equal(dialog.open,false);
  assert.equal(focus(),launcher);
});

test('miniature Start, wallpaper switching and the full-size wake action stay in sync',()=>{
  const {get,mini,dialog,launcher,state,click,escape,focus}=setup();
  click('start',mini);
  assert.equal(dialog.open,true);
  assert.equal(get('.xp-menu').hidden,false);
  escape();
  assert.equal(focus(),get('.xp-start'));
  click('start');
  click('wallpaper');
  assert.equal(state.wallpaper,'lake');
  assert.equal(get('[data-xp="wallpaper"]').textContent,'Use XP wallpaper');
  click('start');
  click('power');
  assert.equal(dialog.open,false);
  assert.equal(focus(),launcher);
  assert.equal(get('span').textContent,'Wake computer');
  assert.equal(launcher.attributes['aria-haspopup'],undefined);
  assert.equal(launcher.attributes['aria-label'],'Wake computer');
  launcher.events.click();
  assert.equal(state.power,'on');
  assert.equal(launcher.attributes['aria-haspopup'],'dialog');
  assert.equal(get('span').textContent,'Open desktop');
  assert.equal(dialog.open,false);
});

test('desktop apps switch, minimize, restore, and stop when their window or desktop closes',()=>{
  const changes=[];
  const manager={
    supported:key=>['mines','paint','resume','solitaire'].includes(key),
    open(key){if(this.visible && this.selected===key)return;this.hide();changes.push(key);this.selected=key;this.visible=true},
    hide(){if(this.visible)changes.push('hide');this.visible=false},
    close(){this.hide();this.selected='';changes.push('close')},
    closeAll(){this.close()}
  };
  const {get,dialog,mini,groups,icons,click,escape,focus}=setup(manager);
  click('paint',mini);
  assert.equal(dialog.open,true);
  assert.ok(icons.every(n=>n.tabIndex===-1));
  assert.ok(groups.every(n=>!n.inert));
  assert.equal(get('.xp-show').disabled,false);
  click('minimize');
  assert.ok(icons.every(n=>n.tabIndex===0));
  assert.equal(focus(),get('[data-xp="paint"]'));
  click('restore');
  click('start');
  assert.ok(groups.every(n=>n.inert));
  assert.equal(manager.visible,true);
  click('mines');
  escape();
  assert.equal(dialog.open,true);
  click('restore');
  click('quit');
  assert.equal(manager.selected,'');
  click('solitaire');
  escape();
  escape();
  assert.equal(dialog.open,false);
  assert.deepEqual(changes,['paint','hide','paint','hide','mines','hide','mines','hide','close','solitaire','hide','close']);
});

test('restore buttons target the right session and Music can open over Explorer',()=>{
  const sessions=new Set();
  const manager={
    supported:key=>['paint','documents'].includes(key),
    open(key){sessions.add(key);this.selected=key;this.visible=true},
    hide(){this.visible=false},
    closeAll(){sessions.clear()}
  };
  const {dialog,click,escape,window,get}=setup(manager);
  click('documents');
  click('music');
  assert.ok(window.openedMusic && dialog.open);
  assert.equal(manager.selected,'documents');
  click('paint');
  click('restore',dialog,'documents');
  assert.equal(manager.selected,'documents');
  assert.equal(sessions.size,2);
  click('start');
  escape();
  assert.equal(get('.xp-menu').hidden,true);
  assert.equal(manager.visible,true);
  click('restore',dialog,'documents');
  assert.equal(manager.visible,false);
  escape();
  assert.equal(sessions.size,0);
});

test('hardware specs belong to System Properties and are hidden for game shortcuts',()=>{
  const {get,click}=setup();
  click('computer');
  assert.equal(get('.xp-specs').hidden,false);
  assert.equal(get('.xp-actions a').hidden,true);
  click('igi');
  assert.equal(get('.xp-specs').hidden,true);
  assert.equal(get('.xp-actions a').hidden,false);
});
