'use client';
import Link from 'next/link';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import gsap from 'gsap';
import {ArrowLeftRight,ArrowRight,Eye,EyeOff,ShieldCheck} from 'lucide-react';

export default function AuthForm({mode}:{mode:'signin'|'signup'}){
 const signup=mode==='signup';
 const router=useRouter();
 const ref=useRef<HTMLDivElement>(null);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [show,setShow]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const ctx=gsap.context(()=>gsap.from('.auth-card',{opacity:0,y:18,duration:.55,ease:'power2.out'}),ref);return ()=>ctx.revert()},[]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError('');
  try{
   const response=await fetch('/service/auth/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
   const body=await response.json();
   if(!response.ok)throw new Error(typeof body.detail==='string'?body.detail:'Check your email and password.');
   router.replace('/workspace');
  }catch(err){setError(err instanceof Error?err.message:'Could not connect. Try again.')}finally{setBusy(false)}
 }
 return <div className="auth-screen" ref={ref}><div className="auth-art"><Link href="/" className="brand"><ArrowLeftRight size={21}/> Shift<span>Rivet</span></Link><div><div className="eyebrow">MIGRATION INTEGRITY</div><h2>Move your code.<br/><em>Keep its meaning.</em></h2><p>One workspace for translations, build evidence, and review decisions.</p><div className="auth-art-line"><ShieldCheck size={20}/> Behavior-first engineering</div></div><small>SHIFTRIVET / PORTFOLIO PREVIEW</small></div><div className="auth-side"><Link href="/" className="back-link">← Back to home</Link><div className="auth-card"><div className="eyebrow">YOUR WORKSPACE</div><h1>{signup?'Create an account':'Welcome back'}</h1><p>{signup?'Start reviewing code migrations.':'Sign in to your ShiftRivet workspace.'}</p><form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" maxLength={254}/></label><label>Password<div className="password-field"><input type={show?'text':'password'} autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} required minLength={12} maxLength={128} placeholder="At least 12 characters"/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></label>{error&&<p role="alert" className="auth-error">{error}</p>}<button className="cta auth-submit" disabled={busy} type="submit">{busy?'Please wait…':signup?'Create account':'Sign in'} <ArrowRight size={18}/></button></form><p className="auth-switch">{signup?'Already have an account?':'New to ShiftRivet?'} <Link href={signup?'/signin':'/signup'}>{signup?'Sign in':'Create an account'}</Link></p><small>Demo accounts are not email-verified. Do not reuse a sensitive password.</small></div></div></div>;
}
