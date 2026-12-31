// Fixed, read-only Moodle transport. Only the extension worker or userscript sandbox runs this code.
(() => {
  'use strict';
  const base='https://moodle2.e-wsb.pl';
  const userscript=typeof GM_xmlhttpRequest==='function';
  const key='moodlePair', revisionKey='moodleRevision';
  const revision=()=>GM_getValue(revisionKey,'');
  const getPair=async()=>userscript?GM_getValue(key,''):(await chrome.storage.local.get(key))[key]||'';
  const savePair=async value=>{
    if (userscript) return value?GM_setValue(key,value):GM_deleteValue(key);
    return value?chrome.storage.local.set({[key]:value}):chrome.storage.local.remove(key);
  };
  async function request(path,{signal,stamp},body) {
    const url=base+path;
    const method=body?'POST':'GET',headers=body?{'Content-Type':'application/json'}:{};
    if ((userscript && await revision()!==stamp) || signal.aborted) throw Error();
    if (userscript) return new Promise((resolve,reject)=>{
      const req=GM_xmlhttpRequest({url,method,headers,data:body,redirect:'error',timeout:15000,
        onload:r=>r.status===200 && (!r.finalUrl || r.finalUrl===url)?resolve(r.responseText):reject(Error()),
        onerror:reject,onabort:reject,ontimeout:reject});
      signal.addEventListener('abort',()=>{reject(Error());req?.abort?.();},{once:true});
    });
    const res=await fetch(url,{method,headers,body,credentials:'include',redirect:'error',cache:'no-store',signal});
    if (!res.ok) throw Error();
    return res.text();
  }
  const login=Symbol();
  async function account(job) {
    // The signed-in /my/ route redirects. Keep redirects disabled, including SSO.
    const html=await request('/my/courses.php',job);
    // Read only the JSON configuration. Never execute dashboard HTML or forward it to MeritoGO.
    const raw=html.match(/\bM\.cfg\s*=\s*(\{[^\n]*?\})\s*;/)?.[1];
    if (!raw) throw login;
    const cfg=JSON.parse(raw);
    if (!Number.isSafeInteger(cfg.userId) || cfg.userId<1 || typeof cfg.sesskey!=='string' ||
        !/^[a-zA-Z0-9]+$/.test(cfg.sesskey) || cfg.wwwroot!==base) throw login;
    return {user:cfg.userId,token:cfg.sesskey};
  }
  function positive(value) {
    if (typeof value==='string' && /^[1-9]\d*$/.test(value)) value=Number(value);
    if (!Number.isSafeInteger(value) || value<=0) throw Error();
    return value;
  }
  function label(value) {
    if (typeof value!=='string' || !value.trim() || value.length>500) throw Error();
    return value;
  }
  async function collect(auth,job) {
    async function read(methodname,args) {
      const text=await request('/lib/ajax/service.php?sesskey='+encodeURIComponent(auth.token)+'&info='+methodname,
        job,JSON.stringify([{index:0,methodname,args}]));
      const answers=JSON.parse(text);
      if (!Array.isArray(answers) || answers.length!==1 || answers[0]?.error!==false || !answers[0].data) throw Error();
      return answers[0].data;
    }
    const rows=[], courseLimit=100;
    let offset=0;
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {courses,nextoffset}=await read('core_course_get_enrolled_courses_by_timeline_classification',
        {classification:'all',limit:courseLimit,offset});
      if (!Array.isArray(courses) || courses.length>courseLimit) throw Error();
      if (!courses.length) break;
      for (const c of courses) rows.push({kind:'course',id:positive(c.id),name:label(c.fullname)});
      if (!Number.isSafeInteger(nextoffset) || nextoffset<=offset) throw Error();
      offset=nextoffset;
    }
    const from=Math.floor(Date.now()/1000), to=from+30*86400;
    let after=0;
    // The university timeline rejects 100. Follow Moodle's default page size.
    const pageSize=20, cursors=new Set();
    for (let page=0; ; page++) {
      if (page>=50) throw Error();
      const {events}=await read('core_calendar_get_action_events_by_timesort',
        {timesortfrom:from,timesortto:to,aftereventid:after,limitnum:pageSize});
      if (!Array.isArray(events) || events.length>pageSize) throw Error();
      for (const event of events) {
        if (!event || typeof event!=='object' || Array.isArray(event)) throw Error();
        const {modulename:kind,eventtype:type}=event;
        if (!(kind==='assign' && ['due','extension'].includes(type)) &&
            !(kind==='quiz' && type==='close')) continue;
        const time=positive(event.timesort);
        if (time<from || time>to) throw Error();
        rows.push({kind,id:positive(event.instance),name:label(event.name),
          course:event.course==null?'':label(event.course.fullname),time:time*1000});
      }
      if (events.length<pageSize) break;
      after=positive(events.at(-1).id);
      if (cursors.has(after)) throw Error();
      cursors.add(after);
    }
    return rows;
  }
  // Only snapshots and commits hold the lock. A slow Moodle response must never
  // block an opt-out. MV3 has one worker, GM has one sandbox per portal tab.
  const locks=userscript && globalThis.navigator?.locks;
  let tail=Promise.resolve();
  function locked(work) {
    if (locks) return locks.request('bettermeritogo.moodle',work);
    const result=tail.then(work);
    tail=result.catch(()=>{});
    return result;
  }
  async function snapshot(op,scope) {
    const pair=await getPair();
    let stamp;
    if (userscript) {
      // A different tab can cancel a pending first enable or re-enable
      // exactly the same pair. The pair alone cannot detect either case.
      stamp=await revision();
      if (op==='enable' || (locks && !stamp && pair.startsWith(scope+'.'))) {
        stamp=crypto.randomUUID();
        await GM_setValue(revisionKey,stamp);
      }
    }
    return {pair,stamp};
  }
  const pending=new Map();
  let generation=0;
  const off={state:'off'};
  async function handle({op,scope}) {
    if (op!=='wipe' && (typeof scope!=='string' || !/^[a-f0-9]{64}$/.test(scope) ||
        !['enable','disable','sync'].includes(op))) return off;
    // A tab-local queue cannot safely commit a new GM pairing across tabs.
    // Keep withdrawal available even if the browser lacks Web Locks.
    if (userscript && !locks && op==='enable') return {state:'error'};
    if (op!=='sync') {
      generation++;
      for (const job of pending.values()) job.controller.abort();
      pending.clear();
    }
    if (op==='wipe' || op==='disable') return locked(async()=>{
      if (op==='wipe' || (await getPair()).startsWith(scope+'.')) await savePair('');
      if (userscript) await GM_deleteValue(revisionKey);
      return off;
    });
    const id=op+scope;
    if (pending.has(id)) return pending.get(id).promise;
    const version=generation;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),25000);
    async function run() {
      const {pair,stamp}=await locked(()=>snapshot(op,scope));
      const job={signal:controller.signal,stamp};
      const enabled=pair.startsWith(scope+'.');
      if (version!==generation || (!enabled && op!=='enable')) return off;
      let binding,result;
      try {
        const auth=await account(job);
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(scope+':'+auth.user));
        binding=scope+'.'+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
        if (enabled && pair!==binding) result={state:'changed',enabled};
        else {
          const rows=await collect(auth,job);
          const current=await account(job);
          result=current.user===auth.user && current.token===auth.token
            ?{state:'ok',enabled:true,rows}:{state:'changed',enabled};
        }
      } catch (error) { result={state:error===login?'login':'error',enabled}; }
      if (version!==generation) return off;
      const currentPair=async expected=>await getPair()===expected &&
        (!userscript || await revision()===stamp);
      const saved=await locked(async()=>{
        if (!await currentPair(pair) || version!==generation) return off;
        if (controller.signal.aborted) result={state:'error',enabled};
        if (result.state==='ok' && !enabled) await savePair(binding);
        else if (userscript && !pair && op==='enable') await GM_deleteValue(revisionKey);
        return result;
      });
      // A withdrawal may already be queued behind a slow storage write.
      if (userscript && saved.state==='ok' && !await locked(()=>currentPair(binding))) return off;
      return version===generation?saved:off;
    }
    const promise=run().finally(()=>{
      clearTimeout(timer);
      if (generation===version) pending.delete(id);
    });
    pending.set(id,{controller,promise});
    return promise;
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
