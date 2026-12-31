// Optional offline MV3 smoke test. Supply an unpacked ZIP and Chrome for Testing.
// NODE_PATH=... CHROME=... node tests/moodle-browser.cjs /path/to/unpacked
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {X509Certificate,createHash}=require('node:crypto');
const fs=require('node:fs'),https=require('node:https'),path=require('node:path');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'bmg-'));
const ext=path.resolve(process.argv[2]);
const moodle='https://moodle2.e-wsb.pl';
let signedIn=true;
const paths=[];
async function run() {
  const key=path.join(root,'key.pem'),cert=path.join(root,'cert.pem');
  execFileSync('openssl',['req','-newkey','rsa:2048','-nodes','-x509','-days','1','-subj','/CN=localhost',
    '-addext','subjectAltName=DNS:meritogo.pl,DNS:moodle2.e-wsb.pl','-keyout',key,'-out',cert],{stdio:'ignore'});
  const publicKey=new X509Certificate(fs.readFileSync(cert)).publicKey.export({format:'der',type:'spki'});
  const pin=createHash('sha256').update(publicKey).digest('base64');
  const server=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},async(req,res)=>{
    if (req.headers.host==='meritogo.pl') {
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      return res.end(`<html lang="pl"><div id="__nuxt"><main><a href="/knowledge-base">KB</a><h1>Pulpit</h1></main></div>
        <script>document.querySelector('#__nuxt').__vue_app__={config:{globalProperties:{
          $user:{getUserData:async()=>({userId:1,activeContext:{id:5}})}
        }}};</script></html>`);
    }
    const route=req.url.split('?')[0];
    paths.push(route);
    if (req.headers.host!=='moodle2.e-wsb.pl') return res.writeHead(403).end();
    if (route==='/my/') return res.writeHead(302,{Location:'/my/courses.php'}).end();
    if (route==='/my/courses.php') {
      if (!signedIn) return res.writeHead(302,{Location:'https://sso.invalid/private'}).end();
      return res.end('<script>M.cfg = '+JSON.stringify({wwwroot:moodle,sesskey:'fakeKey',userId:42})+';</script>');
    }
    if (route!=='/lib/ajax/service.php') return res.writeHead(404).end();
    let body='';
    for await (const chunk of req) body+=chunk;
    const [{methodname,args}]=JSON.parse(body);
    const data=methodname.includes('course')?
      {courses:args.offset?[]:[{id:7,fullname:'DemoCourse'}],nextoffset:1}:{events:[]};
    res.end(JSON.stringify([{error:false,data}]));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const dest='127.0.0.1:'+server.address().port;
  let context;
  try {
    context=await chromium.launchPersistentContext('',{executablePath:process.env.CHROME,headless:true,
      ignoreDefaultArgs:['--disable-extensions'],args:['--no-proxy-server','--disable-background-networking',
        '--ignore-certificate-errors-spki-list='+pin,'--disable-extensions-except='+ext,'--load-extension='+ext,
        '--host-resolver-rules=MAP meritogo.pl '+dest+', MAP moodle2.e-wsb.pl '+dest+', MAP sso.invalid '+dest+', MAP * ~NOTFOUND']});
    context.setDefaultTimeout(8000);
    const page=await context.newPage();
    await page.goto('https://meritogo.pl/');
    await page.locator('#mg-consent button').first().click();
    const card=page.locator('[data-card=moodle]');
    await card.locator('[data-mg-moodle-enable]').click();
    await page.waitForFunction(()=>/Kursy:|Nie udało|logowanie/.test(document.querySelector('#mg-moodle-status').textContent));
    console.log(context.browser().version(),paths,await page.locator('#mg-moodle-status').textContent());
    assert.deepEqual(paths,['/my/courses.php',...Array(3).fill('/lib/ajax/service.php'),'/my/courses.php']);
    await card.locator('.mg-moodle-actions button').click();
    await page.locator('#mg-results').getByText('DemoCourse',{exact:false}).first().waitFor();
    const worker=context.serviceWorkers()[0];
    const storage=()=>worker.evaluate(()=>chrome.storage.local.get(null));
    const before=await storage();
    assert.match(before.moodlePair,/^[a-f0-9]{64}\.[a-f0-9]{64}$/);
    signedIn=false;
    await card.getByText('Odśwież Moodle',{exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#mg-moodle-status').textContent.includes('logowanie'));
    assert.deepEqual(paths.slice(5),['/my/courses.php']);
    assert.deepEqual(await storage(),before);
    assert.doesNotMatch(await page.locator('body').textContent(),/DemoCourse|fakeKey|sso.invalid/);
    console.log('OK: MV3 pairing, search, SSO refusal and stale result removal');
  } finally {
    await context?.close();
    server.closeAllConnections();
    server.close();
  }
}
run().finally(()=>fs.rmSync(root,{recursive:true,force:true})).catch(e=>{console.error(e);process.exitCode=1;});
