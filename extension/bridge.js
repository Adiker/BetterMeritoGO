// The page can request a refresh but cannot supply a URL, a Moodle method or credentials.
function connectMoodle(send) {
  'use strict';
  let enabling=false, consent=false;
  try { consent=localStorage.getItem('bettermeritogo.consent.v1')==='yes'; } catch { /* tab only */ }
  window.addEventListener('storage',e=>{
    if (e.key===null || e.key==='bettermeritogo.consent.v1') consent=e.newValue==='yes';
  });
  window.addEventListener('click',event=>{
    if (event.isTrusted && event.target.matches?.('#mg-consent button:first-of-type')) consent=true;
    enabling=event.isTrusted && !!event.target.closest?.('button[data-mg-moodle-enable]');
    if (enabling) setTimeout(()=>{enabling=false;},0);
  },true);
  window.addEventListener('bmg-moodle',async event=>{
    const {op,scope,id}=event.detail||{};
    if (!['enable','disable','wipe','sync'].includes(op) || typeof id!=='string') return;
    if (op==='wipe') consent=false;
    if (!consent && (op==='enable' || op==='sync')) return;
    if (op==='enable' && !enabling) return;
    enabling=false;
    let result;
    try { result=await send({op,scope}); }
    catch { result={state:'error'}; }
    window.dispatchEvent(new CustomEvent('bmg-moodle-result',{detail:{id,...result}}));
  });
}
if (typeof GM_xmlhttpRequest!=='function') {
  connectMoodle(msg=>chrome.runtime.sendMessage(msg));
  chrome.storage.onChanged.addListener((changes,area)=>{
    if (area==='local' && changes.moodlePair)
      window.dispatchEvent(new Event('bmg-moodle-changed'));
  });
}
