// The page can request a refresh but cannot supply a URL, a Moodle method or credentials.
function connectMoodle(send) {
  'use strict';
  let enabling=false, consent=false, generation=0, lastChange;
  try { consent=localStorage.getItem('bettermeritogo.consent.v1')==='yes'; } catch { /* tab only */ }
  window.addEventListener('storage',e=>{
    if (e.key!==null && e.key!=='bettermeritogo.consent.v1') return;
    consent=e.newValue==='yes';
    if (!consent) {
      enabling=false;
      generation++;
    }
  });
  window.addEventListener('click',event=>{
    if (event.isTrusted && event.target.matches?.('#mg-consent button:first-of-type')) consent=true;
    enabling=event.isTrusted && !!event.target.closest?.('button[data-mg-moodle-enable]');
    if (enabling) setTimeout(()=>{enabling=false;},0);
  },true);
  window.addEventListener('bmg-moodle',async event=>{
    const {op,scope,id}=event.detail||{};
    if (!['enable','disable','wipe','sync'].includes(op) || typeof id!=='string') return;
    if (op!=='wipe' && (typeof scope!=='string' || !/^[a-f0-9]{64}$/.test(scope))) return;
    if (op==='wipe') consent=false;
    const reading=op==='enable' || op==='sync';
    if (reading && !consent) return;
    if (op==='enable' && !enabling) return;
    enabling=false;
    if (op!=='sync') generation++;
    const version=generation, previous=lastChange;
    let result;
    try { result=await send({op,scope}); }
    catch { result={state:'error'}; }
    // The local enable itself can cause a storage notification before its reply.
    const replaced=lastChange!==previous && !(op==='enable' && lastChange.scope===scope);
    if (reading && (!consent || version!==generation || replaced)) result={state:'off'};
    window.dispatchEvent(new CustomEvent('bmg-moodle-result',{detail:{id,...result}}));
  });
  function changed(pair) {
    lastChange={scope:pair?.split('.')[0]};
    window.dispatchEvent(new Event('bmg-moodle-changed'));
  }
  if (typeof GM_xmlhttpRequest!=='function') {
    chrome.storage.onChanged.addListener((changes,area)=>{
      if (area==='local' && changes.moodlePair) changed(changes.moodlePair.newValue);
    });
  } else if (typeof GM_addValueChangeListener==='function') {
    GM_addValueChangeListener('moodlePair',(_key,_previous,current,remote)=>{
      if (remote) changed(current);
    });
  }
}
if (typeof GM_xmlhttpRequest!=='function') connectMoodle(msg=>chrome.runtime.sendMessage(msg));
