// Fixed, read-only Moodle transport. Only the extension worker or userscript sandbox runs this code.
(() => {
  'use strict';
  const base='https://moodle2.e-wsb.pl';
  const userscript=typeof GM_xmlhttpRequest==='function';
  const key='moodlePair';
  const getPair=async()=>userscript?GM_getValue(key,''):(await chrome.storage.local.get(key))[key]||'';
  const savePair=async value=>{
    if (userscript) return value?GM_setValue(key,value):GM_deleteValue(key);
    return value?chrome.storage.local.set({[key]:value}):chrome.storage.local.remove(key);
  };
  async function request(path,signal,body) {
    const url=base+path;
    const method=body?'POST':'GET',headers=body?{'Content-Type':'application/json'}:{};
    if (signal.aborted) throw Error();
    if (userscript) return new Promise((resolve,reject)=>{
      const req=GM_xmlhttpRequest({url,method,headers,data:body,redirect:'error',timeout:15000,
        onload:r=>r.status===200 && (!r.finalUrl || r.finalUrl===url)?resolve(r.responseText):reject(Error()),
        onerror:reject,onabort:reject,ontimeout:reject});
      signal.addEventListener('abort',()=>req.abort(),{once:true});
    });
    const res=await fetch(url,{method,headers,body,credentials:'include',redirect:'error',cache:'no-store',signal});
    if (!res.ok) throw Error();
    return res.text();
  }
  async function account(signal) {
    const html=await request('/my/',signal);
    // Read only the JSON configuration. Never execute dashboard HTML or forward it to MeritoGO.
    const raw=html.match(/\bM\.cfg\s*=\s*(\{[^\n]*?\})\s*;/)?.[1];
    const cfg=JSON.parse(raw);
    if (!Number.isSafeInteger(cfg.userId) || cfg.userId<1 || !/^[a-zA-Z0-9]+$/.test(cfg.sesskey||'') ||
        cfg.wwwroot!==base) throw Error();
    return {user:cfg.userId,token:cfg.sesskey};
  }
  async function collect(auth,signal) {
    async function read(methodname,args) {
      const text=await request('/lib/ajax/service.php?sesskey='+encodeURIComponent(auth.token)+'&info='+methodname,
        signal,JSON.stringify([{index:0,methodname,args}]));
      const [answer]=JSON.parse(text);
      if (answer.error || !answer.data) throw Error();
      return answer.data;
    }
    const rows=[];
    let offset=0;
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {courses,nextoffset}=await read('core_course_get_enrolled_courses_by_timeline_classification',
        {classification:'all',limit:100,offset});
      if (!Array.isArray(courses)) throw Error();
      if (!courses.length) break;
      for (const c of courses) rows.push({kind:'course',id:Number(c.id),name:c.fullname});
      if (!Number.isSafeInteger(nextoffset) || nextoffset<=offset) throw Error();
      offset=nextoffset;
    }
    const from=Math.floor(Date.now()/1000), to=from+30*86400;
    let after=0;
    // The university timeline rejects 100. Follow Moodle's default page size.
    const pageSize=20;
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {events}=await read('core_calendar_get_action_events_by_timesort',
        {timesortfrom:from,timesortto:to,aftereventid:after,limitnum:pageSize});
      if (!Array.isArray(events)) throw Error();
      for (const event of events) {
        const {modulename:kind,eventtype:type}=event;
        if (!(kind==='assign' && ['due','extension'].includes(type)) &&
            !(kind==='quiz' && type==='close')) continue;
        rows.push({kind,id:Number(event.instance),name:event.name,
          course:event.course?.fullname||'',time:Number(event.timesort)*1000});
      }
      if (events.length<pageSize) break;
      const last=Number(events.at(-1).id);
      if (!Number.isSafeInteger(last) || last<=0 || last===after) throw Error();
      after=last;
    }
    return rows;
  }
  const pending=new Map();
  let generation=0;
  async function handle({op,scope}) {
    if (op==='wipe') {
      generation++;
      await savePair('');
      return {state:'off'};
    }
    if (!/^[a-f0-9]{64}$/.test(scope)) return {state:'off'};
    const version=generation;
    const pair=await getPair();
    const enabled=pair.startsWith(scope+'.');
    if (op==='disable') {
      generation++;
      if (enabled) await savePair('');
      return {state:'off'};
    }
    if (op!=='enable' && (!enabled || op!=='sync')) return {state:'off'};
    const id=version+op+scope;
    if (pending.has(id)) return pending.get(id);
    async function run() {
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),25000);
      let state='login';
      try {
        const auth=await account(controller.signal);
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(scope+':'+auth.user));
        const binding=scope+'.'+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
        if (enabled && pair!==binding) return {state:'changed',enabled};
        state='error';
        const rows=await collect(auth,controller.signal);
        const current=await account(controller.signal);
        if (current.user!==auth.user || current.token!==auth.token) return {state:'changed',enabled};
        if (await getPair()!==pair || generation!==version) return {state:'off'};
        if (!enabled) await savePair(binding);
        return {state:'ok',enabled:true,rows};
      } catch { return {state,enabled}; }
      finally { clearTimeout(timer);pending.delete(id); }
    }
    pending.set(id,run());
    return pending.get(id);
  }
  if (userscript) {
    connectMoodle(handle);
  } else {
    chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
      if (sender.id!==chrome.runtime.id || sender.frameId!==0 || sender.origin!=='https://meritogo.pl') return;
      handle(msg).then(reply,()=>reply({state:'error'}));
      return true;
    });
  }
})();
