const {test}=require('node:test');
const assert=require('node:assert/strict');
const {setImmediate:turn}=require('node:timers/promises');
const {createHash}=require('node:crypto');
const {JSDOM}=require('jsdom');
const {IDBFactory,IDBKeyRange}=require('fake-indexeddb');
const script=require('node:fs').readFileSync(require.resolve('../extension/dashboard.js'),'utf8');
const consent='bettermeritogo.consent.v1', database='meritogo-search-v1';
const scope=id=>createHash('sha256').update(JSON.stringify([id,'student',null,'pl'])).digest('hex');
const slot=(name,id=1)=>'bettermeritogo.'+name+'.'+scope(id);
const legacy=JSON.stringify([{id:'link:old',url:'https://example.org/old',name:'Old bookmark'}]);
const page=data=>({data,meta:{options:{page:1},serverItemsLength:data.length}});
const events=name=>({events:[{id:'one',name,start:new Date(),end:new Date(Date.now()+3600000)}]});
const request=req=>new Promise((resolve,reject)=>{
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
});
async function until(predicate) {
  const end=Date.now()+3000;
  while (!predicate()) {
    if (Date.now()>end) assert.fail('Timed out waiting for '+predicate);
    await turn();
  }
}
// Stop immediately before an async result reaches the dashboard. No clock sleeps.
function gate(t) {
  const release=Promise.withResolvers();
  t.after(release.resolve);
  const hold=async value=>{hold.started=true;await release.promise;return value;};
  hold.resume=release.resolve;
  return hold;
}

function profile(t) {
  const indexedDB=new IDBFactory();
  const storage={[consent]:'yes','portal-theme':'dark'};
  Object.defineProperties(storage,{
    getItem:{value:key=>storage[key]??null},
    setItem:{value:(key,value)=>{storage[key]=String(value);}},
    removeItem:{value:key=>{delete storage[key];}}
  });
  // Independent page globals, one site store. Deliver storage events explicitly
  // so a suspended tab can finish work before it sees the event.
  function tab({userId=1,api={},digest,encrypt,decrypt,wipe,moodle}={}) {
    const {window:w}=new JSDOM('<html lang="pl"><div id="__nuxt"><main><a href="/knowledge-base">KB</a><h1>Pulpit</h1></main></div>',{
      runScripts:'outside-only',pretendToBeVisual:true,url:'https://meritogo.pl/'
    });
    t.after(()=>w.close());
    w.HTMLDialogElement.prototype.showModal ??= function(){this.open=true;};
    w.HTMLDialogElement.prototype.close ??= function(){this.open=false;};
    const get=selector=>w.document.querySelector(selector);
    const user={userId,activeContext:{id:'student',type:'student'}};
    get('#__nuxt').__vue_app__={config:{globalProperties:{$nuxt:{$user:{getUserData:async()=>user},$api:api}}}};
    Object.defineProperty(w,'localStorage',{value:storage});
    Object.assign(w,{indexedDB,IDBKeyRange,TextEncoder,TextDecoder});
    const subtle={};
    for (const method of ['generateKey','digest','encrypt','decrypt']) {
      const intercept={digest,encrypt,decrypt}[method];
      subtle[method]=async (...args)=>{
        const value=await crypto.subtle[method](...args);
        return intercept?intercept(new TextDecoder().decode(args[0].additionalData),value):value;
      };
    }
    Object.defineProperty(w.crypto,'subtle',{value:subtle});
    w.addEventListener('bmg-moodle',async({detail:{op,id}})=>{
      if (op==='wipe' && wipe) await wipe();
      if (op==='sync' && moodle) {
        const result=await moodle();
        w.dispatchEvent(new w.CustomEvent('bmg-moodle-result',{detail:{id,...result}}));
        return;
      }
      w.dispatchEvent(new w.CustomEvent('bmg-moodle-result',{detail:{id,state:'off'}}));
    });
    w.eval(script);
    const settings=()=>{if (!get('#mg-panel').open) get('#mg-preferences').click();};
    return {get,w,user,
      sync:()=>w.document.dispatchEvent(new w.Event('visibilitychange')),
      change:key=>w.dispatchEvent(new w.StorageEvent('storage',{key,newValue:storage.getItem(key)})),
      ready:()=>until(()=>get('#mg-cache')?.textContent.includes('Indeks lokalny')),
      clear:()=>{settings();get('#mg-clear-all').click();get('#mg-clear-all').click();},
      pin:name=>{
        settings();
        get('#mg-panel input[aria-label="Nazwa odnośnika"]').value=name;
        const url=get('#mg-panel input[type=url]');
        url.value='https://example.org/'+name;
        url.nextElementSibling.click();
      }
    };
  }
  return {tab,storage,indexedDB};
}

test('revoke immediately, even before the wipe reply, storage event and permission prompt',async t=>{
  const {tab,storage,indexedDB}=profile(t);
  const wipe=gate(t),permission=gate(t),pin=gate(t);
  const a=tab({wipe}), b=tab({encrypt:(_,value)=>pin(value)});
  await Promise.all([a.ready(),b.ready()]);
  b.pin('LateBookmark');
  await until(()=>pin.started);
  // A permission request can outlive both the dialog and this dashboard.
  b.w.Notification={permission:'default',requestPermission:permission};
  b.get('#mg-panel header button').click();
  b.get('#mg-preferences').click();
  b.get('#mg-desktop').click();
  await until(()=>permission.started);
  a.clear();
  assert(wipe.started);
  assert.equal(storage.getItem(consent),null);
  assert.doesNotMatch(a.w.document.body.textContent,/Usunięto wszystkie lokalne/);
  pin.resume();
  await turn();
  assert.equal(storage.getItem(slot('pins')),null);
  b.change(consent);
  b.w.Notification.permission='granted';
  permission.resume();
  wipe.resume();
  await until(()=>a.get('#mg-consent'));
  assert.match(a.get('#mg-consent').textContent,/Usunięto wszystkie/);
  assert.equal(b.get('#mg-tools'),null);
  assert.deepEqual(Object.keys(storage),['portal-theme']);
  assert.deepEqual(await indexedDB.databases(),[]);
});

test('blocked deletion waits for the real result and releases both dashboard connections',async t=>{
  const {tab,indexedDB,storage}=profile(t);
  const a=tab({api:{contents:{getFaqList:()=>({title:'SyntheticFAQ'})}}}), b=tab({userId:2});
  await Promise.all([a.ready(),b.ready()]);
  a.pin('FirstAccount');
  b.pin('SecondAccount');
  await until(()=>storage[slot('pins')] && storage[slot('pins',2)]);
  const blocker=await request(indexedDB.open(database));
  t.after(()=>blocker.close());
  const key=await request(blocker.transaction('keys').objectStore('keys').get('local'));
  assert.equal(key.extractable,false);
  assert.equal(key.algorithm.name,'AES-GCM');
  assert.equal(key.algorithm.length,256);
  const row=await request(blocker.transaction('sections').objectStore('sections').get([scope(1),'/faq']));
  assert(row.bytes.byteLength>0 && row.iv.length===12);
  assert.doesNotMatch(JSON.stringify(row),/SyntheticFAQ/);
  const remove=indexedDB.deleteDatabase.bind(indexedDB);
  let blocked=false,deleted=false;
  indexedDB.deleteDatabase=name=>{
    const req=remove(name);
    req.addEventListener('blocked',()=>{blocked=true;});
    req.addEventListener('success',()=>{deleted=true;});
    return req;
  };
  a.clear();
  await until(()=>blocked);
  assert.equal(storage.getItem(consent),null);
  assert.match(a.w.document.body.textContent,/Zamknij pozostałe karty/);
  assert.doesNotMatch(a.w.document.body.textContent,/Usunięto wszystkie|Część danych/);
  assert.equal(b.get('#mg-tools'),null);
  blocker.close();
  await until(()=>a.get('#mg-consent')?.textContent.includes('Usunięto wszystkie'));
  assert(deleted);
  assert.deepEqual(Object.keys(storage),['portal-theme']);
  assert.deepEqual(await indexedDB.databases(),[]);
});

test('an actual deletion failure never reports success',async t=>{
  const {tab,indexedDB}=profile(t);
  const a=tab();
  await a.ready();
  indexedDB.deleteDatabase=()=>{const req={};queueMicrotask(()=>req.onerror());return req;};
  a.clear();
  await until(()=>a.get('#mg-consent'));
  assert.match(a.get('#mg-consent').textContent,/Część danych/);
  assert.doesNotMatch(a.get('#mg-consent').textContent,/Usunięto wszystkie/);
});

test('a late migration cannot replace a newer encrypted bookmark from another tab',async t=>{
  const {tab,storage}=profile(t), migration=gate(t);
  storage[slot('pins')]=legacy;
  const a=tab({encrypt:(_,value)=>migration(value)});
  await until(()=>migration.started);
  const b=tab();
  await b.ready();
  const before=storage[slot('pins')];
  b.pin('NewBookmark');
  await until(()=>storage[slot('pins')]!==before);
  const newer=storage[slot('pins')];
  assert(JSON.parse(newer).bytes);
  migration.resume();
  await a.ready();
  assert.equal(storage[slot('pins')],newer);
  assert.match(a.get('[data-card=saved]').textContent,/NewBookmark/);
});

test('a silent identity change while migrating must not publish the old account',async t=>{
  const {tab,storage}=profile(t), migration=gate(t);
  storage[slot('pins')]=legacy;
  const a=tab({encrypt:(_,value)=>migration(value)});
  await until(()=>migration.started);
  a.user.userId=2;
  migration.resume();
  await turn();
  a.sync();
  await a.ready();
  assert.equal(storage[slot('pins')],legacy);
  assert.doesNotMatch(a.get('[data-card=saved]').textContent,/Old bookmark/);
  a.pin('SecondAccount');
  await until(()=>storage[slot('pins',2)]);
  assert.equal(storage[slot('pins')],legacy);
});

test('section, notification and plan encryption cannot commit after an account switch',async t=>{
  const {tab,storage,indexedDB}=profile(t);
  const gates={[slot('notifications')]:gate(t),[slot('plan')]:gate(t),[scope(1)+'/faq']:gate(t)};
  const api={
    contents:{getFaqList:()=>({title:'FirstAccountFAQ'})},
    messages:{getInboxMessages:()=>page([{id:'m1',title:'FirstAccountMail'}]),getInboxArchives:()=>page([])},
    classSchedule:{getStudentEvents:()=>events('FirstAccountPlan')}
  };
  const a=tab({api,encrypt:(key,value)=>gates[key]?.(value)??value});
  await until(()=>Object.values(gates).every(g=>g.started));
  a.user.userId=2;
  Object.values(gates).forEach(g=>g.resume());
  await turn();
  const db=await request(indexedDB.open(database));
  t.after(()=>db.close());
  const rows=await request(db.transaction('sections').objectStore('sections').getAll());
  assert.equal(storage.getItem(slot('notifications')),null);
  assert.equal(storage.getItem(slot('plan')),null);
  assert(!rows.some(row=>row.scope===scope(1)));
});

test('a live section transaction aborts when another tab withdraws consent',async t=>{
  const {tab,indexedDB,storage}=profile(t);
  const open=indexedDB.open.bind(indexedDB);
  let result;
  indexedDB.open=(...args)=>{
    const req=open(...args);
    req.addEventListener('success',()=>{
      const db=req.result,transaction=db.transaction.bind(db);
      db.transaction=(name,mode)=>{
        const tx=transaction(name,mode);
        if (name==='sections' && mode==='readwrite') {
          const store=tx.objectStore(name),put=store.put.bind(store);
          store.put=row=>{
            const write=put(row);
            tx.addEventListener('complete',()=>{result='committed';});
            tx.addEventListener('abort',()=>{result='aborted';});
            queueMicrotask(()=>{storage.removeItem(consent);a.change(consent);});
            return write;
          };
        }
        return tx;
      };
    });
    return req;
  };
  const a=tab({api:{contents:{getFaqList:()=>({title:'DiscardMe'})}}});
  await until(()=>result);
  assert.equal(result,'aborted');
  assert.equal(a.get('#mg-tools'),null);
});

test('withdrawal during a legacy migration prevents a late write or database reopen',async t=>{
  const {tab,storage,indexedDB}=profile(t), migration=gate(t);
  storage[slot('pins')]=legacy;
  const a=tab({encrypt:(_,value)=>migration(value)});
  await until(()=>migration.started);
  a.clear();
  await until(()=>a.get('#mg-consent'));
  migration.resume();
  await turn();
  a.sync();
  assert.deepEqual(Object.keys(storage),['portal-theme']);
  assert.deepEqual(await indexedDB.databases(),[]);
  assert.equal(a.get('#mg-tools'),null);
});

test('switch accounts during cached article decryption without exposing the old pins',async t=>{
  const {tab,storage}=profile(t), decrypt=gate(t);
  const a=tab({api:{contents:{getFaqList:()=>({title:'OldAccountFAQ'})}}});
  await a.ready();
  a.pin('FirstUser');
  await until(()=>storage[slot('pins')]);
  const b=tab({decrypt:(key,value)=>key.endsWith('/faq')?decrypt(value):value});
  await until(()=>decrypt.started);
  assert.doesNotMatch(b.get('#mg-tools').textContent,/FirstUser/);
  b.user.userId=2;
  b.sync();
  await b.ready();
  b.pin('SecondUser');
  await until(()=>storage[slot('pins',2)]);
  decrypt.resume();
  await turn();
  assert.match(b.get('[data-card=saved]').textContent,/SecondUser/);
  assert.doesNotMatch(b.get('#mg-tools').textContent,/FirstUser|OldAccountFAQ/);
  const c=tab({userId:2});
  await c.ready();
  assert.match(c.get('[data-card=saved]').textContent,/SecondUser/);
  assert.doesNotMatch(c.get('[data-card=saved]').textContent,/FirstUser/);
});

test('a late API response after clearing and restarting the index cannot refill it',async t=>{
  const {tab,indexedDB}=profile(t), faq=gate(t);
  const a=tab({api:{contents:{getFaqList:()=>faq({title:'OldFAQ'})}}});
  await until(()=>faq.started);
  a.get('#mg-settings button:nth-of-type(3)').click();
  await until(()=>a.get('#mg-cache').textContent.includes('wyczyszczony'));
  const scan=a.get('#mg-settings button');
  scan.click();
  scan.click();
  faq.resume();
  await until(()=>scan.textContent==='Przeszukaj podstrony');
  const db=await request(indexedDB.open(database));
  t.after(()=>db.close());
  assert.equal(await request(db.transaction('sections').objectStore('sections').count()),0);
});

test('late API responses do not restore plan, notifications or articles after deletion',async t=>{
  const {tab,storage,indexedDB}=profile(t);
  const faq=gate(t),plan=gate(t),archive=gate(t);
  const a=tab({api:{
    contents:{getFaqList:()=>faq({title:'OldFAQ'})},
    classSchedule:{getStudentEvents:()=>plan(events('OldLecture'))},
    messages:{getInboxMessages:()=>page([]),getInboxArchives:()=>archive(page([{id:'delayed',title:'OldMail'}]))}
  }});
  await until(()=>faq.started && plan.started && archive.started);
  const b=tab({userId:2});
  await b.ready();
  b.clear();
  await until(()=>b.get('#mg-consent'));
  for (const g of [faq,plan,archive]) g.resume();
  await turn();
  assert.equal(a.get('#mg-tools'),null);
  assert.deepEqual(Object.keys(storage),['portal-theme']);
  assert.deepEqual(await indexedDB.databases(),[]);
});

test('encryption failure keeps new bookmarks in memory only',async t=>{
  const {tab,storage}=profile(t);
  const a=tab({encrypt:()=>{throw Error('encryption failed');}});
  await a.ready();
  a.pin('PrivateLink');
  await until(()=>a.get('#mg-notice').textContent.includes('zaszyfrowanych'));
  assert.match(a.get('[data-card=saved]').textContent,/PrivateLink/);
  assert.equal(storage.getItem(slot('pins')),null);
});

test('a suspended tab cannot open the database under a later grant, even without a storage event',async t=>{
  const {tab,storage,indexedDB}=profile(t);
  const digest=gate(t);
  const a=tab({digest:(_,value)=>digest(value)}), b=tab({userId:2});
  await until(()=>digest.started);
  await b.ready();
  b.clear();
  await until(()=>b.get('#mg-consent'));
  // Model the next trusted opt-in before the suspended document resumes.
  storage['bettermeritogo.consent.id']='second-grant';
  storage[consent]='yes';
  digest.resume();
  await turn();
  a.w.dispatchEvent(new a.w.Event('pageshow'));
  await turn();
  assert.equal(a.get('#mg-tools'),null);
  assert.deepEqual(await indexedDB.databases(),[]);
  const fresh=tab();
  await fresh.ready();
  assert.match(fresh.get('#mg-favorites').textContent,/0$/);
});

test('a failed localStorage removal reports partial deletion and still clears other slots and IndexedDB',async t=>{
  const {tab,storage,indexedDB}=profile(t);
  const a=tab();
  await a.ready();
  storage[slot('pins',2)]=legacy;
  storage[slot('plan',2)]='{}';
  Object.defineProperty(storage,slot('pins',2),{configurable:false});
  a.clear();
  await until(()=>a.get('#mg-consent'));
  assert.match(a.get('#mg-consent').textContent,/Część danych/);
  assert.equal(storage.getItem(consent),null);
  assert.equal(storage.getItem(slot('plan',2)),null);
  assert.deepEqual(await indexedDB.databases(),[]);
});

test('withdrawal before storage delivery stops a pending mail write',async t=>{
  const {tab,storage}=profile(t);
  const identity=gate(t);
  let writes=0;
  const b=tab({api:{messages:{
    getInboxMessages:()=>page([{id:1,title:'Synthetic',read:false}]),
    getInboxArchives:()=>page([]),
    patchAs:()=>{writes++;}
  }}});
  await b.ready();
  const mark=b.get('#mg-filters .mg-read-all button');
  await until(()=>!mark.disabled);
  b.get('#__nuxt').__vue_app__.config.globalProperties.$nuxt.$user.getUserData=()=>identity(b.user);
  mark.click();
  assert(identity.started);
  storage.removeItem(consent);
  identity.resume();
  await turn();
  assert.equal(writes,0);
});

test('a late Moodle reply cannot publish before the withdrawal event arrives',async t=>{
  const {tab,storage}=profile(t);
  const reply=gate(t);
  const b=tab({moodle:()=>reply({state:'ok',enabled:true,rows:[{kind:'course',id:1,name:'LateCourse'}]})});
  await b.ready();
  await until(()=>reply.started);
  storage.removeItem(consent);
  reply.resume();
  await turn();
  assert.doesNotMatch(b.w.document.body.textContent,/LateCourse|Kursy: 1/);
});

test('failed archive after a switch must not publish the first account inbox',async t=>{
  const {tab}=profile(t);
  const archive=gate(t);
  const b=tab({api:{messages:{
    getInboxMessages:()=>page([{id:1,title:'FirstAccountInbox',read:false}]),
    getInboxArchives:async()=>{await archive();throw Error('offline');}
  }}});
  await until(()=>archive.started);
  b.user.userId=2;
  archive.resume();
  await turn();
  const field=b.get('#mg-tools input');
  field.value='FirstAccountInbox';
  field.dispatchEvent(new b.w.Event('input'));
  assert.doesNotMatch(b.get('#mg-results').textContent,/FirstAccountInbox/);
});
