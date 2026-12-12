// Run node workers/math-league/build.cjs first. All accounts and sync traffic are synthetic.
const {DatabaseSync}=require('node:sqlite');
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.env.MATH_QA_SITE||'static');
const origin='https://worldcorner.xyz';
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('workers/math-league/schema.sql','utf8'));
const errors=[];
async function run(){
  const api=(await import('../workers/math-league/index.mjs')).default;
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  async function player(id,width){
    const p=await browser.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width,height:780}});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>errors.push(e.message));
    let state=null,version=0;
    const me={loggedIn:true,user:{id,email:id+'@example.invalid'}};
    const auth=async u=>u.endsWith('/me')?me:{ok:true,state,version};
    const env={
      AUTH:{fetch:async req=>Response.json(await auth(req.url))},
      DB:{prepare:q=>({bind:(...params)=>({
        first:()=>db.prepare(q).get(...params),all:()=>({results:db.prepare(q).all(...params)}),
        run:()=>db.prepare(q).run(...params)
      })})}
    };
    await p.route('**/*',async r=>{
      const req=r.request(),url=new URL(req.url()),u=url.pathname;
      if(url.origin===origin){
        const file=path.resolve(root,'.'+u+(u.endsWith('/')?'index.html':''));
        return file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
      }
      if(url.hostname!=='site.worldcorner.xyz')return r.abort();
      const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Headers':'content-type,authorization','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS'};
      if(req.method()==='OPTIONS')return r.fulfill({status:204,headers});
      if(u.startsWith('/api/math-league/')){
        const res=await api.fetch(new Request(req.url(),{method:req.method(),headers:{...req.headers(),origin},body:req.postData()}),env);
        return r.fulfill({status:res.status,json:await res.json(),headers});
      }
      if(u==='/api/user-auth/me'||u==='/api/user-sync/math'){
        if(req.method()==='PUT'){version++;state=req.postDataJSON().state;}
        return r.fulfill({json:await auth(u),headers});
      }
      return r.abort();
    });
    await p.goto(origin+'/math/');
    await p.waitForFunction(()=>WorldCornerAuth.getCurrentUser()?.id);
    await p.locator('[data-target=league]').tap();
    await p.getByText('加入真人榜',{exact:true}).tap();
    await p.locator('#league-list .is-me').waitFor();
    assert.equal(await p.locator('.ladder-step').count(),17);
    return p;
  }
  try{
    const a=await player('alpha',360), b=await player('beta',320);
    await a.evaluate(()=>{
      const s=MathStorage;
      for(const n of [10,11])s.completeLevel('adv_u'+n+'_boss',100,true,'adv_u'+n+'_badge');
    });
    await a.locator('[data-target=profile]').tap();
    await a.locator('details:has(> #outfit-options) > summary').first().tap();
    await a.locator('[data-outfit-id="master_matrix"]').tap();
    await a.locator('[data-outfit-id="path_matrix"]').tap();
    await a.waitForFunction(()=>MathStorage.get().outfit.skin.id==='path_matrix');
    await a.locator('[data-target=league]').tap();
    await a.locator('.is-me').getByText('线性代数大师').waitFor();
    assert.match(await a.locator('.is-me').innerText(),/100 分/);
    if(process.env.MATH_PREVIEW)await a.screenshot({path:path.join(process.env.MATH_PREVIEW,'weekly.png')});
    for(const p of [a,b])await p.locator('[data-board=friends]').tap();
    const code=await b.locator('.friend-own-code').innerText();
    const input=a.locator('#friend-entry');
    await input.tap();
    assert.equal(await input.getAttribute('inputmode'),'none');
    for(const k of '1AF')await a.locator('.friend-pad').getByText(k,{exact:true}).tap();
    await a.getByText('退格',{exact:true}).tap();
    assert.equal(await input.inputValue(),'1A');
    await a.locator('.friend-tools').getByText('清空',{exact:true}).tap();
    assert.equal(await input.inputValue(),'');
    if(process.env.MATH_PREVIEW)await a.screenshot({path:path.join(process.env.MATH_PREVIEW,'friend.png')});
    await input.fill('000000000000');
    await a.getByText('申请添加',{exact:true}).tap();
    await a.getByText(/好友码无效/).waitFor();
    assert.equal(await input.inputValue(),'000000000000');
    await input.fill('好友码： '+code.toLowerCase());
    assert.equal(await input.inputValue(),code);
    await input.focus();
    await a.setViewportSize({width:360,height:365});
    await a.waitForFunction(()=>{const r=document.querySelector('#friend-entry').getBoundingClientRect();return r.top>50&&r.bottom<innerHeight-70;});
    await a.setViewportSize({width:360,height:780});
    await a.getByText('申请添加',{exact:true}).tap();
    await a.getByText('撤回',{exact:true}).waitFor({state:'attached'});
    await b.getByText('刷新',{exact:true}).tap();
    await b.getByText('同意',{exact:true}).tap();
    await b.locator('#league-list .league-row').nth(1).waitFor();
    assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await b.locator('[data-board=all]').tap();
    await b.locator('.league-row').nth(1).waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS 320/360px: two isolated accounts, opt-in, weekly, earned title, skin, friend confirmation, total');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
