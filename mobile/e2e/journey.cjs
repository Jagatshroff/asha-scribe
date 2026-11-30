const { chromium } = require('playwright');
const S = process.argv[2] ?? '.'; let pass=0, fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
// Clerk asks for an email code on a new device; +clerk_test addresses accept 424242.
async function codeIfAsked(p){ await p.getByText(/Check your email|^Hello,/).first().waitFor({timeout:25000}); if(await p.getByText('Check your email').isVisible()){ await p.getByLabel('Code').fill('424242'); await p.getByRole('button',{name:'Continue'}).click(); } }
async function clerkApi(method,path,body){ const r=await fetch('https://api.clerk.com/v1'+path,{method,headers:{Authorization:'Bearer '+process.env.CLERK_SECRET_KEY,'Content-Type':'application/json'},body:body&&JSON.stringify(body)}); const d=await r.json().catch(()=>null); if(!r.ok) throw new Error(path+' '+r.status+' '+JSON.stringify(d&&d.errors)); return d; }

(async()=>{
 const b=await chromium.launch(); const ctx0=await b.newContext({viewport:{width:390,height:844}}); await ctx0.addInitScript(()=>localStorage.setItem('asha.introSeen','1')); const p=global.P=await ctx0.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8081/'); 
 await p.getByLabel('Email').fill('asha1+clerk_test@example.com');
 await p.getByLabel('Password').fill('demo-worker-pass');
 const srv=p.getByLabel(/server/i); if(await srv.count()) await srv.fill('http://localhost:3100');
 await p.getByRole('button',{name:/sign in/i}).click(); await codeIfAsked(p);
 await p.getByText(/^Hello,/).waitFor({timeout:15000}); ok(true,'worker signs in, sees home');
 await p.screenshot({path:S+'/m-home.png'});
 await p.getByRole('button',{name:'Record a visit'}).click();
 await p.getByText('Fill in the example (synthetic)').click();
 await p.getByRole('button',{name:'Continue to review'}).click();
 await p.getByLabel('Patient name').waitFor({timeout:15000});
 ok(await p.getByLabel('Patient name').inputValue()==='Lakshmi','extracted patient name');
 const save=p.getByRole('button',{name:'Save visit'});
 ok(await save.isDisabled(),'save disabled before confirmation');
 await p.screenshot({path:S+'/m-review.png',fullPage:true});
 await p.getByLabel('I have checked these details').click();
 const probs=await p.locator('text=/Choose a date for/').count();
 for(let i=0;i<probs;i++) await p.getByText('Save without a date').first().click();
 await save.click(); await p.waitForURL(/visit\//,{timeout:15000});
 await p.locator('[role=button]:visible',{hasText:'Mark done'}).first().waitFor({timeout:15000});
 ok(/visit\//.test(p.url()),'saved and opened visit '+p.url());
 await p.locator('[role=button]:visible',{hasText:'Mark done'}).first().click();
 await p.getByText('Task marked done.').waitFor(); ok(true,'mark done shows undo');
 await p.locator('[role=button]:visible',{hasText:'Undo'}).click();
 await p.locator('[role=button]:visible',{hasText:'Mark done'}).first().waitFor(); ok(true,'undo reopens task');
 await p.screenshot({path:S+'/m-visit.png',fullPage:true});
 await p.goto('http://localhost:8081/visits'); await p.getByLabel('Search by patient name').fill('Lakshmi');
 await p.getByText('Lakshmi').first().waitFor(); ok(true,'visit search');
 await p.goto('http://localhost:8081/follow-ups'); await p.getByRole('radio',{name:'All'}).click();
 await p.getByText(/^(Mark done|Reopen)$/).first().waitFor({timeout:10000}); ok(true,'follow-ups list'); await p.screenshot({path:S+'/m-followups.png',fullPage:true});
 await p.reload(); await p.getByText(/^(Mark done|Reopen)$/).first().waitFor({timeout:10000}); ok(true,'reload on a tab keeps the worker signed in');
 await ctx0.clearCookies(); await p.evaluate(()=>{ for (const k of Object.keys(localStorage)) if (k!=='asha.introSeen') localStorage.removeItem(k); }); await p.reload(); await p.getByLabel('Password').waitFor({timeout:10000}); ok(true,'signed-out reload goes to sign-in');
 // Account deletion, end to end, on a fresh synthetic Clerk user.
 const em=`del.${Date.now()}+clerk_test@example.com`;
 let delUser=null; for(let i=0;i<8&&!delUser;i++){ try{ delUser=await clerkApi('POST','/users',{email_address:[em],phone_number:['+1555555'+String(110+Math.floor(Math.random()*90)).padStart(4,'0')],first_name:'Delete',last_name:'Test (synthetic)',password:'delete-test-pass-1',skip_password_checks:true}); }catch(e){ if(!/phone_number|identifier_exists/.test(e.message)) throw e; } }
 await p.getByLabel('Email').fill(em); await p.getByLabel('Password').fill('delete-test-pass-1'); await p.getByRole('button',{name:/sign in/i}).click(); await codeIfAsked(p);
 await p.getByText(/^Hello,/).waitFor({timeout:20000}); ok(true,'new Clerk user gets a worker account on first sign-in');
 await p.goto('http://localhost:8081/account'); await p.getByRole('button',{name:'Delete my account'}).click();
 ok(await p.getByRole('button',{name:'Permanently delete account'}).isDisabled(),'delete stays disabled until DELETE is typed');
 await p.getByLabel('Type DELETE to confirm').fill('DELETE'); await p.getByRole('button',{name:'Permanently delete account'}).click();
 await p.getByLabel('Password').waitFor({timeout:20000}); ok(true,'deleted account returns to sign-in');
 const gone=await clerkApi('GET','/users?email_address='+encodeURIComponent(em)); ok(gone.length===0,'Clerk user deleted');
 await p.getByLabel('Email').fill(em); await p.getByLabel('Password').fill('delete-test-pass-1'); await p.getByRole('button',{name:/sign in/i}).click();
 await p.getByText(/couldn.t find your account|not found|incorrect|no account/i).first().waitFor({timeout:15000}); ok(true,'deleted account can no longer sign in');
 ok(errs.length===0,'no page errors '+errs.join('|'));
 await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail?1:0);
})().catch(async e=>{await global.P.screenshot({path:S+'/fail.png'});console.error(e.message.split('\n')[0]);process.exit(1)});
