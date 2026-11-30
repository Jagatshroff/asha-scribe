const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2]; const W='http://localhost:3100', M='http://localhost:8081';
const ROLES_RE = /^\s*- (button|link|textbox|combobox|checkbox|radio|switch|tab|searchbox|slider|spinbutton|menuitem|option)\b(?: "([^"]*)")?(.*)$/;
const items = [];
async function webLogin(ctx, email, pw){ const p=await ctx.newPage(); await p.goto(W+'/login'); await p.getByLabel('Email').fill(email); await p.getByLabel('Password').fill(pw); await p.getByRole('button',{name:/sign in/i}).click(); await p.waitForLoadState('networkidle'); await p.close(); }
async function mobLogin(p, email, pw){ await p.goto(M+'/login'); await p.getByLabel('Password').waitFor(); await p.getByLabel('Email').fill(email); await p.getByLabel('Password').fill(pw); const s=p.getByLabel(/server/i); if(await s.count()) await s.fill(W); await p.getByRole('button',{name:/sign in/i}).click(); await p.getByText(/^Hello,/).waitFor({timeout:15000}); }
async function sweep(p, app, role, page, prep){
  try { if (prep) await prep(p); } catch(e){ items.push({app,role,page,kind:'page',name:'(page failed to load)',result:'FAIL',detail:e.message.split('\n')[0]}); return; }
  await p.waitForTimeout(700);
  const snap = await p.locator('body').ariaSnapshot();
  const seen = {};
  for (const line of snap.split('\n')) { const m = line.match(ROLES_RE); if (!m) continue;
    const kind=m[1], name=(m[2]??'').trim(), rest=m[3]??''; const k=kind+'|'+name; seen[k]=(seen[k]??0)+1; const nth=seen[k]-1;
    const loc = name ? p.getByRole(kind,{name,exact:true}).nth(nth) : p.getByRole(kind).filter({hasText:''}).nth(0);
    const it={app,role,page,kind,name: name||'(no accessible name)',occurrence:nth+1};
    try {
      it.disabled = /\[disabled\]/.test(rest) || (await loc.isDisabled().catch(()=>false));
      it.focusable = await loc.evaluate(e => (e.tabIndex >= 0) || e.matches('a[href],button,input,select,textarea')).catch(()=>null);
      if (kind==='link') { const href = await loc.getAttribute('href').catch(()=>null); it.href=href;
        if (href && !/^(mailto|tel):/.test(href)) { const u = new URL(href, p.url()); if (u.origin===new URL(W).origin) { const r = await p.context().request.get(u.href,{maxRedirects:5}); it.linkStatus=r.status(); it.linkLanded=new URL(r.url()).pathname; } else if (u.origin===new URL(M).origin){ it.linkStatus=200; it.linkLanded=u.pathname+' (client route)'; } else { it.linkStatus='external'; } }
      }
    } catch(e){ it.error=e.message.split('\n')[0]; }
    items.push(it);
  }
}
(async()=>{ const b=await chromium.launch();
 // ---- web app
 const anon=await b.newContext(); const pa=await anon.newPage();
 for (const pg of ['/login','/signup','/privacy']) await sweep(pa,'web','anonymous',pg,p=>p.goto(W+pg));
 const roles=[['worker','asha1@demo.asha-scribe.test','demo-worker-pass',['/dashboard','/visits','/visits/new','/visits/8b329d98-b754-4af8-946f-77d81f44829d','/visits/8b329d98-b754-4af8-946f-77d81f44829d/edit','/follow-ups','/summary','/profile']],
   ['supervisor','supervisor@demo.asha-scribe.test','demo-supervisor-pass',['/supervisor','/supervisor/3fea04ca-dcda-41c3-8527-53513a95377a','/profile']],
   ['admin','admin@demo.asha-scribe.test','demo-admin-pass',['/admin','/profile']]];
 for (const [role,e,pw,pages] of roles){ const c=await b.newContext({viewport:{width:1280,height:900}}); await webLogin(c,e,pw); const p=await c.newPage(); for(const pg of pages) await sweep(p,'web',role,pg,x=>x.goto(W+pg)); }
 { const c=await b.newContext(); await webLogin(c,'asha1@demo.asha-scribe.test','demo-worker-pass'); const p=await c.newPage();
   await sweep(p,'web','worker','/visits/new (review step)',async x=>{await x.goto(W+'/visits/new'); await x.click('text=Fill in the example (synthetic)'); await x.click('button:has-text("Continue to review")'); await x.waitForSelector('#patientName');}); }
 // ---- phone app (web build)
 const mc=await b.newContext({viewport:{width:390,height:844}}); const mp=await mc.newPage();
 await sweep(mp,'phone','anonymous','welcome',p=>p.goto(M+'/').then(()=>p.getByText('Welcome to ASHA Scribe').waitFor()));
 await sweep(mp,'phone','anonymous','onboarding',p=>p.getByRole('button',{name:'Next'}).click().then(()=>p.getByText('Step 1 of 3').waitFor()));
 await sweep(mp,'phone','anonymous','login',p=>p.goto(M+'/login').then(()=>p.getByLabel('Password').waitFor()));
 await mobLogin(mp,'asha1@demo.asha-scribe.test','demo-worker-pass');
 for (const [pg,path,wait] of [['home','/','Record a visit'],['record','/record','Continue to review'],['visits','/visits','Search by patient name'],['follow-ups','/follow-ups','Show'],['account','/account','Delete my account'],['visit detail','/visit/8b329d98-b754-4af8-946f-77d81f44829d','Follow-ups']])
   await sweep(mp,'phone','worker',pg,p=>p.goto(M+path).then(()=>p.getByText(wait).first().waitFor({timeout:15000})));
 await sweep(mp,'phone','worker','review',async p=>{await p.goto(M+'/record'); await p.getByText('Fill in the example (synthetic)').click(); await p.getByRole('button',{name:'Continue to review'}).click(); await p.getByLabel('Patient name').waitFor();});
 await sweep(mp,'phone','worker','account (delete confirm open)',async p=>{await p.goto(M+'/account'); await p.getByRole('button',{name:'Delete my account'}).click(); await p.getByLabel('Enter your password to confirm').waitFor();});
 const sc=await b.newContext({viewport:{width:390,height:844}}); const sp=await sc.newPage(); await mobLogin(sp,'supervisor@demo.asha-scribe.test','demo-supervisor-pass').catch(()=>{}); await sweep(sp,'phone','supervisor','not-a-worker screen',p=>p.getByText('Use the web app for this account').waitFor());
 fs.writeFileSync(OUT, JSON.stringify(items,null,1)); console.log('discovered', items.length); await b.close(); })();
