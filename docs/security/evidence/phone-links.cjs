const { chromium } = require('playwright'); const fs=require('fs');
const S=process.argv[2]; const items=JSON.parse(fs.readFileSync(S+'/ui-final.json')); const M='http://localhost:8081';
const PAGES={home:'/',visits:'/visits','follow-ups':'/follow-ups'};
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:390,height:844}}); const p=await c.newPage();
 await p.goto(M+'/login'); await p.getByLabel('Password').waitFor(); await p.getByLabel('Email').fill('asha1@demo.asha-scribe.test'); await p.getByLabel('Password').fill('demo-worker-pass'); const s=p.getByLabel(/server/i); if(await s.count()) await s.fill('http://localhost:3100'); await p.getByRole('button',{name:/sign in/i}).click(); await p.getByText(/^Hello,/).waitFor();
 let pass=0, fail=0;
 for (const it of items.filter(x=>x.app==='phone'&&x.kind==='link'&&x.role==='worker'&&PAGES[x.page])) {
   try { await p.goto(M+PAGES[it.page]); await p.getByRole('link').first().waitFor({timeout:15000}); await p.waitForTimeout(400);
     const link=p.getByRole('link',{name:it.name,exact:true}).nth(it.occurrence-1); await link.click();
     await p.waitForURL(/\/visit\//,{timeout:8000}); await p.getByText('Details',{exact:true}).waitFor({timeout:8000});
     const title=(await p.getByRole('heading').first().textContent().catch(()=>''))||''; 
     it.result='PASS'; it.evidence=`tapped: opened ${new URL(p.url()).pathname}`; pass++;
   } catch(e){ it.result='FAIL'; it.evidence='tap did not open the visit: '+e.message.split('\n')[0]; fail++; }
 }
 // privacy link before sign-in
 const it=items.find(x=>x.app==='phone'&&x.name==='Privacy policy'&&x.page==='login');
 const a=await (await b.newContext()).newPage(); await a.goto(M+'/login'); await a.getByLabel('Password').waitFor(); await a.getByLabel(/server/i).fill('http://localhost:3100');
 const [pop]=await Promise.all([a.context().waitForEvent('page',{timeout:8000}).catch(()=>null), a.getByRole('link',{name:'Privacy policy'}).click()]);
 if(pop){ await pop.waitForLoadState(); const ok=/\/privacy$/.test(new URL(pop.url()).pathname) && /privacy/i.test(await pop.textContent('body')); it.result=ok?'PASS':'FAIL'; it.evidence=`opened ${pop.url()}`; ok?pass++:fail++; } else { it.result='FAIL'; it.evidence='no page opened'; fail++; }
 fs.writeFileSync(S+'/ui-final.json',JSON.stringify(items,null,1)); console.log('phone links pass',pass,'fail',fail); await b.close(); })();
