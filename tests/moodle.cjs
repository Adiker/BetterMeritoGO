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
  if (url===moodle+'/my/') {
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
const worker=()=>vm.runInNewContext(script('moodle'),{chrome,crypto,fetch,AbortController,TextEncoder,setTimeout,clearTimeout});
const sender={id:'test',frameId:0,origin:portal};
const send=(op,scope)=>new Promise(resolve=>listener({op,scope},sender,resolve));
const scope=require('node:crypto').createHash('sha256').update(JSON.stringify([1,5,null,''])).digest('hex');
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
