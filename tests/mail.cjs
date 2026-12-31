const assert=require('node:assert/strict');

// Use the full Nuxt/jsdom fixture and exercise the real dashboard controls.
module.exports=async function testMail(tab) {
  const row=(id,read=false)=>({id,read,title:'List '+id});
  const page=(data,page=1,total=data.length)=>({data,meta:{options:{page},serverItemsLength:total}});
  const writes=[];
  let inbox=[row(1),row(2),row(3)],archive=[row('1')];
  let patch;
  const api={
    getInboxMessages:()=>page(inbox),
    getInboxArchives:()=>page(archive),
    patchAs(ids,status) {
      writes.push([[...ids],status]);
      patch=Promise.withResolvers();
      return patch.promise;
    }
  };
  const t=tab(70,{messages:api,classSchedule:{getStudentEvents:()=>({events:[]})}});
  const find=selector=>t.doc.querySelector(selector);
  const all=selector=>[...t.doc.querySelectorAll(selector)];
  const boxes=()=>all('.mg-select-mail');
  const checked=()=>boxes().filter(box=>box.checked).map(box=>box.value);
  const click=(i,ctrlKey,shiftKey)=>all('.mg-message')[i].dispatchEvent(
    new t.w.MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey,shiftKey}));
  const turn=()=>new Promise(resolve=>setImmediate(resolve));
  const status=()=>find('#mg-mail').textContent;
  const refresh=async()=>{
    find('#mg-bell').click();
    const button=find('#mg-center header button');
    assert(!button.disabled);
    button.click();
    find('#mg-center header button:last-child').click();
    await turn();
  };
  try {
    await t.waitFor('Indeks lokalny');
    const scope=find('#mg-scope');
    scope.value='mail';
    scope.dispatchEvent(new t.w.Event('change'));
    const [mark,unmark,clear]=all('#mg-selection button');
    const bulk=find('#mg-filters .mg-read-all button');
    const card=find('[data-card=inbox] .mg-read-all button');
    const feedback=()=>find('#mg-selection small').textContent;
    const {getInboxMessages,getInboxArchives}=api;
    const rows=Array.from({length:50},(_,i)=>row(i+1));

    // Two entries for a moved message use a single selection and wire ID.
    click(0,true,false);
    assert.deepEqual(checked(),['message:1','message:1']);
    assert.match(find('#mg-selection strong').textContent,/Zaznaczono: 1$/);
    click(2,false,false);
    find('#mg-preview').dispatchEvent(new t.w.Event('cancel',{cancelable:true}));
    assert(!find('#mg-preview').open);

    // A shifted page can have the expected raw length yet omit one ID.
    const second=Promise.withResolvers();
    api.getInboxMessages=(_,{page:p})=>p===1?page(rows,1,51):second.promise;
    await refresh();
    assert.match(status(),/Pobieranie poczty/);
    assert(boxes().every(box=>box.disabled));
    click(1,true,false);
    click(2,false,true);
    assert.deepEqual(checked(),['message:1','message:1']);
    second.resolve(page([row('50')],2,51));
    await turn();
    assert.match(status(),/Niepełny indeks/);
    assert(mark.disabled && bulk.disabled && card.disabled && find('#mg-select-matches').disabled);
    assert.equal(boxes().length,4);
    mark.click();
    clear.click();
    bulk.click();
    card.click();
    await turn();
    assert.deepEqual(writes,[]);

    // A new arrival changes the total, even if the second page is unique.
    api.getInboxMessages=(_,{page:p})=>p===1?page(rows,1,51):page([row(51),row(52)],2,52);
    await refresh();
    assert.match(status(),/Niepełny indeks/);
    assert(bulk.disabled && card.disabled);
    api.getInboxMessages=getInboxMessages;
    inbox=[row(9),row(2),row(3)];
    api.getInboxArchives=()=>Promise.reject(Error('offline'));
    await refresh();
    assert.equal(boxes()[0].value,'message:1');
    assert.match(status(),/Archiwum: 1 \(błąd odczytu\)/);
    api.getInboxArchives=getInboxArchives;
    archive=[row('9',true)];
    await refresh();
    assert.match(status(),/Niepełny indeks/);
    archive=[];
    await refresh();
    assert.match(status(),/Pełny indeks/);
    assert(!bulk.disabled && !card.disabled);

    // A completed refresh invalidates the range anchor and any write still
    // waiting on ownership. It must not extend a range across new messages.
    click(0,true,false);
    const user=find('#__nuxt').__vue_app__.config.globalProperties.$nuxt.$user;
    const getUser=user.getUserData;
    const identity=Promise.withResolvers();
    user.getUserData=()=>identity.promise;
    mark.click();
    user.getUserData=getUser;
    inbox=[row('9'),row(8),row(2),row(3)];
    await refresh();
    identity.resolve(await getUser());
    await turn();
    assert.deepEqual(writes,[]);
    assert.deepEqual(checked(),['message:9']);
    click(2,false,true);
    assert.deepEqual(checked(),['message:9','message:2']);

    // A fulfilled request can report a partial failure. Only authoritative
    // folder data confirms the changes. Do not select or send new arrivals.
    mark.click();
    await turn();
    assert.deepEqual(writes,[[['9',2],'Read']]);
    inbox=[row(7),row(9,true),row(8),row('2'),row(3)];
    patch.resolve({success:false,updatedIds:[9],failedIds:['2']});
    await turn();
    assert.match(feedback(),/Spróbuj ponownie/);
    assert.deepEqual(checked(),['message:9','message:2']);
    assert.match(mark.textContent,/\(1\)$/);
    assert.match(unmark.textContent,/\(1\)$/);
    assert.equal(writes.length,1);
    mark.click();
    await turn();
    assert.deepEqual(writes[1],[['2'],'Read']);

    // The write completes between the two folder responses. Neither stale
    // response may overwrite it, including a moved ID with a different type.
    const delayed=Promise.withResolvers();
    api.getInboxArchives=()=>delayed.promise;
    await refresh();
    patch.resolve();
    await turn();
    delayed.resolve(page([row(2)]));
    await turn();
    assert.deepEqual(checked(),[]);
    assert.match(bulk.textContent,/\(3\)$/);
    assert.equal(all('.mg-message').filter(el=>el.textContent.includes('· Przeczytana')).length,3);

    // Simulate a connection drop after a subset was committed. Re-read,
    // keep the selection and only retry the remaining IDs on a new click.
    api.getInboxArchives=getInboxArchives;
    click(0,true,true);
    click(2,true,true);
    mark.click();
    await turn();
    assert.deepEqual(writes[2],[[7,8],'Read']);
    inbox=[row(7,true),row(9,true),row(8),row('2',true),row(3)];
    patch.reject(Error('offline'));
    await turn();
    assert.equal(writes.length,3);
    assert.deepEqual(checked(),['message:7','message:9','message:8']);
    assert.match(feedback(),/Spróbuj ponownie/);
    mark.click();
    await turn();
    assert.deepEqual(writes[3],[[8],'Read']);
    inbox=[row(77)];
    await refresh();
    patch.reject(new t.w.DOMException('cancelled','AbortError'));
    await turn();
    assert.match(find('#mg-selection strong').textContent,/Zaznaczono: 3/);
    assert.match(feedback(),/Brak części/);
    assert(mark.disabled && unmark.disabled && bulk.disabled && card.disabled);
    clear.click();
    assert(!bulk.disabled);

    // An ignored abort must not let a late final page replace the index.
    const last=Promise.withResolvers();
    let controller;
    api.getInboxArchives=(_filters,_options,ctrl)=>{controller=ctrl;return last.promise;};
    await refresh();
    controller.abort();
    await turn();
    assert.match(status(),/Niepełny indeks/);
    last.resolve(page([row(100)]));
    await turn();
    assert.deepEqual(boxes().map(box=>box.value),['message:77']);
    assert(bulk.disabled && card.disabled);
    assert.equal(writes.length,4);

    // An abort after dispatch can still leave server-side changes.
    api.getInboxArchives=getInboxArchives;
    inbox=[row(81),row(82)];
    await refresh();
    bulk.click();
    await turn();
    assert.deepEqual(writes[4],[[81,82],'Read']);
    inbox=[row(81,true),row(82)];
    patch.reject(new t.w.DOMException('interrupted','AbortError'));
    await turn();
    assert.equal(writes.length,5);
    bulk.click();
    await turn();
    assert.deepEqual(writes[5],[[82],'Read']);
    inbox=[row(81,true),row(82,true)];
    patch.reject(Error('offline'));
    await turn();
    assert(bulk.disabled && card.disabled);
    assert.equal(all('.mg-message').filter(el=>el.textContent.includes('· Przeczytana')).length,2);
    assert.equal(writes.length,6);
  } finally { t.w.close(); }
  console.log('OK: unstable mail pages, cancellation, ownership races, partial writes and selection recovery');
};
