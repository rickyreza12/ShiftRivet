'use client';
import Link from 'next/link';
import {useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ArrowRight, ArrowLeftRight, ShieldCheck, GitBranch, CheckCircle2, Code2} from 'lucide-react';

export default function Landing(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const media=gsap.matchMedia();
   media.add('(prefers-reduced-motion: no-preference)',()=>{
     const ctx=gsap.context(()=>{
       gsap.from('.reveal',{y:24,opacity:0,duration:.8,stagger:.12,ease:'power3.out'});
       gsap.from('.preview-panel',{y:30,opacity:0,duration:1,delay:.2,ease:'power3.out'});
       gsap.to('.flow-dot',{x:92,duration:1.6,repeat:-1,yoyo:true,ease:'sine.inOut'});
     },root);
     return ()=>ctx.revert();
   });
   return ()=>media.revert();
 },[]);
 return <div className="marketing" ref={root}>
 <nav className="marketing-nav"><Link href="/" className="brand"><ArrowLeftRight size={20}/> Shift<span>Rivet</span></Link><div className="nav-links"><a href="#how">How it works</a><a href="#paths">Languages</a><Link href="/signin">Sign in</Link><Link className="cta small" href="/signup">Get started <ArrowRight size={16}/></Link></div></nav>
 <div className="hero"><div className="hero-copy"><div className="eyebrow reveal"><span className="live-dot"/> CODE MIGRATION / PORTFOLIO PREVIEW</div><h1 className="reveal">Different language.<br/> <em>Same behavior.</em></h1><p className="reveal">Move between programming languages with confidence. Compare translations, inspect real build evidence, and review changes before they ship.</p><div className="hero-actions reveal"><Link className="cta" href="/signup">Create your workspace <ArrowRight size={18}/></Link><Link className="secondary-cta" href="/signin">Sign in</Link></div><div className="hero-note reveal"><ShieldCheck size={16}/> Trusted fixtures only. No arbitrary code execution.</div></div>
 <div className="preview-panel"><div className="preview-top"><span>● ● ●</span><span>CONVERSION / 001</span><span className="ok">● VERIFIED</span></div><div className="preview-content"><div className="preview-code"><label>C# / SOURCE</label><pre>{'int Discount(int total)\n  => total >= 100 ? 10 : 0;'}</pre></div><div className="flow-line"><span className="flow-dot"/> <ArrowRight size={20}/></div><div className="preview-code"><label>JAVA / TARGET</label><pre>{'int discount(int total) {\n  return total >= 100 ? 10 : 0;\n}'}</pre></div><div className="preview-result"><CheckCircle2 size={23}/><div><b>Behavior preserved</b><small>5 of 5 trusted cases match</small></div></div></div></div></div>
 <div className="proof-strip"><span><b>03</b> migration paths</span><span><b>16</b> trusted test cases</span><span><b>01</b> intentional mismatch</span></div>
 <section className="marketing-section" id="how"><div className="eyebrow">THE WORKFLOW</div><h2>Translation is only the beginning.</h2><div className="feature-grid">{[{icon:Code2,title:'Compare',text:'Inspect bundled source and target code side by side.'},{icon:GitBranch,title:'Verify',text:'Compare identical inputs using saved GitHub Actions build results.'},{icon:ShieldCheck,title:'Review',text:'Approve passing conversions or request changes when behavior diverges.'}].map((f,i)=><article key={f.title}><f.icon size={26}/><small>0{i+1}</small><h3>{f.title}</h3><p>{f.text}</p></article>)}</div></section>
 <section className="marketing-section" id="paths"><div className="eyebrow">SUPPORTED PATHS</div><h2>Start with three routes.</h2><div className="path-grid">{[['C#','Java','C# example'],['Any language','Rust','Python example only'],['Any language','C++','JavaScript example only']].map(p=><article key={p[1]}><strong>{p[0]} <ArrowRight size={19}/> {p[1]}</strong><p>{p[2]}</p></article>)}</div><p className="scope-note">Current release uses bundled translations. General-purpose conversion is planned, not yet available.</p></section>
 <section className="final-cta"><h2>Make behavior the benchmark.</h2><Link className="cta" href="/signup">Start exploring <ArrowRight size={18}/></Link></section><footer className="marketing-footer"><Link href="/" className="brand">Shift<span>Rivet</span></Link><span>Portfolio preview · Built for migration integrity.</span><a href="https://github.com/rickyreza12/ShiftRivet">Source on GitHub ↗</a></footer></div>;
}
