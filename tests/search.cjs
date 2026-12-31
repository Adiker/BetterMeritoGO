const {JSDOM} = require('jsdom');
const {indexedDB,IDBKeyRange} = require('fake-indexeddb');
const assert = require('node:assert/strict');
const script = require('fs').readFileSync(require.resolve('../extension/dashboard.js'),'utf8');
let now = Date.now(), calls = 0, broken = false;
function tab(userId,extra={},storage={}) {
  const {window:w} = new JSDOM('<div id="__nuxt"><main><a href="/knowledge-base">Baza</a><h1>Pulpit</h1></main></div>',{
    url:'https://meritogo.pl/',runScripts:'outside-only',pretendToBeVisual:true
  });
  const doc = w.document;
  w.HTMLDialogElement.prototype.showModal ??= function(){this.open=true;};
  w.HTMLDialogElement.prototype.close ??= function(){this.open=false;};
  w.Date.now = () => now;
  Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
  Object.assign(w,{indexedDB,IDBKeyRange,TextEncoder,TextDecoder});
  function data(value) {
    calls++;
    if (broken) throw Error('offline');
    return value;
  }
  const $user = { getUserData:async()=>({userId,activeContext:{id:'student',type:'student',didactic:{id:'test'}}}) };
  const contents = {
    getKnowledgeBaseList:()=>data([{title:'Biblioteka',url:'/knowledge-base?category=library'}]),
    getKnowledgeBaseItemCategories:()=>data([{title:'Katalog',url:'/page/katalog'}]),
    getFaqList:()=>data([{question:'Pytanie',answer:'Odpowiedź'}]),
    getContent:slug=>data({title:slug,content:[{name:'UiContentsText',props:{text:'<b>Wypożyczalnia'+userId+'</b>'}}]})
  };
  doc.querySelector('#__nuxt').__vue_app__ = {config:{globalProperties:{$nuxt:{$user,$api:{contents,...extra}}}}};
  for(const [k,v] of Object.entries(storage)) w.localStorage.setItem(k,v);
  w.addEventListener('bmg-moodle',({detail:{id}})=>{
    w.dispatchEvent(new w.CustomEvent('bmg-moodle-result',{detail:{id,state:'off'}}));
  });
  w.localStorage.setItem('bettermeritogo.consent.v1','yes');
  w.eval(script);
  return {
    w,doc,
    async waitFor(value) {
      for(let i=0;i<200;i++){
        if(doc.querySelector('#mg-cache')?.textContent.includes(value))return;
        await new Promise(resolve=>setTimeout(resolve,10));
      }
      throw Error(doc.querySelector('#mg-cache')?.textContent);
    },
    search(value) {
      const field=doc.querySelector('#mg-tools input');
      field.value=value;
      field.dispatchEvent(new w.Event('input'));
      return doc.querySelector('#mg-results').textContent;
    }
  };
}
(async()=>{
  const first=new JSDOM('<main><h1>Pulpit</h1></main>',{url:'https://meritogo.pl/',runScripts:'outside-only'}).window;
  first.eval(script);
  first.document.querySelector('#mg-consent button').click();
  assert(!first.document.querySelector('#mg-tools'));
  first.document.querySelector('#mg-consent button:last-child').click();
  assert(!first.document.querySelector('#mg-consent'));
  assert.equal(first.localStorage.length,0);
  first.close();
  let t=tab(1);
  await t.waitFor('Indeks lokalny');
  assert.match(t.search('wypozyczalnia1'),/Katalog/);
  assert.equal(t.search('UiContentsText'),'');
  const initial=calls;
  t.w.close();
  t=tab(1);
  await t.waitFor('Indeks lokalny');
  assert.equal(calls,initial);
  assert.match(t.search('wypozyczalnia1'),/Katalog/);
  now+=31*60_000;
  broken=true;
  t.doc.dispatchEvent(new t.w.Event('visibilitychange'));
  await t.waitFor('nie udało');
  assert.match(t.search('wypozyczalnia1'),/Katalog/);
  t.w.close();
  broken=false;
  t=tab(2);
  await t.waitFor('Indeks lokalny');
  assert.equal(t.search('wypozyczalnia1'),'');
  assert.match(t.search('wypozyczalnia2'),/Katalog/);
  t.doc.querySelectorAll('#mg-settings button')[2].click();
  await t.waitFor('wyczyszczony');
  assert.equal(t.search('wypozyczalnia2'),'');
  t.w.close();
  const pages = [];
  let incomplete = false;
  function folder(name,total) {
    return async (filters,{page,itemsPerPage})=>{
      pages.push([name,page]);
      assert.equal(itemsPerPage,50);
      assert.equal(Object.keys(filters).length,0);
      const data = Array.from({length:Math.min(50,total-50*(page-1))},(_,i)=>{
        const id = (page-1)*50+i+1;
        return {id:name+id,sender:id===112?'Adam':'Łukasz',title:'Temat '+id,sentAt:id===113?'2026-04-04':'2026-03-03',read:id!==113,urgent:id===113,content:'<p>Zażółć '+name+id+'</p><script>hiddenData</script>'};
      });
      if(incomplete && page===2) data.length=0;
      return {data,meta:{options:{page},serverItemsLength:total}};
    };
  }
  t=tab(3,{messages:{getInboxMessages:folder('in',92),getInboxArchives:folder('arch',113)},
    classSchedule:{getStudentEvents:()=>({events:[{start:new Date(),end:new Date(Date.now()+3600000),name:'Techniki programowania',rooms:['A102']}]})},
    grades:{getGrades:id=>{
      assert.equal(id,'test');
      return [{semester:1,subjects:[{name:{name:'Bazy danych'},forms:[{grades:[{gradeValue:{name:'Dobry'}}]}]}]}];
    }},
    contact:{getContacts:()=>[{title:'Sekretariat'}]},
    officeHours:{getLecturersList:()=>({data:[{fullName:'Jan Testowy',surname:'Testowy',teachingTeamName:'Zespół Z',userId:'profile-1',lecturerId:'calendar-1'}, {fullName:'Jan Testowy',surname:'Testowy',teachingTeamName:'Zespół A',userId:'profile-2',lecturerId:'calendar-2'}, {fullName:'Bez profilu'}, {fullName:'dr Jan Żuraw',surname:'Żuraw',userId:'z',lecturerId:'a/b'}]})}});
  await t.waitFor('Indeks lokalny');
  const filter = t.doc.querySelector('#mg-scope');
  function select(kind) {
    filter.value=kind;
    filter.dispatchEvent(new t.w.Event('change'));
  }
  const msg=t.doc.querySelector('#mg-mail');
  assert.match(msg.textContent,/Odebrane: 92 · Archiwum: 113/);
  assert.deepEqual(pages,[['in',1],['in',2],['arch',1],['arch',2],['arch',3]]);
  select('archive');
  assert.match(t.search('lukasz zazolc arch113'),/Temat 113/);
  const find = sel=>t.doc.querySelector(sel);
  const event = (node,key,code,options={})=>node.dispatchEvent(new t.w.KeyboardEvent('keydown',{key,code,bubbles:true,cancelable:true,...options}));
  const change = (node,value)=>{node.value=value; node.dispatchEvent(new t.w.Event('change'));};
  const dialog=find('#mg-preview');
  assert.equal(find('#mg-results a'),null);
  const before=pages.length;
  const beforeCalls=calls;
  let external=0;
  t.w.fetch=()=>external++;
  t.w.XMLHttpRequest.prototype.open=()=>external++;
  const original=t.w.location.href;
  event(find('#mg-tools input'),'Enter','Enter');
  assert(dialog.open);
  assert.equal(find('#mg-preview article mark').textContent,'Zażółć');
  assert.equal(find('#mg-preview p mark').textContent,'Łukasz');
  assert.equal(find('#mg-preview a').getAttribute('href'),'https://meritogo.pl/messages/inbox/archive?message-id=arch113');
  assert(!find('#mg-preview script'));
  assert.equal(pages.length,before);
  assert.equal(calls,beforeCalls);
  assert.equal(external,0);
  assert.equal(t.w.location.href,original);
  assert.match(find('#mg-preview p').textContent,/Nieprzeczytana/);
  find('#mg-preview button').click();
  assert(!dialog.open);
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  t.search('temat 113');
  assert.equal(find('.mg-message mark').textContent,'Temat 113');
  assert.match(t.search('zazolcc'),/Podobny wynik/);
  const check=find('#mg-options input[type=checkbox]');
  check.click();
  assert.equal(t.search('zazolcc'),'');
  check.click();
  t.search('');
  change(find('#mg-filters select'),'unread');
  find('#mg-filters input[type=checkbox]').click();
  const [from,to]=t.doc.querySelectorAll('#mg-filters input[type=date]');
  change(from,'2026-04-04');
  change(to,'2026-04-04');
  assert.match(find('#mg-tools output').textContent,/Wyniki: 1$/);
  const collapse=find('#mg-collapse'), list=find('#mg-results');
  t.search('temat');
  const firstItem=list.firstElementChild;
  collapse.click();
  assert(list.hidden);
  assert.equal(collapse.getAttribute('aria-expanded'),'false');
  assert.equal(find('#mg-query input').value,'temat');
  assert.equal(find('#mg-scope').value,'archive');
  assert.equal(find('#mg-filters select').value,'unread');
  assert.equal(to.value,'2026-04-04');
  change(find('#mg-sort'),'desc');
  assert(list.hidden);
  event(find('#mg-query input'),'Enter','Enter');
  assert(!list.hidden && !dialog.open);
  assert.equal(find('#mg-sort').value,'desc');
  assert.equal(list.firstElementChild,firstItem);
  collapse.click();
  t.search('temat 113');
  assert(!list.hidden);
  collapse.click();
  collapse.click();
  assert.equal(collapse.getAttribute('aria-expanded'),'true');
  const sortBefore=find('#mg-sort').value;
  t.search('brak trafień');
  assert(collapse.hidden);
  find('#mg-query button').click();
  assert.equal(t.doc.activeElement,find('#mg-query input'));
  assert(find('#mg-query button').hidden);
  assert.equal(find('#mg-scope').value,'archive');
  assert.equal(find('#mg-sort').value,sortBefore);
  assert.equal(find('#mg-filters select').value,'unread');
  assert.equal(to.value,'2026-04-04');
  assert.match(find('#mg-tools output').textContent,/Wyniki: 1$/);
  change(to,'2026-03-03');
  assert.match(find('#mg-tools output').textContent,/późniejsza/);
  find('#mg-filters button').click();
  change(find('#mg-sort'),'sender');
  assert.match(find('.mg-message').textContent,/Adam/);
  for(const mode of ['unread','urgent']) {
    change(find('#mg-sort'),mode);
    assert.match(find('.mg-message').textContent,/Temat 113/);
  }
  change(find('#mg-options select'),'desc');
  assert.match(find('.mg-message').textContent,/Temat 113/);
  change(find('#mg-options select'),'asc');
  assert.match(find('.mg-message').textContent,/Temat 1Podgląd/);
  find('#mg-panel .mg-shortcut button').click();
  event(t.doc,'j','KeyJ',{ctrlKey:true,shiftKey:true});
  assert.equal(t.w.localStorage.getItem('mg-search-shortcut-v1'),'Ctrl + Shift + J');
  event(t.doc,'j','KeyJ',{ctrlKey:true,shiftKey:true});
  assert.equal(t.doc.activeElement,find('#mg-tools input'));
  t.doc.querySelectorAll('#mg-panel .mg-shortcut button')[1].click();
  assert.equal(t.w.localStorage.getItem('mg-search-shortcut-v1'),'Alt + K');
  change(find('#mg-options select'),'rank');
  assert.equal(t.search('hiddenData'),'');
  select('inbox');
  assert.equal(t.search('arch113'),'');
  assert.match(t.search('in92'),/Temat 92/);
  select('mail');
  t.search('zazolc');
  assert.match(t.doc.querySelector('output').textContent,/Wyniki: 205/);
  select('people');
  assert.match(t.search('testowy'),/Jan Testowy/);
  const links = ()=>Array.from(t.doc.querySelectorAll('#mg-results a'),a=>a.pathname+a.search);
  assert.deepEqual(links(),['/user/lecturer?id=profile-1','/calendar?lecturerId=calendar-1','/user/lecturer?id=profile-2','/calendar?lecturerId=calendar-2']);
  select('all');
  assert.deepEqual(links(),['/user/lecturer?id=profile-1','/calendar?lecturerId=calendar-1','/user/lecturer?id=profile-2','/calendar?lecturerId=calendar-2']);
  select('people');
  change(find('#mg-sort'),'team');
  assert.equal(links()[0],'/user/lecturer?id=profile-2');
  t.search('');
  change(find('#mg-sort'),'za');
  assert.equal(links()[0],'/user/lecturer?id=z');
  assert.equal(links()[1],'/calendar?lecturerId=a%2Fb');
  change(find('#mg-sort'),'az');
  assert.equal(links()[0],'/lecturers-list');
  assert.match(t.search('bez profilu'),/Lista wykładowców/);
  assert.equal(t.doc.querySelectorAll('.mg-actions button:disabled').length,2);
  assert.deepEqual(links(),['/lecturers-list']);
  select('contacts');
  assert.match(t.search('sekretariat'),/Sekretariat/);
  select('grades');
  assert.match(t.search('dobry'),/Bazy danych/);
  select('schedule');
  assert.match(t.search('A102'),/Techniki programowania/);
  select('archive');
  t.search('arch113');
  find('.mg-star').click();
  find('#mg-favorites').click();
  assert.equal(filter.value,'favorites');
  assert.match(find('.mg-message').textContent,/Temat 113/);
  find('.mg-message').click();
  assert(dialog.open);
  find('#mg-preview button').click();
  select('people');
  t.search('testowy');
  find('.mg-star').click();
  find('#mg-preferences').click();
  assert(find('#mg-panel').open);
  change(find('#mg-size'),'10');
  change(find('#mg-start'),'favorites');
  find('#mg-pref-compact').click();
  change(find('#mg-order'),'za');
  assert.equal(find('#mg-sort').value,'za');
  const url=find('#mg-panel input[type=url]');
  const nameInput=find('#mg-panel input[aria-label="Nazwa odnośnika"]');
  nameInput.value='Mój portal';
  url.value='javascript:alert(1)';
  url.nextElementSibling.click();
  assert.equal(t.doc.querySelectorAll('#mg-bookmarks>div').length,2);
  url.value='https://example.org/studia';
  url.nextElementSibling.click();
  assert.equal(t.doc.querySelectorAll('#mg-bookmarks>div').length,3);
  find('#mg-panel header button').click();
  select('archive');
  t.search('temat');
  assert.equal(t.doc.querySelectorAll('.mg-message').length,10);
  await new Promise(resolve=>setTimeout(resolve,30));
  const saved=JSON.parse(JSON.stringify(t.w.localStorage));
  assert.doesNotMatch(JSON.stringify(saved),/Temat 113|Zażółć|Jan Testowy/);
  assert.doesNotMatch(JSON.stringify(saved),/Mój portal|example.org/);
  const slot=Object.keys(saved).find(k=>k.startsWith('bettermeritogo.pins.'));
  assert(JSON.parse(saved[slot]).bytes);
  const legacy=tab(3,{},{[slot]:JSON.stringify([{id:'link:1',url:'https://example.org/',name:'Legacy'}])});
  await legacy.waitFor('Indeks lokalny');
  assert.match(legacy.doc.querySelector('#mg-favorites').textContent,/1/);
  assert(JSON.parse(legacy.w.localStorage.getItem(slot)).bytes);
  legacy.w.close();
  const other=tab(4,{},saved);
  await other.waitFor('Indeks lokalny');
  assert.equal(other.doc.querySelector('#mg-favorites').textContent,'★ Ulubione · 0');
  other.w.close();
  const again=tab(3,{messages:{getInboxMessages:folder('in',92),getInboxArchives:folder('arch',113)}},saved);
  await again.waitFor('Indeks lokalny');
  assert.equal(again.doc.querySelector('#mg-scope').value,'favorites');
  assert(again.doc.querySelector('#mg-tools').classList.contains('mg-compact'));
  assert.equal(again.doc.querySelector('#mg-size').value,'10');
  assert.match(again.doc.querySelector('#mg-results').textContent,/Mój portal/);
  assert.match(again.doc.querySelector('#mg-results').textContent,/Temat 113/);
  again.doc.querySelector('.mg-star').click();
  assert.equal(again.doc.querySelector('#mg-favorites').textContent,'★ Ulubione · 2');
  again.doc.querySelector('#mg-preferences').click();
  again.doc.querySelector('#mg-panel footer button').click();
  assert.equal(again.doc.querySelector('#mg-favorites').textContent,'★ Ulubione · 2');
  assert.equal(again.doc.querySelector('#mg-size').value,'20');
  again.w.close();
  console.log('OK: preferences, pinning, HTTPS validation, reload, private preview, account isolation, reset');
  incomplete=true;
  now+=11*60_000;
  t.doc.dispatchEvent(new t.w.Event('visibilitychange'));
  await new Promise(resolve=>setTimeout(resolve,80));
  assert.match(msg.textContent,/Archiwum: 113 .błąd/);
  select('archive');
  assert.match(t.search('arch113'),/Temat 113/);
  t.w.close();
  t=tab(3);
  await t.waitFor('Indeks lokalny');
  assert.equal(t.search('arch113'),'');
  t.w.close();
  const oldMail={id:1,title:'Stara wiadomość'},fresh={id:2,title:'Test prywatny',content:'Prywatna treść',read:false};
  let inbox=[oldMail],archive=[],marks=[],fault=false;
  const page=data=>({data,meta:{options:{page:1},serverItemsLength:data.length}});
  const modules={
    messages:{getInboxMessages:()=>page(inbox),getInboxArchives:()=>{if(fault) throw Error();return page(archive);}},
    grades:{getGrades:()=>[{semester:1,subjects:[{name:'Testowy kurs',forms:[{grades:marks.map(name=>({gradeValue:{name}}))}]}]}]},
    classSchedule:{getStudentEvents:()=>({events:[]})}
  };
  async function centerTab(storage,user=19) {
    t=tab(user,modules,storage);
    await t.waitFor('Indeks lokalny');
    find('#mg-bell').click();
    await idle();
  }
  async function idle() {
    for(let i=0;i<100 && find('#mg-center header button').disabled;i++) await new Promise(resolve=>setTimeout(resolve,10));
    assert(!find('#mg-center header button').disabled);
  }
  async function syncCenter() {
    now+=1000;
    find('#mg-center header button').click();
    await idle();
  }
  const saveCenter=()=>JSON.parse(JSON.stringify(t.w.localStorage));
  const checkCount=n=>assert.equal(t.doc.querySelectorAll('#mg-feed section').length,n);
  await centerTab({});
  checkCount(0);
  // Desktop notices are mocked. No real permission prompts or system effects.
  const notices=[];
  let requests=0;
  class MockNotification {
    static permission='default';
    static async requestPermission(){requests++;return this.permission='granted';}
    constructor(title,options){notices.push(this);this.options=options;}
    close(){this.closed=true;}
  }
  t.w.Notification=MockNotification;
  t.w.focus=()=>{};
  find('#mg-center header button:last-child').click();
  find('#mg-preferences').click();
  assert.equal(requests,0);
  assert(find('#mg-test-desktop').disabled);
  find('#mg-desktop').click();
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(requests,1);
  assert.equal(notices.length,0);
  find('#mg-test-desktop').click();
  assert.match(notices[0].options.body,/testowe/);
  const cardIds=()=>Array.from(t.doc.querySelectorAll('#mg-cards article'),c=>c.dataset.card);
  assert.deepEqual(cardIds(),['day','agenda','inbox','changes','saved','moodle']);
  find('#mg-card-editor > div button:last-child').click();
  find('#mg-card-editor input').click();
  assert.deepEqual(cardIds(),['day','inbox','changes','saved','moodle']);
  find('#mg-card-editor > div:nth-child(2) label:nth-child(2) input').click();
  assert(!find('[data-card=day]').classList.contains('mg-wide'));
  find('#mg-pref-board').click();
  assert(find('#mg-board').hidden);
  find('#mg-pref-board').click();
  find('#mg-panel header button').click();
  find('#mg-bell').click();
  inbox=[fresh];archive=[oldMail];marks=['Dobra','Celująca'];fault=true;
  await syncCenter();
  checkCount(1);
  assert.match(find('#mg-feed').textContent,/Nowa ocena/);
  fault=false;marks.reverse();
  await syncCenter();
  checkCount(2);
  assert.equal(notices.length,3);
  assert.match(notices[1].options.body,/Oceny/);
  assert.match(notices[2].options.body,/Wiadomości/);
  assert.doesNotMatch(JSON.stringify(notices),/Test prywatny|Prywatna treść|Celująca|Testowy kurs/);
  assert.match(find('[data-card=inbox]').textContent,/Test prywatny/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'1');
  find('#mg-center header button:last-child').click();
  notices[2].onclick();
  assert(find('#mg-center').open);
  assert.equal(find('.mg-sources [value=mail]').getAttribute('aria-pressed'),'true');
  await syncCenter();
  assert.equal(notices.length,3);
  assert.match(find('#mg-bell').textContent,/2/);
  find('.mg-sources [value=mail]').click();
  checkCount(1);
  find('#mg-feed button').click();
  assert.match(find('#mg-preview').textContent,/Prywatna treść/);
  find('#mg-preview button').click();
  find('#mg-center footer button').click();
  assert.equal(fresh.read,false);
  assert.match(find('#mg-bell').textContent,/1/);
  find('.mg-sources button:last-child').click();
  checkCount(0);
  await new Promise(resolve=>setTimeout(resolve,30));
  const local=saveCenter();
  assert.doesNotMatch(JSON.stringify(local),/Test prywatny|Prywatna treść|Celująca|Testowy kurs/);
  t.w.close();
  await centerTab(local,20);
  checkCount(0);
  t.w.close();
  await centerTab(local);
  assert.deepEqual(cardIds(),['day','inbox','changes','saved','moodle']);
  assert(!find('[data-card=day]').classList.contains('mg-wide'));
  t.w.Notification=MockNotification;
  find('#mg-pref-push_grades').click();
  checkCount(2);
  assert.match(find('#mg-bell').textContent,/1/);
  marks=['Dobra'];
  await syncCenter();
  checkCount(3);
  assert.equal(notices.length,3);
  assert.match(find('#mg-feed').textContent,/Zmiana ocen/);
  // A hidden tab polls only the notification modules when permission is active.
  Object.defineProperty(t.doc,'hidden',{value:true,configurable:true});
  now+=11*60000;
  inbox=[{id:3,title:'Nowa w tle',read:false},fresh];
  t.doc.dispatchEvent(new t.w.Event('visibilitychange'));
  for(let i=0;i<100 && notices.length<4;i++) await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(notices.length,4);
  assert.match(notices[3].options.body,/Wiadomości/);
  find('#mg-desktop').click();
  assert(find('#mg-test-desktop').disabled);
  now+=11*60000;
  inbox.push({id:4,title:'Wyciszona'});
  t.doc.dispatchEvent(new t.w.Event('visibilitychange'));
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(notices.length,4);
  assert.doesNotMatch(find('[data-card=inbox]').textContent,/Wyciszona/);
  inbox.pop();
  const history=saveCenter();
  find('#mg-pref-monitor').click();
  checkCount(0);
  assert(!Object.keys(saveCenter()).some(k=>k.startsWith('bettermeritogo.notifications.')));
  t.w.close();
  now+=31*86400000;
  await centerTab(history);
  checkCount(0);
  t.w.close();
  // BM-02: keep the grade baseline across a transient omission and reload.
  const getGrades=modules.grades.getGrades;
  await centerTab({},31);
  modules.grades.getGrades=()=>[];
  await syncCenter();
  checkCount(0);
  const pending=saveCenter();
  t.w.close();
  modules.grades.getGrades=getGrades;
  await centerTab(pending,31);
  checkCount(0);
  modules.grades.getGrades=()=>[];
  await syncCenter();
  modules.grades.getGrades=()=>{throw Error('offline');};
  await syncCenter();
  checkCount(0);
  modules.grades.getGrades=()=>[];
  await syncCenter();
  checkCount(1);
  assert.match(find('#mg-feed').textContent,/Brak przedmiotu w dwóch odczytach/);
  await syncCenter();
  checkCount(1);
  modules.grades.getGrades=getGrades;
  await syncCenter();
  checkCount(2);
  assert.match(find('#mg-feed').textContent,/Nowa ocena/);
  t.w.close();

  // A changed value after a single omission is still an update.
  marks=['Bardzo dobra'];
  await centerTab(pending,31);
  checkCount(1);
  assert.match(find('#mg-feed').textContent,/Zmiana ocen/);
  marks=[];
  await syncCenter();
  checkCount(2);
  assert.match(find('#mg-feed').textContent,/Usunięto ocenę/);
  t.w.close();
  marks=['Dobra'];

  // Opening a preview never writes. Only the explicit action may update mail.
  let finishRead;
  const writes=[];
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
  t=tab(44,{messages:{
    getInboxMessages:()=>page([fresh]),
    getInboxArchives:()=>page([{...fresh,id:'arch',title:'Archiwalna'}]),
    patchAs(ids,state) {
      writes.push([[...ids],state]);
      return new Promise((resolve,reject)=>{finishRead={resolve,reject};});
    }
  }});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'inbox');
  change(find('#mg-filters select'),'unread');
  find('.mg-message').click();
  assert.equal(writes.length,0);
  const markRead=()=>find('#mg-mark-read').click();
  markRead();
  markRead();
  find('#mg-preview button').click();
  find('.mg-message').click();
  assert(find('#mg-mark-read').disabled);
  await tick();
  assert.deepEqual(writes,[[[2],'Read']]);
  finishRead.reject(Error('offline'));
  await tick();
  assert.match(find('#mg-preview small').textContent,/Spróbuj ponownie/);
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  markRead();
  await tick();
  finishRead.resolve();
  await tick();
  assert.match(find('#mg-preview p').textContent,/ · Przeczytana$/);
  assert(!find('#mg-mark-read'));
  assert(!find('.mg-message'));
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'0');
  assert.doesNotMatch(find('[data-card=inbox]').textContent,/Test prywatny/);
  find('#mg-preview button').click();
  change(find('#mg-filters select'),'read');
  find('.mg-message').click();
  assert(!find('#mg-mark-read'));
  find('#mg-preview button').click();
  change(find('#mg-scope'),'archive');
  change(find('#mg-filters select'),'all');
  find('.mg-message').click();
  const user=t.doc.querySelector('#__nuxt').__vue_app__.config.globalProperties.$nuxt.$user;
  const originalUser=user.getUserData;
  const switchUser=async()=>({userId:45,activeContext:{id:'student'}});
  user.getUserData=switchUser;
  markRead();
  await tick();
  assert.equal(writes.length,2);
  user.getUserData=originalUser;
  markRead();
  await tick();
  assert.deepEqual(writes[2],[['arch'],'Read']);
  user.getUserData=switchUser;
  finishRead.resolve();
  await tick();
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  t.w.close();
  console.log('OK: explicit mark as read, retry, duplicate prevention, dashboard, ownership');

  // The bulk action ignores search, pagination and folder filters, and skips read IDs.
  writes.length=0;
  const bulkRows=Array.from({length:53},(_,id)=>({id:id+1,title:'List '+id,read:id===0}));
  const bulkApi={
    getInboxMessages:(_,{page})=>({
      data:bulkRows.slice((page-1)*50,page*50),meta:{options:{page},serverItemsLength:bulkRows.length}
    }),
    getInboxArchives:()=>page([{id:2,title:'Moved'},{id:'arch',title:'Archived'}]),
    patchAs(ids,state) {
      writes.push([[...ids],state]);
      return new Promise((resolve,reject)=>{finishRead={resolve,reject};});
    }
  };
  t=tab(47,{messages:bulkApi});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'inbox');
  change(find('#mg-filters select'),'unread');
  t.search('List 52');
  const bulk=()=>find('#mg-filters .mg-read-all button');
  const cardBulk=()=>find('[data-card=inbox] .mg-read-all button');
  assert.match(bulk().textContent,/\(53\)/);
  cardBulk().click();
  assert(bulk().disabled);
  bulk().click();
  await tick();
  assert.deepEqual(writes,[[[...bulkRows.slice(1).map(m=>m.id),'arch'],'Read']]);
  finishRead.reject(Error('offline'));
  await tick();
  assert.match(find('#mg-filters .mg-read-all small').textContent,/Spróbuj ponownie/);
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  bulk().click();
  find('.mg-message').click();
  assert(find('#mg-mark-read').disabled);
  await tick();
  finishRead.resolve();
  await tick();
  assert.equal(writes.length,2);
  assert(!find('#mg-mark-read'));
  assert.match(find('#mg-preview p').textContent,/ · Przeczytana$/);
  find('#mg-preview button').click();
  assert(bulk().disabled && cardBulk().disabled);
  assert(!find('.mg-message'));
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'0');
  change(find('#mg-scope'),'archive');
  change(find('#mg-filters select'),'read');
  assert.match(t.search('Archived'),/Przeczytana/);
  find('.mg-message').click();
  assert.equal(find('#mg-mark-unread').textContent,'Oznacz jako nieprzeczytaną');
  find('#mg-mark-unread').click();
  await tick();
  assert.deepEqual(writes[2],[['arch'],'Unread']);
  finishRead.resolve();
  await tick();
  assert(!find('.mg-message'));
  assert(find('#mg-mark-read'));
  assert.match(bulk().textContent,/\(1\)/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'0');
  t.w.close();
  t=tab(48,{messages:{...bulkApi,getInboxArchives:()=>{throw Error('offline');}}});
  await t.waitFor('Indeks lokalny');
  const bulkUnread=()=>find('#mg-filters .mg-read-all button:nth-child(2)');
  const cardUnread=()=>find('[data-card=inbox] .mg-read-all button:nth-child(2)');
  assert(cardBulk().disabled && cardUnread().disabled);
  cardUnread().click();
  cardBulk().click();
  await tick();
  assert.equal(writes.length,3);
  t.w.close();
  console.log('OK: bulk read across folders, filters, deduplication, retry, incomplete mail');

  // Mark both folders unread even when a search hides all but one result.
  writes.length=0;
  for (const row of bulkRows) row.read=row.id!==1;
  t=tab(50,{messages:{...bulkApi,getInboxArchives:()=>page([
    {id:2,read:true},{id:'arch',title:'Archived',read:true},{id:'skip',read:false}
  ])}});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'archive');
  change(find('#mg-filters select'),'read');
  assert.match(t.search('Archived'),/Przeczytana/);
  assert.match(bulkUnread().textContent,/nieprzeczytane \(53\)/);
  bulkUnread().click();
  assert(cardUnread().disabled && cardBulk().disabled);
  cardUnread().click();
  await tick();
  assert.deepEqual(writes,[[[...bulkRows.slice(1).map(m=>m.id),'arch'],'Unread']]);
  finishRead.reject(Error('offline'));
  await tick();
  assert.match(find('.mg-message').textContent,/Przeczytana/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'1');
  cardUnread().click();
  await tick();
  assert.deepEqual(writes[1],writes[0]);
  finishRead.resolve();
  await tick();
  assert(!find('.mg-message'));
  assert(cardUnread().disabled && bulkUnread().disabled);
  assert.match(bulk().textContent,/\(55\)/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'53');
  change(find('#mg-filters select'),'unread');
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  t.w.close();
  console.log('OK: bulk unread across folders, pagination, retry and counters');

  // Select across pages, queries and folders without opening the message.
  writes.length=0;
  t=tab(51,{messages:{...bulkApi,getInboxArchives:()=>page([
    {id:'arch',title:'Archived',read:true},{id:'other',title:'Other',read:true}
  ])}});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'inbox');
  const boxes=()=>[...t.doc.querySelectorAll('#mg-results .mg-select-mail')];
  const [selectedRead,selectedUnread,clearSelection]=t.doc.querySelectorAll('#mg-selection button');
  const countSelected=()=>find('#mg-selection strong').textContent;
  assert.equal(boxes().length,20);
  boxes()[0].click();
  assert(!find('#mg-preview').open);
  assert(!selectedRead.disabled && selectedUnread.disabled);
  assert(bulk().disabled && cardUnread().disabled);
  find('#mg-results > button').click();
  assert.equal(boxes().length,40);
  assert(boxes()[0].checked);
  boxes()[22].click();
  change(find('#mg-scope'),'archive');
  t.search('Archived');
  boxes()[0].click();
  assert.match(countSelected(),/Zaznaczono: 3 .*poza widokiem: 2/);
  assert.match(selectedUnread.textContent,/\(2\)/);
  assert.match(selectedRead.textContent,/\(1\)/);
  assert.equal(writes.length,0);
  selectedUnread.click();
  selectedUnread.click();
  assert(boxes()[0].disabled && clearSelection.disabled);
  await tick();
  assert.deepEqual(writes,[[[23,'arch'],'Unread']]);
  finishRead.reject(Error('offline'));
  await tick();
  assert.match(find('#mg-selection small').textContent,/Spróbuj ponownie/);
  assert(boxes()[0].checked);
  selectedUnread.click();
  await tick();
  finishRead.resolve();
  await tick();
  assert.deepEqual(writes[1],writes[0]);
  assert(!boxes()[0].checked && selectedUnread.hidden);
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'2');
  boxes()[0].click();
  change(find('#mg-scope'),'inbox');
  t.search('List 22');
  boxes()[0].click();
  selectedRead.click();
  await tick();
  assert.deepEqual(writes[2],[[23,'arch'],'Read']);
  finishRead.resolve();
  await tick();
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'1');
  t.search('List 0');
  assert.match(find('.mg-message').textContent,/Nieprzeczytana/);
  boxes()[0].click();
  clearSelection.click();
  assert(!boxes()[0].checked && find('#mg-selection').hidden);
  assert(!bulk().disabled);
  assert.equal(writes.length,3);
  t.w.close();
  console.log('OK: selected mail across pages and folders, hidden counts, retry, clear and both statuses');

  // Select the full filtered result set, independent of the rendered page.
  writes.length=0;
  const matching=Array.from({length:27},(_,i)=>({
    id:'m'+i,title:'Biblioteka '+i,urgent:true,sentAt:'2026-04-04',read:false
  }));
  const misses=[{urgent:false},{read:true},{sentAt:'2026-04-03'},{title:'Sport'}]
    .map((override,i)=>({...matching[0],id:'skip'+i,...override}));
  t=tab(52,{messages:{...bulkApi,getInboxMessages:()=>page([...matching,...misses]),
    getInboxArchives:()=>page([matching[0],{...matching[0],id:'extra',title:'Archiwum'}])}});
  await t.waitFor('Indeks lokalny');
  const selectMatches=find('#mg-select-matches');
  const deselectMatches=find('#mg-deselect-matches');
  const invertMatches=find('#mg-invert-matches');
  assert(selectMatches.hidden && deselectMatches.hidden && invertMatches.hidden);
  change(find('#mg-scope'),'archive');
  t.search('Archiwum');
  boxes()[0].click();
  change(find('#mg-scope'),'inbox');
  t.search('biblioteka');
  change(find('#mg-filters select'),'unread');
  find('#mg-filters input[type=checkbox]').click();
  change(find('#mg-filters input[type=date]'),'2026-04-04');
  assert.equal(boxes().length,20);
  assert.match(selectMatches.textContent,/\(27\)/);
  assert.match(invertMatches.textContent,/\(27\)/);
  boxes()[0].click();
  invertMatches.click();
  assert(!boxes()[0].checked && boxes().slice(1).every(box=>box.checked));
  assert.match(countSelected(),/Zaznaczono: 27 .*poza widokiem: 8/);
  assert.match(deselectMatches.textContent,/\(26\)/);
  invertMatches.click();
  assert(boxes()[0].checked && boxes().slice(1).every(box=>!box.checked));
  assert.match(countSelected(),/Zaznaczono: 2 .*poza widokiem: 1/);
  const ctrlA=(node,options={})=>event(node,'a','KeyA',{ctrlKey:true,...options});
  const result=find('.mg-message');
  assert(ctrlA(find('#mg-query input')));
  assert(ctrlA(result,{shiftKey:true}));
  assert(ctrlA(result,{altKey:true}));
  result.click();
  assert(ctrlA(find('#mg-preview button')));
  find('#mg-preview button').click();
  find('#mg-collapse').click();
  assert(ctrlA(t.doc.body));
  find('#mg-collapse').click();
  assert(boxes()[0].checked && boxes().slice(1).every(box=>!box.checked));
  assert.equal(ctrlA(result),false);
  assert.equal(ctrlA(result),false);
  assert(selectMatches.disabled && boxes().every(box=>box.checked));
  assert.match(countSelected(),/Zaznaczono: 28 .*poza widokiem: 8/);
  assert(!find('#mg-preview').open);
  assert.equal(writes.length,0);
  assert.match(deselectMatches.textContent,/\(27\)/);
  deselectMatches.click();
  assert(boxes().every(box=>!box.checked));
  assert.match(countSelected(),/Zaznaczono: 1 .*poza widokiem: 1/);
  assert(deselectMatches.disabled && !selectMatches.disabled);
  assert.equal(writes.length,0);
  selectMatches.click();
  find('#mg-results > button').click();
  assert.equal(boxes().length,27);
  assert(boxes().every(box=>box.checked));
  boxes()[0].click();
  assert(!selectMatches.disabled);
  assert.match(deselectMatches.textContent,/\(26\)/);
  selectMatches.click();
  find('#mg-selection button').click();
  assert(deselectMatches.disabled && invertMatches.disabled);
  await tick();
  assert.deepEqual(writes,[[[...matching.map(row=>row.id),'extra'],'Read']]);
  finishRead.resolve();
  await tick();
  assert(selectMatches.hidden && invertMatches.hidden);
  assert(ctrlA(t.doc.body));
  change(find('#mg-scope'),'all');
  assert.match(t.search('biblioteka'),/Biblioteka/);
  find('#mg-results > button').click();
  assert(find('#mg-results a'));
  assert.match(selectMatches.textContent,/\(30\)/);
  assert.equal(ctrlA(boxes()[0]),false);
  assert.match(countSelected(),/Zaznaczono: 30/);
  invertMatches.click();
  assert(find('#mg-selection').hidden && boxes().every(box=>!box.checked));
  invertMatches.click();
  assert.match(countSelected(),/Zaznaczono: 30/);
  deselectMatches.click();
  assert(find('#mg-selection').hidden && deselectMatches.disabled);
  assert.equal(writes.length,1);
  t.w.close();
  console.log('OK: Ctrl+A, select, deselect and invert matching mail across pages, filters, previous selections and mixed results');

  // Shift-click follows displayed order across a rerender and preserves other selections.
  writes.length=0;
  t=tab(53,{messages:{...bulkApi,getInboxMessages:()=>page(matching),getInboxArchives:()=>page([])}});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'inbox');
  change(find('#mg-sort'),'za');
  const shiftClick=node=>node.dispatchEvent(new t.w.MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:true}));
  const invertClick=node=>node.dispatchEvent(new t.w.MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:true,ctrlKey:true}));
  const checkedIndexes=()=>boxes().flatMap((box,i)=>box.checked?[i]:[]);
  boxes()[1].click();
  boxes()[18].click();
  invertClick(boxes()[16]);
  assert.deepEqual(checkedIndexes(),[1,16,18]);
  find('#mg-results > button').click();
  invertClick(boxes()[21]);
  assert.deepEqual(checkedIndexes(),[1,16,17,19,20,21]);
  const messages=()=>[...t.doc.querySelectorAll('.mg-message')];
  const ctrlClick=node=>node.dispatchEvent(new t.w.MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey:true}));
  ctrlClick(messages()[5].querySelector('small'));
  assert.deepEqual(checkedIndexes(),[1,5,16,17,19,20,21]);
  ctrlClick(messages()[5]);
  assert.deepEqual(checkedIndexes(),[1,16,17,19,20,21]);
  assert(!find('#mg-preview').open);
  assert.equal(writes.length,0);
  invertClick(messages()[21]);
  invertClick(messages()[16]);
  assert.deepEqual(checkedIndexes(),[1,18]);
  assert(!find('#mg-preview').open);
  assert.equal(writes.length,0);
  boxes()[18].click();
  boxes()[18].click();
  shiftClick(boxes()[22]);
  assert.deepEqual(checkedIndexes(),[1,18,19,20,21,22]);
  // The endpoint may already be clear. Leave it and all other gaps unselected.
  shiftClick(boxes()[21]);
  shiftClick(boxes()[17]);
  assert.deepEqual(checkedIndexes(),[1,22]);
  const clearRange=()=>find('#mg-selection button:last-of-type').click();
  clearRange();
  shiftClick(messages()[7]);
  assert.deepEqual(checkedIndexes(),[7]);
  shiftClick(messages()[3]);
  assert.deepEqual(checkedIndexes(),[3,4,5,6,7]);
  assert(!find('#mg-preview').open);
  shiftClick(messages()[4]);
  shiftClick(messages()[6]);
  assert.deepEqual(checkedIndexes(),[3,7]);
  boxes()[7].click();
  shiftClick(boxes()[3]);
  assert.deepEqual(checkedIndexes(),[]);
  shiftClick(messages()[7]);
  shiftClick(messages()[3]);
  boxes()[4].click();
  t.search('Biblioteka 17');
  assert.equal(boxes().length,1);
  t.search('');
  shiftClick(boxes()[12]);
  assert.deepEqual(checkedIndexes(),[3,5,6,7,12]);
  assert.equal(writes.length,0);
  const ids=boxes().filter(box=>box.checked).map(box=>box.value.slice('message:'.length));
  find('#mg-selection button').click();
  await tick();
  assert.equal(writes.length,1);
  assert.deepEqual(writes[0][0].sort(),ids.sort());
  finishRead.resolve();
  await tick();
  assert.deepEqual(checkedIndexes(),[]);
  t.w.close();
  console.log('OK: Ctrl-click toggles, Ctrl+Shift inversion, Shift-click selection and deselection, reverse order, show more, hidden anchor and selected IDs');
  await require('./mail.cjs')(tab);

  // The same preview can switch in both directions after a failed write.
  writes.length=0;
  t=tab(49,{messages:{...bulkApi,getInboxMessages:()=>page([{...fresh,read:true}]),getInboxArchives:()=>page([])}});
  await t.waitFor('Indeks lokalny');
  change(find('#mg-scope'),'inbox');
  change(find('#mg-filters select'),'read');
  find('.mg-message').click();
  assert.equal(writes.length,0);
  find('#mg-mark-unread').click();
  find('#mg-mark-unread').click();
  await tick();
  assert.deepEqual(writes,[[[2],'Unread']]);
  finishRead.reject(Error('offline'));
  await tick();
  assert.match(find('#mg-preview p').textContent,/ · Przeczytana$/);
  assert.match(find('#mg-preview small').textContent,/Spróbuj ponownie/);
  find('#mg-mark-unread').click();
  find('#mg-preview button').click();
  find('.mg-message').click();
  assert(find('#mg-mark-unread').disabled);
  await tick();
  finishRead.resolve();
  await tick();
  assert(!find('.mg-message'));
  assert.match(find('#mg-preview p').textContent,/ · Nieprzeczytana$/);
  assert.match(find('[data-card=inbox]').textContent,/Test prywatny/);
  assert.equal(find('.mg-stats div:nth-child(2) strong').textContent,'1');
  markRead();
  await tick();
  finishRead.resolve();
  await tick();
  assert.deepEqual(writes[2],[[2],'Read']);
  assert(find('#mg-mark-unread'));
  assert.match(find('#mg-preview p').textContent,/ · Przeczytana$/);
  assert.match(find('.mg-message').textContent,/Przeczytana/);
  t.w.close();
  console.log('OK: mark unread, retry, reopen, filters, dashboard and reverse action');

  // BM-03: mail may be unavailable while other API clients are ready.
  delete modules.messages;
  modules.contact={getContacts:()=>[{title:'Sekretariat'}]};
  modules.officeHours={getLecturersList:()=>({data:[{fullName:'Jan Testowy',userId:'abc'}]})};
  await centerTab({},32);
  assert.match(t.search('Sekretariat'),/Sekretariat/);
  assert.match(t.search('Testowy'),/Jan Testowy/);
  assert.match(t.search('Dobra'),/Testowy kurs/);
  assert.match(find('#mg-mail').textContent,/błąd odczytu/);
  const client=t.doc.querySelector('#__nuxt').__vue_app__.config.globalProperties.$nuxt.$api;
  client.messages={getInboxMessages:()=>page([fresh]),getInboxArchives:()=>page([])};
  await syncCenter();
  assert.match(t.search('Prywatna'),/Test prywatny/);
  assert.doesNotMatch(find('#mg-mail').textContent,/błąd odczytu/);
  checkCount(0);
  t.w.close();

  // Session loss must purge personal dashboard cards immediately, without leaving stale DOM or closures.
  t=tab(60,{messages:{
    getInboxMessages:()=>page([{id:'sec60',title:'Tajna wiadomość 60',sender:'Dziekanat',read:false,content:'Prywatne'}]),
    getInboxArchives:()=>page([])
  }});
  await t.waitFor('Indeks lokalny');
  find('#mg-preferences').click();
  find('#mg-panel input[aria-label="Nazwa odnośnika"]').value='Mój skrót 60';
  find('#mg-panel input[type=url]').value='https://example.org/u60';
  find('#mg-panel input[type=url]').nextElementSibling.click();
  find('#mg-panel header button').click();
  assert.match(find('[data-card=inbox]').textContent,/Tajna wiadomość 60/);
  assert.match(find('[data-card=saved]').textContent,/Mój skrót 60/);
  const user60=t.doc.querySelector('#__nuxt').__vue_app__.config.globalProperties.$nuxt.$user;
  user60.getUserData=async()=>null;
  t.doc.dispatchEvent(new t.w.Event('visibilitychange'));
  await t.waitFor('Brak kontekstu API');
  assert.doesNotMatch(find('#mg-cards').textContent,/Tajna wiadomość 60|Mój skrót 60/);
  t.w.close();

  // Two-step "Delete all extension data" clears all extension keys and IndexedDB while preserving portal keys.
  t=tab(61,{
    messages:{getInboxMessages:()=>page([{id:'m61',title:'List 61',read:false}]),getInboxArchives:()=>page([])},
    classSchedule:{getStudentEvents:()=>({events:[{id:'e61',start:new Date(),end:new Date(Date.now()+3600000),name:'Wykład 61',rooms:['C1']}]})}
  },{'portal-theme':'dark'});
  await t.waitFor('Indeks lokalny');
  find('#mg-preferences').click();
  find('#mg-panel input[aria-label="Nazwa odnośnika"]').value='Link 61';
  find('#mg-panel input[type=url]').value='https://example.org/61';
  find('#mg-panel input[type=url]').nextElementSibling.click();
  find('#mg-panel .mg-shortcut button').click();
  event(t.doc,'m','KeyM',{altKey:true});
  assert.equal(t.w.localStorage.getItem('mg-search-shortcut-v1'),'Alt + M');
  const clearAllBtn=find('#mg-clear-all');
  clearAllBtn.click();
  assert(clearAllBtn.classList.contains('mg-danger'));
  assert.equal(t.w.localStorage.getItem('mg-search-shortcut-v1'),'Alt + M');
  find('#mg-panel header button').click();
  assert(!clearAllBtn.classList.contains('mg-danger'));
  find('#mg-preferences').click();
  clearAllBtn.click();
  clearAllBtn.click();
  for(let i=0;i<200 && find('#mg-tools');i++) await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(find('#mg-tools'),null);
  assert.match(find('#mg-consent').textContent,/Usunięto wszystkie lokalne dane dodatku/);
  assert(!Object.keys(t.w.localStorage).some(k=>k==='mg-search-shortcut-v1' || k.startsWith('bettermeritogo.')));
  assert.equal(t.w.localStorage.getItem('portal-theme'),'dark');
  assert(!(await indexedDB.databases()).some(db=>db.name==='meritogo-search-v1'));
  t.w.close();

  t=tab(63);
  await t.waitFor('Indeks lokalny');
  // Accessibility attributes and focus preservation in #mg-board during unrelated DOM mutations.
  assert.equal(find('#mg-preferences').getAttribute('aria-haspopup'),'dialog');
  assert.equal(find('#mg-plan-button').getAttribute('aria-haspopup'),'dialog');
  assert.equal(find('#mg-bell').getAttribute('aria-haspopup'),'dialog');
  const boardBtn=find('#mg-cards button');
  boardBtn.focus();
  assert.equal(t.doc.activeElement,boardBtn);
  const noteNode=t.doc.createElement('span');
  noteNode.textContent='update';
  t.doc.querySelector('main').append(noteNode);
  await new Promise(resolve=>setTimeout(resolve,360));
  assert.equal(t.doc.activeElement,boardBtn);
  t.w.dispatchEvent(new t.w.StorageEvent('storage',{key:null}));
  assert.equal(find('#mg-tools'),null);
  t.w.close();

  // Malformed mail pagination metadata fails safely without throwing uncaught errors.
  t=tab(62,{messages:{
    getInboxMessages:async()=>({data:[],meta:{serverItemsLength:0}}),
    getInboxArchives:async()=>page([])
  }});
  await t.waitFor('Indeks lokalny');
  assert.match(find('#mg-mail').textContent,/Odebrane: … \(błąd odczytu\)/);
  t.w.close();
  console.log('OK: session-loss card purge, delete-all-data control, storage clear, focus retention, malformed pagination');
  console.log('OK: independent private modules, mail recovery, missing grade confirmation');
  console.log('OK: collapse results, filter retention, sorting, Enter, query change, empty results');
  console.log('OK: dashboard, saved order, visibility, width, notification permission, background sync, privacy, click, mute');
  console.log('OK: notifications, baseline, archive move, retry, grades, preview, filters, persistence, isolation, opt-out');
  console.log('OK: inbox, archive, pagination, incomplete pages, filters, contacts, lecturers, RAM only');
  console.log('OK: API, IndexedDB, warm start, TTL, offline, isolation, clear');
})().catch(err=>{ console.error(err); process.exit(1); });
