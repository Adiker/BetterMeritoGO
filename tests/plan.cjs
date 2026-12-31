const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const script=require('fs').readFileSync(require.resolve('../extension/dashboard.js'),'utf8');
const {window:w}=new JSDOM('<main><h1>Test</h1></main>',{runScripts:'outside-only'});
w.TextEncoder=TextEncoder;
w.Date.now=()=>+new Date(2026,11,14,9);
// Expose pure helpers only in the test realm.
w.eval(script.replace('  applyPrefs();\n})();','  document.body.append(bar);window.testPlan={diffPlan,normalizeLesson,calendarFile,monday,shift,weekly,renderPlan,commitPlan,show(data){currentPlan=data;week=data.from;renderPlan();}};\n})();'));
const {diffPlan,normalizeLesson,calendarFile,monday,shift,show}=w.testPlan;
const from=monday(w.Date.now()), until=shift(from,35);
const start=shift(from,6)+3600000*22;
const first=normalizeLesson({id:'1',start,end:start+1800000,name:'Język, polski; część 1',rooms:['A'],lecturer:[{fullName:'Adam'}]});
const current=items=>({from,until,items,updated:Date.now()});
const initial=current([first]);
assert.equal(diffPlan(initial,initial).changes.length,0);
// BM-01: simultaneous classes can arrive in a different order.
const parallel={...first,id:'2',room:'B'};
const both=current([first,parallel]);
assert.equal(diffPlan(both,current([parallel,first])).changes.length,0);
const reordered=diffPlan(both,current([{...parallel,room:'C'},first]));
assert.equal(reordered.changes.length,1);
assert.equal(reordered.changes[0].text,'Sala B → C');
const replacement={...first,id:'3'};
assert.equal(diffPlan(both,current([replacement,first])).changes[0].text,'Sala B → A');
assert.equal(diffPlan(initial,current([replacement])).changes.length,0);
const changed={...first,start:start+3600000,end:start+5400000,teacher:'Anna',room:'B',online:true};
const diff=diffPlan(initial,current([changed]));
assert.equal(diff.changes.length,1);
for (const part of ['A → B','Adam → Anna','online','22:00','23:00']) assert(diff.changes[0].text.includes(part));
assert.equal(diffPlan(initial,current([{...first,teacher:''}])).changes.length,0);
assert.equal(diffPlan(initial,current([{...first,status:'cancelled'}])).changes[0].text,'Odwołano');
assert.equal(diffPlan(initial,current([first, {...changed,id:'2'}])).changes.length,1);
const empty=current([]);
const miss=diffPlan(initial,empty);
assert.equal(miss.changes.length,0);
assert.equal(miss.missing.length,1);
assert.equal(diffPlan({...empty,missing:miss.missing},empty).changes.length,1);
assert.equal(diffPlan({...empty,missing:miss.missing},initial).changes.length,0);
const edge={from:shift(from,7),until:shift(until,7),items:[{...first,id:'2',start:shift(start,35)}]};
assert.equal(diffPlan(initial,edge).changes.length,0);
assert.equal(diffPlan(initial,edge).missing.length,0);
assert.throws(()=>normalizeLesson({start:'invalid',name:'Test'}));
const resilient=normalizeLesson({id:'res',start,end:start+1800000,name:'Odporny',rooms:null,lecturer:[null,{fullName:'Dr Test'}]});
assert.equal(resilient.room,'');
assert.equal(resilient.teacher,'Dr Test');
const ics=calendarFile([first,{...changed,id:'2',status:'moveTo'},{...first,id:'3',name:'Ł'.repeat(100)}]);
assert.equal(ics.match(/BEGIN:VEVENT/g).length,2);
assert(ics.includes('Język\\, polski\\; część 1'));
assert(ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
assert(ics.includes('DTSTART:'+new Date(start).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'));
show(current([first,{...first,id:'2'},changed]));
const text=w.document.querySelector('#mg-agenda').textContent;
assert(text.includes('Przerwa · 30 min'));
assert(text.includes('Kolizja zajęć'));
assert(text.includes('Online'));
console.log('OK: changes, cancellations, rolling range, missing events, collisions, breaks, ICS');
w.close();

// Exercise the actual participant API boundary, persistence and history UI.
const {indexedDB,IDBKeyRange}=require('fake-indexeddb');
const {setTimeout:delay}=require('node:timers/promises');
async function integration() {
  let room='A101',offline=false;
  async function load(saved={},userId='student') {
    const {window:v}=new JSDOM('<div id="__nuxt"><main><a href="/knowledge-base">KB</a><h1>Pulpit</h1></main></div>',{
      runScripts:'outside-only',pretendToBeVisual:true,url:'https://meritogo.pl/'
    });
    Object.assign(v,{indexedDB,IDBKeyRange,TextEncoder,TextDecoder});
    Object.defineProperty(v.crypto,'subtle',{value:crypto.subtle});
    v.HTMLDialogElement.prototype.showModal ??= function(){this.open=true;};
    v.HTMLDialogElement.prototype.close ??= function(){this.open=false;};
    v.Date.now=()=>+new Date(2026,11,14,9);
    for(const [key,value] of Object.entries(saved)) v.localStorage.setItem(key,value);
    const get=selector=>v.document.querySelector(selector);
    get('#__nuxt').__vue_app__={config:{globalProperties:{$nuxt:{
      $user:{getUserData:async()=>({userId,activeContext:{id:'s',type:'student'}})},
      $api:{classSchedule:{
        getStudentEvents:async()=>{
          if(offline) throw Error('offline');
          return {events:[{id:'one',start:new Date(start),end:new Date(start+1800000),name:'Test',rooms:[room],
            description:'DO_NOT_STORE',hasPermissionToGetDetails:()=>true}]};
        },
        getEventDetails:async()=>({lecturer:[{fullName:'Prof. Test'}]})
      }}
    }}}};
    v.localStorage.setItem('bettermeritogo.consent.v1','yes');
    v.eval(script);
    for(let i=0;i<100 && !get('#mg-plan > small')?.textContent.startsWith('Odczyt');i++)await delay(10);
    assert.match(get('#mg-plan > small').textContent,/Odczyt/);
    get('#mg-plan-button').click();
    const save=()=>JSON.parse(JSON.stringify(v.localStorage));
    // Rendering the schedule precedes encryption and the ownership check.
    async function savedPlan(before) {
      const changed=()=>Object.keys(v.localStorage).find(k=>k.startsWith('bettermeritogo.plan.') && v.localStorage[k]!==before[k]);
      for(let i=0;i<100 && !changed();i++) await delay(10);
      const key=changed();
      assert(key && JSON.parse(v.localStorage[key]).bytes,'expected an encrypted schedule commit');
      return save();
    }
    await savedPlan(saved);
    return {get,v,save,savedPlan};
  }
  let t=await load();
  const baseline=t.save();
  assert.doesNotMatch(JSON.stringify(baseline),/DO_NOT_STORE|A101|Prof\. Test/);
  assert.match(t.get('#mg-agenda').textContent,/Prof. Test/);
  t.v.close();
  room='B202';
  t=await load(baseline);
  assert.match(t.get('#mg-bell').textContent,/1/);
  assert.match(t.get('#mg-plan-button').textContent,/1/);
  const beforeSeen=t.save();
  t.get('#mg-plan header button').click();
  assert.match(t.get('#mg-agenda').textContent,/A101 → B202/);
  assert.equal(t.get('#mg-plan-button').textContent,'Plan zajęć');
  assert.equal(t.get('#mg-bell').textContent,'Powiadomienia');
  const stored=await t.savedPlan(beforeSeen);
  offline=true;
  t.get('#mg-plan header button:nth-of-type(2)').click();
  await delay(20);
  assert.match(t.get('#mg-plan > small').textContent,/Zachowano/);
  assert.deepEqual(t.save(),stored);
  t.v.close();
  offline=false;
  t=await load(stored,'other');
  t.get('#mg-plan header button').click();
  assert.doesNotMatch(t.get('#mg-agenda').textContent,/A101/);
  t.get('#mg-pref-tracking').click();
  assert.equal(Object.keys(t.save()).filter(k=>k.startsWith('bettermeritogo.plan.')).length,1);
  t.v.close();
  console.log('OK: persisted schedule, changed room, mark seen, API failure, isolation, opt-out');
}
integration().catch(e=>{console.error(e);process.exit(1);});
