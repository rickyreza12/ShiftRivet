'use client';
import {useEffect,useState} from 'react';
import type {Example,Verification,Review,Route} from '../../lib/types';
const API='/service';
async function request<T>(path:string,options?:RequestInit):Promise<T>{
 const r=await fetch(API+path,{...options,cache:'no-store',headers:{'Content-Type':'application/json',...options?.headers}});
 if(!r.ok){const body=await r.json().catch(()=>({}));throw new Error(body.detail||'Request failed');}
 return r.json();
}
export default function Home(){
 const [authorized,setAuthorized]=useState(false);
 useEffect(()=>{request<{email:string}>('/auth/me').then(()=>setAuthorized(true)).catch(()=>window.location.replace('/signin'))},[]);
 const [routes,setRoutes]=useState<Route[]>([]);
 const [examples,setExamples]=useState<Example[]>([]);
 const [chosen,setChosen]=useState('csharp-java');
 const [verification,setVerification]=useState<Verification|null>(null);
 const [reviews,setReviews]=useState<Review[]>([]);
 const [note,setNote]=useState('');
 const [message,setMessage]=useState('');
 const example=examples.find(e=>e.id===chosen);
 useEffect(()=>{if(!authorized)return;request<{routes:Route[],examples:Example[]}>('/examples').then(r=>{setRoutes(r.routes);setExamples(r.examples)}).catch(e=>setMessage(e.message))},[authorized]);
 useEffect(()=>{if(!authorized||!chosen)return;setVerification(null);setReviews([]);Promise.allSettled([request<Verification>('/examples/'+chosen+'/verification'),request<{reviews:Review[]}>('/reviews/'+chosen)]).then(([v,r])=>{if(v.status==='fulfilled')setVerification(v.value);if(r.status==='fulfilled')setReviews(r.value.reviews)})},[chosen,authorized]);
 async function decide(decision:'approved'|'changes_requested'){try{
 const saved=await request<Review>('/reviews',{method:'POST',body:JSON.stringify({example_id:chosen,decision,note})});
 setReviews(old=>[saved,...old]);setNote('');setMessage('Saved to Neon. Refresh to see persisted review.');
 }catch(error){setMessage(error instanceof Error?error.message:'Unable to save')}}
 const cases=verification?.cases.comparisons||[];
 if(!authorized)return <div className="auth-loading">Checking your session…</div>;
 return <div className="shell"><aside><div className="logo"><span>↔</span> shift<strong>rivet</strong>.</div><small>CODE MIGRATION LAB</small><h5>WORKSPACE</h5><p className="active">▣ Conversion workbench</p><p>✓ Behavior verification</p><h5>CONVERSION PATHS</h5>{routes.map(route=><button key={route.id} className={route.id===example?.route?'selected':''} onClick={()=>setChosen(examples.find(e=>e.route===route.id)?.id||'')}>◦ {route.label}</button>)}<div className="sidefoot">● Portfolio demonstration<br/><span>No submitted code execution</span></div></aside>
 <main><header>Workspace <span>/ Conversion workbench</span><a href="https://github.com/rickyreza12/ShiftRivet">GitHub ↗</a><button className="logout" onClick={async()=>{await request("/auth/signout",{method:"POST"});window.location.assign("/")}}>Sign out</button></header><div className="content"><div className="overline">THE MIGRATION WORKBENCH</div><h1>Convert code.<br/><em>Preserve behavior.</em></h1><p className="intro">Inspect cross-language translations, review build evidence, and record decisions with confidence.</p><div className="stats"><div>CONVERSION PATHS<strong>03</strong><span>Defined migration routes</span></div><div>WORKING EXAMPLES<strong>03</strong><span>Bundled fixtures</span></div><div>VERIFICATION MODEL<strong>Build-time</strong><span>Never runs submitted code</span></div></div>
 <section><div className="sectionhead"><div><small>01 / TRANSLATE</small><h2>Conversion workbench</h2><p>Choose a path and inspect a bundled example.</p></div><mark>EXAMPLE MODE</mark></div><div className="selectors"><label>CONVERSION PATH<select value={example?.route||''} onChange={e=>setChosen(examples.find(x=>x.route===e.target.value)?.id||'')}>{routes.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label><label>BUNDLED EXAMPLE<select value={chosen} onChange={e=>setChosen(e.target.value)}>{examples.filter(x=>x.route===example?.route).map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label></div><p className="hint">{example?.description}</p>{example&&<div className="editors"><article><div>SOURCE <span>{example.source_language}</span></div><pre>{example.source_code}</pre></article><article><div>TRANSLATED <span>{example.target_language}</span></div><pre>{example.target_code}</pre></article></div>}<p className="safety">✓ Checked-in examples only. Compilation and execution happen in GitHub Actions, not the deployed backend.</p></section>
 <section><div className="sectionhead"><div><small>02 / VERIFY</small><h2>Behavior verification</h2><p>Identical test inputs, compared outputs.</p></div><mark>GITHUB ACTIONS BUILD CHECK</mark></div>{verification?<><div className={'status '+verification.status}><strong>{verification.status==='passed'?'✓ Behavior preserved':'! Behavior mismatch detected'}</strong><span>{cases.filter(c=>c.passed).length} / {cases.length} cases match</span></div><table><thead><tr><th>INPUT</th><th>EXPECTED</th><th>ACTUAL</th><th>RESULT</th></tr></thead><tbody>{cases.map(c=><tr key={c.input} className={!c.passed?'mismatch':''}><td>{c.input}</td><td>{c.expected}</td><td>{c.actual}</td><td>{c.passed?'✓ Match':'! Mismatch'}</td></tr>)}</tbody></table><p className="hint">Saved build check · {new Date(verification.checked_at).toLocaleString()}</p></>:<div className="empty">No saved build evidence yet. GitHub Actions publishes it when configured.</div>}</section>
 <section><div className="sectionhead"><div><small>03 / REVIEW</small><h2>Review decision</h2><p>Approve passing conversions or request changes.</p></div></div><label className="notes">REVIEWER NOTES<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={2000} placeholder="Add context for your decision..."/></label><div className="actions"><button className="approve" disabled={verification?.status!=='passed'} onClick={()=>decide('approved')}>✓ Approve conversion</button><button disabled={!verification} onClick={()=>decide('changes_requested')}>Request changes →</button></div><p className="hint">{verification?.status==='failed'?'Approval blocked: verification failed':'Approval requires passing build evidence'}</p>{message&&<p role="status">{message}</p>}<h5>RECENT REVIEW HISTORY</h5>{reviews.length?reviews.map(r=><div className="review" key={r.id}><b>{r.decision==='approved'?'Approved':'Changes requested'}</b><span>{r.note||'No note'}</span><time>{new Date(r.created_at).toLocaleString()}</time></div>):<p className="hint">No reviews recorded yet.</p>}</section><footer>SHIFTRIVET · Migration integrity, made visible.</footer></div></main></div>;
}
