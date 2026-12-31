const assert=require('node:assert/strict');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');
const {indexedDB,IDBKeyRange}=require('fake-indexeddb');
const script=name=>require('node:fs').readFileSync(require.resolve('../extension/'+name+'.js'),'utf8');
const portal='https://meritogo.pl', moodle='https://moodle2.e-wsb.pl';
const delay=()=>new Promise(resolve=>setTimeout(resolve,10));
async function until(test) {
  for (let i=0;i<200;i++) {
    if (test()) return;
    await delay();
  }
  assert.fail('Timed out waiting for fixture');
}
const storage={};
let listener, user=42, expired=false, switchDuringRead=false, calls=0, events=0;
const chrome={runtime:{id:'test',onMessage:{addListener:fn=>listener=fn}},
  storage:{local:{get:async()=>storage,set:async obj=>Object.assign(storage,obj),remove:async k=>delete storage[k]}}};
async function fetch(url,opts) {
  calls++;
  assert.equal(new URL(url).origin,moodle);
  assert.equal(opts.redirect,'error');
  assert.equal(opts.credentials,'include');
  const response=text=>({ok:true,text:async()=>text});
  if (url===moodle+'/my/courses.php') {
    if (expired) return response('<form>Sign in</form>');
    return response('M.cfg = '+JSON.stringify({userId:user,sesskey:'testKey',wwwroot:moodle})+';');
  }
  assert.equal(new URL(url).pathname,'/lib/ajax/service.php');
  const [{methodname,args}]=JSON.parse(opts.body);
  const result=data=>response(JSON.stringify([{error:false,data}]));
  if (methodname==='core_course_get_enrolled_courses_by_timeline_classification')
    return result({courses:args.offset?[]:[{id:7,fullname:'<b>Żółw</b> &amp; JS',summary:'private'}],nextoffset:1});
  assert.equal(methodname,'core_calendar_get_action_events_by_timesort');
  events++;
  assert.equal(args.limitnum,20);
  assert.equal(args.timesortto-args.timesortfrom,30*86400);
  const event={course:{fullname:'Żółw'},modulename:'quiz',eventtype:'close',instance:8,
    timesort:args.timesortfrom+3000,name:'Quiz',url:'https://example.org/',description:'private'};
  if (!args.aftereventid) return result({events:Array.from({length:20},(_,i)=>({...event,id:i+1}))});
  assert.equal(args.aftereventid,20);
  if (switchDuringRead) user++;
  return result({events:[{...event,instance:9,eventtype:'open',name:'Otwarcie'},
    {...event,instance:10,modulename:'assign',eventtype:'due',name:'Esej',timesort:args.timesortfrom+500}]});
}
const worker=()=>vm.runInNewContext(script('moodle-worker'),{chrome,crypto,fetch,AbortController,TextEncoder,setTimeout,clearTimeout});
const sender={id:'test',frameId:0,origin:portal};
const send=(op,scope)=>new Promise(resolve=>listener({op,scope},sender,resolve));
const scope=require('node:crypto').createHash('sha256').update(JSON.stringify([1,5,null,''])).digest('hex');

// Pause a real asynchronous boundary, including the instant before storage is updated.
function barrier() {
  const started=Promise.withResolvers(), resume=Promise.withResolvers();
  return {started:started.promise,release:resume.resolve,wait(){started.resolve();return resume.promise;}};
}
const other='b'.repeat(64);
const courseMethod='core_course_get_enrolled_courses_by_timeline_classification';
const eventMethod='core_calendar_get_action_events_by_timesort';
const course={id:7,fullname:'Sample course'};
const quiz={id:1,modulename:'quiz',eventtype:'close',instance:8,name:'Sample quiz',course:{fullname:'Sample course'}};
function fixture(gm,browser=navigator) {
  const values={}, requests=[], gates=new Map();
  const options={user:42,token:'testKey',
    courses:args=>({courses:args.offset?[]:[course],nextoffset:1}),
    events:args=>({events:[{...quiz,timesort:args.timesortfrom+10}]})};
  function pause(at) {
    const gate=barrier();
    gates.set(at,gate);
    return gate;
  }
  async function wait(at) {
    const gate=gates.get(at);
    if (gate) {
      gates.delete(at);
      await gate.wait();
    }
  }
  const local={
    async get(key) {
      const snapshot={[key]:values[key]};
      await wait('get:'+key);
      return snapshot;
    },
    async set(obj) {
      await wait('set:'+Object.keys(obj)[0]);
      Object.assign(values,obj);
    },
    async remove(key) {
      await wait('remove:'+key);
      delete values[key];
    }
  };
  async function respond(url,body) {
    if (url===moodle+'/my/') throw Error('302 to /my/courses.php');
    if (url===moodle+'/my/courses.php') {
      requests.push('account');
      await wait('account');
      if (options.sso) throw Error('302 to https://sso.invalid/private');
      if (options.html) return options.html;
      if (options.offline) throw Error('offline');
      return 'M.cfg = '+JSON.stringify({userId:options.user,sesskey:options.token,wwwroot:moodle})+';';
    }
    const [{methodname,args}]=JSON.parse(body);
    requests.push(methodname);
    assert.equal(url,moodle+'/lib/ajax/service.php?sesskey='+options.token+'&info='+methodname);
    assert([courseMethod,eventMethod].includes(methodname));
    await wait(methodname);
    const data=methodname===courseMethod?options.courses(args):options.events(args);
    return JSON.stringify([{error:false,data}]);
  }
  const gmApi={
    GM_getValue:async(key,def)=>(await local.get(key))[key]??def,
    GM_setValue:(key,value)=>local.set({[key]:value}),
    GM_deleteValue:key=>local.remove(key),
    GM_xmlhttpRequest(req) {
      assert.equal(req.redirect,'error');
      respond(req.url,req.data).then(responseText=>req.onload({
        status:200,responseText,finalUrl:options.finalUrl||req.url
      }),req.onerror);
      return {abort:req.onabort};
    }
  };
  function client() {
    let handler;
    const context={crypto,TextEncoder,AbortController,setTimeout,clearTimeout,navigator:browser};
    if (gm) {
      Object.assign(context,gmApi,{connectMoodle:fn=>handler=fn});
      vm.runInNewContext(script('moodle-worker'),context);
      return (op,scope)=>handler({op,scope});
    }
    context.chrome={runtime:{id:sender.id,onMessage:{addListener:fn=>handler=fn}},storage:{local}};
    context.fetch=async(url,{body})=>({ok:true,text:()=>respond(url,body)});
    vm.runInNewContext(script('moodle-worker'),context);
    return (op,scope)=>new Promise(resolve=>handler({op,scope},sender,resolve));
  }
  // MV3 tabs use the same service worker, GM tabs have separate script globals.
  const first=client(), second=gm?client():first;
  return {first,second,values,requests,pause,options};
}
function off(result) {
  assert.equal(result.state,'off');
  assert.equal(result.rows,undefined);
  assert(!result.enabled);
}
async function accountPage(gm) {
  const {options,first,requests,values}=fixture(gm);
  options.html='<script>M.cfg = '+JSON.stringify({wwwroot:moodle,sesskey:'testKey',userId:42,
    theme:'boost',courseId:1})+';</script>';
  assert.equal((await first('enable',scope)).state,'ok');
  assert.deepEqual(requests,['account',courseMethod,courseMethod,eventMethod,'account']);
  const pair=values.moodlePair;
  for (const change of [{sso:true},{sso:false,html:'<form>Login</form>'},
    {html:options.html.replace(moodle,'https://other.invalid')},
    ...(gm?[{html:null,finalUrl:moodle+'/my/'},{finalUrl:'https://sso.invalid/private'}]:[])]) {
    Object.assign(options,change);
    requests.length=0;
    const result=await first('sync',scope);
    assert.equal(result.state,options.sso||options.finalUrl?'error':'login');
    assert.deepEqual(requests,['account']);
    assert.equal(values.moodlePair,pair);
    assert.doesNotMatch(JSON.stringify(result),/rows|testKey|private|invalid/);
  }
}
async function races(gm) {
  for (const op of ['disable','wipe','enable']) {
    const {first,second,values,pause}=fixture(gm);
    const read=pause(eventMethod);
    const old=first('enable',scope);
    await read.started;
    const result=await second(op,op==='enable'?other:scope);
    assert.equal(result.state,op==='enable'?'ok':'off');
    read.release();
    off(await old);
    if (op==='enable') assert(values.moodlePair.startsWith(other+'.'));
    else assert.deepEqual(values,{});
  }
  for (const op of ['disable','wipe','enable']) {
    const {first,second,values,pause}=fixture(gm);
    const write=pause('set:moodlePair');
    const old=first('enable',scope);
    await write.started;
    const next=second(op,op==='enable'?other:scope);
    await new Promise(resolve=>setImmediate(resolve));
    write.release();
    const [a,b]=await Promise.all([old,next]);
    if (op==='enable') assert(values.moodlePair.startsWith(other+'.'));
    else assert.deepEqual(values,{});
    off(a);
    assert.equal(b.state,op==='enable'?'ok':'off');
  }
  {
    const {first,second,pause,values}=fixture(gm);
    await first('enable',scope);
    const read=pause(eventMethod);
    const old=first('sync',scope);
    await read.started;
    await second('disable',scope);
    await second('enable',scope);
    read.release();
    off(await old); // Even though the binding is now byte-for-byte identical.
    assert(values.moodlePair.startsWith(scope+'.'));
    const remove=pause('remove:moodlePair');
    const disabled=first('disable',scope);
    await remove.started;
    const replacement=second('enable',other);
    await new Promise(resolve=>setImmediate(resolve));
    remove.release();
    off(await disabled);
    assert.equal((await replacement).state,'ok');
    off(await first('disable',scope));
    assert(values.moodlePair.startsWith(other+'.'));
  }
  {
    const {first,pause,values}=fixture(gm);
    const read=pause(eventMethod);
    const old=first('enable',scope);
    await read.started;
    const check=pause('get:moodlePair');
    read.release();
    await check.started;
    const wipe=first('wipe');
    check.release();
    off(await old);
    off(await wipe);
    assert.deepEqual(values,{});
  }
}

async function failures(gm) {
  const {first,options,values,pause,requests}=fixture(gm);
  const event=pause(eventMethod);
  const start=first('enable',scope);
  await event.started;
  options.token='anotherKey';
  event.release();
  assert.equal((await start).state,'changed');
  assert.deepEqual(values,{});
  assert.equal((await first('enable',scope)).state,'ok');
  const pair=values.moodlePair;
  options.offline=true;
  const failed=await first('sync',scope);
  assert.equal(failed.state,'error');
  assert.equal(failed.enabled,true);
  assert.equal((await first('enable',other)).state,'error');
  assert.equal(values.moodlePair,pair);
  options.offline=false;
  options.user++;
  const before=requests.length;
  assert.equal((await first('enable',scope)).state,'changed');
  assert.equal(requests.length,before+1);
  assert.equal(values.moodlePair,pair);
  options.user--;
  assert.equal((await first('sync',scope)).state,'ok');
}

async function invalidPages(gm) {
  async function invalid(method,reply,expected=1) {
    const {first,options,values,requests}=fixture(gm);
    options[method===courseMethod?'courses':'events']=reply;
    const result=await first('enable',scope);
    assert.equal(result.state,'error');
    assert.equal(result.rows,undefined);
    assert.deepEqual(values,{});
    assert.equal(requests.filter(name=>name===method).length,expected);
  }
  for (const bad of [{id:0},{id:true},{id:1.5},{fullname:' '},{fullname:{}},{fullname:'x'.repeat(501)}])
    await invalid(courseMethod,()=>({courses:[{...course,...bad}],nextoffset:1}));
  await invalid(courseMethod,()=>({courses:Array(101).fill(course),nextoffset:101}));
  await invalid(courseMethod,()=>({courses:[course],nextoffset:0}));
  await invalid(courseMethod,({offset})=>({courses:[course],nextoffset:offset+1}),50);
  for (const bad of [{instance:'1e2'},{instance:-1},{name:' '},{course:{fullname:{}}},
                     {timesort:0},{timesort:1},{timesort:Number.MAX_SAFE_INTEGER}])
    await invalid(eventMethod,args=>({events:[{...quiz,timesort:args.timesortfrom,...bad}]}));
  const page=(args,id,size=20)=>({events:Array(size).fill({...quiz,timesort:args.timesortfrom,id})});
  await invalid(eventMethod,args=>page(args,1,21));
  await invalid(eventMethod,args=>page(args,0));
  await invalid(eventMethod,args=>page(args,args.aftereventid===1?2:1),3);
  await invalid(eventMethod,args=>page(args,args.aftereventid+1),50);
}

async function bridge(gm) {
  const {window:w}=new JSDOM('<button data-mg-moodle-enable></button>',{runScripts:'outside-only',url:portal});
  const sent=[], results=[];
  let changed, notices=0;
  const request=msg=>{
    const gate=Promise.withResolvers();
    sent.push({msg,gate});
    return gate.promise;
  };
  if (gm) {
    w.GM_xmlhttpRequest=()=>assert.fail();
    w.GM_addValueChangeListener=(key,fn)=>{assert.equal(key,'moodlePair');changed=fn;};
  } else w.chrome={runtime:{sendMessage:request},storage:{onChanged:{addListener:fn=>changed=fn}}};
  w.eval(script('bridge'));
  if (gm) w.connectMoodle(request);
  w.addEventListener('bmg-moodle-result',e=>results.push(e.detail));
  w.addEventListener('bmg-moodle-changed',()=>notices++);
  const dispatch=(op,id=op)=>w.dispatchEvent(new w.CustomEvent('bmg-moodle',{detail:{op,id,scope}}));
  const consent=value=>w.dispatchEvent(new w.StorageEvent('storage',{key:'bettermeritogo.consent.v1',newValue:value}));
  dispatch('sync');
  consent('yes');
  w.document.querySelector('button').onclick=()=>dispatch('enable');
  w.document.querySelector('button').click();
  assert.equal(sent.length,0,'no consent or synthetic click must not start a read');
  for (const op of ['disable','wipe','revoke','remote']) {
    consent('yes');
    dispatch('sync',op+'-old');
    const old=sent.at(-1);
    assert.equal(old.msg.op,'sync');
    if (op==='revoke') consent(null);
    else if (op==='remote') {
      if (gm) changed('moodlePair','old',undefined,true);
      else changed({moodlePair:{oldValue:'old'}},'local');
    } else {
      dispatch(op);
      sent.at(-1).gate.resolve({state:'off'});
    }
    old.gate.resolve({state:'ok',enabled:true,rows:[course]});
    await until(()=>results.some(r=>r.id===op+'-old'));
    off(results.find(r=>r.id===op+'-old'));
  }
  assert.equal(notices,1);
  w.close();
}

async function page() {
  const {window:w}=new JSDOM('<div id="__nuxt"><main><h1>Pulpit</h1><a href="/knowledge-base">Baza</a></main></div>',
    {runScripts:'outside-only',pretendToBeVisual:true,url:portal});
  Object.assign(w,{indexedDB,IDBKeyRange,TextEncoder,TextDecoder});
  Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
  const find=s=>w.document.querySelector(s);
  const $user={getUserData:async()=>({userId:1,activeContext:{id:5}})};
  find('#__nuxt').__vue_app__={config:{globalProperties:{$user}}};
  w.chrome={runtime:{sendMessage:msg=>send(msg.op,msg.scope)},storage:{onChanged:{addListener(){}}}};
  w.localStorage.setItem('bettermeritogo.consent.v1','yes');
  w.eval(script('bridge'));
  w.eval(script('dashboard'));
  const status=()=>find('#mg-moodle-status')?.textContent;
  await until(()=>status()?.includes('Kursy: 1'));
  assert.match(status(),/Terminy: 2/);
  const card='[data-card=moodle]';
  assert.equal(find(card+' a').href,moodle+'/mod/assign/view.php?id=10');
  find(card+' .mg-moodle-actions button').click();
  assert.equal(w.document.querySelectorAll('#mg-results a').length,3);
  assert(!find('#mg-results .mg-star'));
  assert.match(find('#mg-results').textContent,/Żółw & JS/);
  const field=find('#mg-query input');
  field.value='zolw quiz';
  field.dispatchEvent(new w.Event('input'));
  assert.equal(find('#mg-results a').href,moodle+'/mod/quiz/view.php?id=8');
  assert.doesNotMatch(JSON.stringify(w.localStorage),/Żółw|Esej|Quiz/);
  return {w,find,status};
}
(async()=>{
  const watchdog=setTimeout(()=>assert.fail('Timed out waiting for a Moodle operation'),15000);
  for (const gm of [false,true]) {
    await accountPage(gm);
    await races(gm);
    await failures(gm);
    await invalidPages(gm);
    await bridge(gm);
    console.log('OK: '+(gm?'GM':'MV3')+' ordering, cancellation, pairing, bounded pages, consent and stale replies');
  }
  const legacy=fixture(true,{});
  assert.equal((await legacy.first('enable',scope)).state,'error');
  assert.deepEqual(legacy.requests,[]);
  legacy.values.moodlePair=scope+'.'+other;
  off(await legacy.first('disable',scope));
  assert.deepEqual(legacy.values,{});
  clearTimeout(watchdog);
  worker();
  assert.equal(listener({op:'enable',scope},{...sender,origin:'https://example.org'},assert.fail),undefined);
  assert.equal((await send('sync',scope)).state,'off');
  assert.equal(calls,0);
  const data=await send('enable',scope);
  assert.equal(data.state,'ok');
  assert.doesNotMatch(JSON.stringify(data),/private|example.org|userId|Otwarcie|testKey/);
  assert.match(storage.moodlePair,/^[a-f0-9]{64}\.[a-f0-9]{64}$/);
  assert.equal(events,2);
  assert.equal((await send('sync','a'.repeat(64))).state,'off');
  const first=await page();
  first.w.close();
  worker();
  const {w,find,status}=await page();
  assert.equal(events,6);
  const now=w.Date.now();
  w.Date.now=()=>now+31*60000;
  w.document.dispatchEvent(new w.Event('visibilitychange'));
  await until(()=>events===8 && status().includes('Kursy: 1'));
  expired=true;
  find('[data-card=moodle] button').click();
  await until(()=>status().includes('logowanie'));
  assert(!find('#mg-results a'));
  expired=false;
  switchDuringRead=true;
  assert.equal((await send('sync',scope)).state,'changed');
  assert.equal((await send('sync',scope)).state,'changed');
  assert.equal(events,10);
  find('[data-card=moodle] > button:last-child').click();
  await until(()=>status().includes('wyłączona'));
  assert.equal(storage.moodlePair,undefined);
  assert.equal((await send('sync',scope)).state,'off');
  w.close();
  switchDuringRead=false;
  assert.equal((await send('enable',scope)).state,'ok');
  const before=calls;
  const [a,b]=await Promise.all([send('sync',scope),send('sync',scope)]);
  assert.equal(a.state,'ok');
  assert.equal(b.state,'ok');
  assert.equal(calls-before,6,'overlapping requests should share one read');
  const outstanding=send('sync',scope);
  await send('wipe');
  assert.equal((await outstanding).state,'off');
  assert.equal(storage.moodlePair,undefined);
  assert.equal((await send('sync',scope)).state,'off');
  console.log('OK: Moodle worker, reload, automatic refresh, session loss, account isolation, paging, search and opt-out');
})().catch(error=>{console.error(error);process.exit(1);});
