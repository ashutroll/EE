'use client';
import { useState } from 'react';
import { GROUPS } from './data';

export default function SelectScreen({ onSelect }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem 1rem',gap:'2rem',background:'radial-gradient(ellipse 80% 60% at 50% 30%,rgba(60,40,120,0.18) 0%,transparent 70%),var(--bg)',position:'relative',overflowY:'auto'}}>
      <div style={{position:'absolute',inset:0,pointerEvents:'none',backgroundImage:'linear-gradient(rgba(255,255,255,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.022) 1px,transparent 1px)',backgroundSize:'60px 60px'}}/>
      <div style={{textAlign:'center',animation:'card-appear 0.6s ease both'}}>
        <h1 style={{fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'clamp(1.8rem,6vw,3.4rem)',fontWeight:900,letterSpacing:'0.18em',background:'linear-gradient(135deg,#fff 30%,rgba(160,140,255,0.8) 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',animation:'title-glow 3s ease-in-out infinite'}}>
          元素<span style={{background:'linear-gradient(135deg,#9b8dff,#5cc8ff)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>進化</span>
        </h1>
        <p style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.7rem',color:'var(--muted)',letterSpacing:'0.35em',marginTop:'0.5rem'}}>ELEMENT EVOLUTION · v2.0</p>
      </div>
      <p style={{fontSize:'0.88rem',color:'var(--muted)'}}>選擇你的起始元素族群</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:'12px',width:'100%',maxWidth:'900px'}}>
        {GROUPS.map(g=>(
          <div key={g.id}
            onMouseEnter={()=>setHovered(g.id)} onMouseLeave={()=>setHovered(null)}
            onClick={()=>onSelect(g)}
            style={{background:hovered===g.id?`linear-gradient(135deg,${g.glow}0.12) 0%,${g.glow}0.05) 100%)`:'var(--surface)',border:`1px solid ${hovered===g.id?g.color+'55':'var(--border)'}`,borderRadius:'14px',padding:'1.2rem 1rem',cursor:'pointer',transition:'all 0.2s',transform:hovered===g.id?'translateY(-4px)':'none',position:'relative',overflow:'hidden'}}>
            <div style={{fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'2rem',fontWeight:700,color:g.color,lineHeight:1}}>{g.path[0].sym}</div>
            <div style={{marginTop:'8px'}}>
              <div style={{fontSize:'0.88rem',fontWeight:600,color:'var(--text)'}}>{g.name}</div>
              <div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.68rem',color:g.color,marginTop:'2px'}}>{g.role}</div>
            </div>
            <div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.6rem',color:'var(--muted)',marginTop:'6px',display:'flex',flexWrap:'wrap',gap:'2px'}}>
              {g.path.map((e,i)=><span key={e.sym}>{e.sym}{i<g.path.length-1&&<span style={{opacity:0.3}}> › </span>}</span>)}
            </div>
            <div style={{position:'absolute',bottom:0,left:0,right:0,height:'2px',background:hovered===g.id?`linear-gradient(90deg,transparent,${g.color},transparent)`:'transparent',transition:'background 0.3s'}}/>
          </div>
        ))}
      </div>
      <p style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.62rem',color:'var(--muted)',opacity:0.45}}>8 族群 · 39 種元素 · 無限波次</p>
    </div>
  );
}
