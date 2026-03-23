'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ENEMY_TYPES } from './data';
import { PI2, h2, getShells, drawShell, drawNucleus, lerpColor, spawnPhotons, drawPhotons, createAtomState, tickAtom, renderAtom } from './atomEngine';

function drawBullet(ctx,b,group) {
  ctx.save();
  const c=group.color;
  switch(group.bulletStyle) {
    case 'fire':{const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.size*3);g.addColorStop(0,'#fff');g.addColorStop(0.25,'#ffd43b');g.addColorStop(0.65,c);g.addColorStop(1,c+'00');ctx.beginPath();ctx.arc(b.x,b.y,b.size*3,0,PI2);ctx.fillStyle=g;ctx.fill();break;}
    case 'ice':{ctx.translate(b.x,b.y);ctx.rotate(b.ang||0);ctx.beginPath();for(let i=0;i<6;i++){const a=(i/6)*PI2;i===0?ctx.moveTo(Math.cos(a)*b.size*2.2,Math.sin(a)*b.size*2.2):ctx.lineTo(Math.cos(a)*b.size*2.2,Math.sin(a)*b.size*2.2);}ctx.closePath();ctx.fillStyle=c+'cc';ctx.strokeStyle='#aaddff';ctx.lineWidth=0.8;ctx.shadowColor=c;ctx.shadowBlur=14;ctx.fill();ctx.stroke();break;}
    case 'plasma':{const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.size*3);g.addColorStop(0,'#fff8');g.addColorStop(0.4,c);g.addColorStop(1,c+'00');ctx.beginPath();ctx.arc(b.x,b.y,b.size*3,0,PI2);ctx.fillStyle=g;ctx.fill();ctx.beginPath();ctx.arc(b.x,b.y,b.size*1.4,0,PI2);ctx.strokeStyle=c+'bb';ctx.lineWidth=1;ctx.shadowColor=c;ctx.shadowBlur=8;ctx.stroke();break;}
    case 'acid':{ctx.beginPath();ctx.arc(b.x,b.y,b.size*1.8,0,PI2);ctx.fillStyle=c+'cc';ctx.shadowColor=c;ctx.shadowBlur=12;ctx.fill();ctx.beginPath();ctx.arc(b.x-b.size*0.5,b.y-b.size*0.5,b.size*0.5,0,PI2);ctx.fillStyle='#ffffff44';ctx.fill();break;}
    case 'neon':{for(let r=b.size*2.8;r>0;r-=b.size*0.9){ctx.beginPath();ctx.arc(b.x,b.y,r,0,PI2);ctx.strokeStyle=c+h2((r/(b.size*2.8))*255);ctx.lineWidth=1.5;ctx.shadowColor=c;ctx.shadowBlur=14;ctx.stroke();}ctx.beginPath();ctx.arc(b.x,b.y,b.size*0.5,0,PI2);ctx.fillStyle='#fff';ctx.shadowBlur=0;ctx.fill();break;}
    case 'diamond':{ctx.translate(b.x,b.y);ctx.rotate(b.ang||0);ctx.beginPath();ctx.moveTo(0,-b.size*2);ctx.lineTo(b.size*1.3,0);ctx.lineTo(0,b.size*2);ctx.lineTo(-b.size*1.3,0);ctx.closePath();ctx.fillStyle=c+'cc';ctx.strokeStyle='#ffffff88';ctx.lineWidth=0.8;ctx.shadowColor=c;ctx.shadowBlur=10;ctx.fill();ctx.stroke();break;}
    case 'shard':{ctx.translate(b.x,b.y);ctx.rotate(b.ang||0);ctx.beginPath();ctx.moveTo(0,-b.size*2.2);ctx.lineTo(b.size*0.7,b.size);ctx.lineTo(-b.size*0.7,b.size);ctx.closePath();ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=10;ctx.fill();break;}
    case 'crystal':{ctx.translate(b.x,b.y);ctx.rotate(b.ang||0);ctx.beginPath();ctx.moveTo(0,-b.size*2);ctx.lineTo(b.size*1.3,0);ctx.lineTo(0,b.size*2);ctx.lineTo(-b.size*1.3,0);ctx.closePath();ctx.fillStyle=c+'cc';ctx.strokeStyle='#ffffff88';ctx.lineWidth=0.8;ctx.shadowColor=c;ctx.shadowBlur=12;ctx.fill();ctx.stroke();break;}
    default:{const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.size*2.5);g.addColorStop(0,'#fff');g.addColorStop(0.4,c);g.addColorStop(1,c+'00');ctx.beginPath();ctx.arc(b.x,b.y,b.size*2.5,0,PI2);ctx.fillStyle=g;ctx.fill();}
  }
  ctx.shadowBlur=0;ctx.restore();
}

function drawSkillFX(ctx,fx) {
  ctx.save();ctx.globalAlpha=fx.alpha;
  const {x,y,color:c,progress:p}=fx;
  switch(fx.type){
    case 'explosion':{for(let i=0;i<(fx.rings||3);i++){const r=fx.radius*(0.3+i*0.35)*p;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'00');g.addColorStop(0.5,c+'99');g.addColorStop(1,c+'00');ctx.beginPath();ctx.arc(x,y,r,0,PI2);ctx.fillStyle=g;ctx.fill();}break;}
    case 'chain':{if(!fx.targets)break;fx.targets.forEach((t,i)=>{if(i<fx.targets.length-1){const n=fx.targets[i+1];ctx.beginPath();ctx.moveTo(t.x,t.y);ctx.lineTo(n.x,n.y);ctx.strokeStyle=c;ctx.lineWidth=3*fx.alpha;ctx.shadowColor=c;ctx.shadowBlur=20;ctx.setLineDash([8,4]);ctx.stroke();ctx.setLineDash([]);ctx.shadowBlur=0;}ctx.beginPath();ctx.arc(t.x,t.y,14*fx.alpha,0,PI2);ctx.fillStyle=c+'99';ctx.fill();});break;}
    case 'snipe':{ctx.beginPath();ctx.moveTo(fx.fx,fx.fy);ctx.lineTo(fx.tx,fx.ty);ctx.strokeStyle=c;ctx.lineWidth=4*fx.alpha;ctx.shadowColor=c;ctx.shadowBlur=30;ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(fx.tx,fx.ty,22*fx.alpha,0,PI2);ctx.fillStyle=c+'77';ctx.fill();break;}
    case 'freeze':{ctx.beginPath();ctx.arc(x,y,fx.radius*p,0,PI2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.shadowColor=c;ctx.shadowBlur=20;ctx.stroke();ctx.shadowBlur=0;for(let i=0;i<8;i++){const a=(i/8)*PI2,r=fx.radius*p*0.75;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.strokeStyle=c+'cc';ctx.lineWidth=1.5;ctx.stroke();}break;}
    case 'shield':{ctx.beginPath();ctx.arc(x,y,52+Math.sin(p*PI2*4)*5,0,PI2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.shadowColor=c;ctx.shadowBlur=25;ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(x,y,52,0,PI2);ctx.fillStyle=c+'18';ctx.fill();break;}
    case 'poison':{for(let i=0;i<7;i++){const a=(i/7)*PI2+p*2.5,r=70*p;ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,9*fx.alpha,0,PI2);ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;}break;}
    case 'radiate':{for(let r=20;r<=90;r+=22){ctx.beginPath();ctx.arc(x,y,r+Math.sin(p*12)*6,0,PI2);ctx.strokeStyle=c+h2((1-r/100)*255);ctx.lineWidth=2;ctx.shadowColor=c;ctx.shadowBlur=15;ctx.stroke();ctx.shadowBlur=0;}break;}
    case 'burn':{for(let i=0;i<10;i++){const a=(i/10)*PI2+p,r=55*p;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*12,y+Math.sin(a)*12);ctx.lineTo(x+Math.cos(a+0.25)*r,y+Math.sin(a+0.25)*r);ctx.strokeStyle=i%2===0?'#ff922b':'#ffd43b';ctx.lineWidth=2.5*fx.alpha;ctx.shadowColor='#ff922b';ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;}break;}
    case 'lightning':{const zap=(x1,y1,x2,y2,d)=>{if(d===0){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.shadowColor=c;ctx.shadowBlur=15;ctx.stroke();ctx.shadowBlur=0;return;}const mx=(x1+x2)/2+(Math.random()-0.5)*35,my=(y1+y2)/2+(Math.random()-0.5)*35;zap(x1,y1,mx,my,d-1);zap(mx,my,x2,y2,d-1);};if(fx.targets)fx.targets.forEach(t=>zap(x,y,t.x,t.y,2));break;}
    case 'stun':{for(let i=0;i<5;i++){const a=(i/5)*PI2+p*3.5,r=62*p;ctx.font=`${18*fx.alpha}px sans-serif`;ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',x+Math.cos(a)*r,y+Math.sin(a)*r);}break;}
    case 'flash':{ctx.fillStyle=`rgba(255,255,255,${fx.alpha*0.4})`;ctx.fillRect(0,0,fx.cw,fx.ch);break;}
    case 'slow':{for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(x,y,35*i*p,0,PI2);ctx.strokeStyle=c+'aa';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.stroke();ctx.setLineDash([]);}break;}
    case 'reset':{ctx.beginPath();ctx.arc(x,y,55,-PI2/2,-PI2/2+PI2*p);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.shadowColor=c;ctx.shadowBlur=20;ctx.stroke();ctx.shadowBlur=0;break;}
    default:{ctx.beginPath();ctx.arc(x,y,65*p,0,PI2);ctx.strokeStyle=c+'88';ctx.lineWidth=2;ctx.stroke();}
  }
  ctx.restore();
}

export default function GameScreen({ group, onBack }) {
  const canvasRef=useRef(null),arenaRef=useRef(null),stateRef=useRef(null),atomRef=useRef(null),rafRef=useRef(null);
  const floatNums=useRef([]),skillFXs=useRef([]),logsRef=useRef([]);
  const [uiState,setUiState]=useState(null);
  const [logs,setLogs]=useState([]);
  const [evoPopup,setEvoPopup]=useState(null);
  const [waveKey,setWaveKey]=useState(1);
  const [waveNum,setWaveNum]=useState(1);

  const addLog=useCallback((msg,type='')=>{
    const e={msg,type,id:Date.now()+Math.random()};
    logsRef.current=[e,...logsRef.current].slice(0,30);
    setLogs([...logsRef.current]);
  },[]);

  const spawnP=(G,x,y,color,n=12)=>{for(let i=0;i<n;i++){const a=(PI2*i)/n+Math.random()*0.4;G.particles.push({x,y,vx:Math.cos(a)*(1.5+Math.random()*3.5),vy:Math.sin(a)*(1.5+Math.random()*3.5),color,life:55+Math.random()*25,size:2+Math.random()*4});}};
  const floatText=(x,y,text,color)=>floatNums.current.push({x,y:y-5,text:String(text),color,life:65,vy:-1.4});
  const addFX=(type,props)=>skillFXs.current.push({type,...props,life:props.life||50,maxLife:props.life||50,progress:0,alpha:1});

  function spawnEnemy(G){
    const c=canvasRef.current;if(!c)return;
    const ws=1+(G.wave-1)*0.25;
    const ti=G.wave>4?Math.floor(Math.random()*ENEMY_TYPES.length):Math.floor(Math.random()*3);
    const t=ENEMY_TYPES[Math.min(ti,ENEMY_TYPES.length-1)];
    const side=Math.random()<0.5?0:c.clientWidth;
    G.enemies.push({id:Date.now()+Math.random(),name:t.name,hp:Math.floor(t.hp*ws),maxHp:Math.floor(t.hp*ws),color:t.color,size:t.size,speed:t.speed,reward:t.reward,type:t.type,x:side,y:60+Math.random()*(c.clientHeight-120),vx:side===0?t.speed:-t.speed,vy:0,stunned:0,frozen:0,burning:0,poisoned:0,ang:0});
  }

  function spawnWave(G){
    const n=Math.min(2+G.wave,8);
    for(let i=0;i<n;i++) setTimeout(()=>spawnEnemy(G),i*(550+Math.random()*350));
    setWaveKey(k=>k+1);setWaveNum(G.wave);
  }

  function killEnemy(G,e){
    G.electrons+=e.reward;G.kills++;
    addLog(`消滅 ${e.name}！+${e.reward} 電子`,'dmg');
    spawnP(G,e.x,e.y,e.color,16);
    G.enemies=G.enemies.filter(x=>x.id!==e.id);
    checkEvolution(G);
    if(G.enemies.length===0) setTimeout(()=>{G.wave++;spawnWave(G);},1800);
  }

  function checkEvolution(G){
    const path=G.group.path;
    if(G.levelIndex>=path.length-1)return;
    const next=path[G.levelIndex+1];
    if(G.electrons>=next.sn){
      const prev=path[G.levelIndex];
      G.levelIndex++;G.atk=Math.max(5,Math.floor(next.sn*0.6));
      if(!G.bankedSkills.find(s=>s.sym===prev.sym)) G.bankedSkills.push({...prev,color:group.color});
      addLog(`⬆ 進化！→ ${next.name} (${next.sym})`,'evo');
      setEvoPopup({sym:next.sym,name:next.name,color:group.color});
      const as=atomRef.current;
      if(as){as.fromColor=group.color;as.midN=as.outerN;as.midR=as.outerR;as.midOp=as.outerOp;as.phase=1;as.phaseT=0;}
      const c=canvasRef.current;if(c)spawnP(G,c.clientWidth/2,c.clientHeight/2,group.color,30);
      setTimeout(()=>setEvoPopup(null),1700);
    }
  }

  function shoot(G){
    const c=canvasRef.current;if(!G.enemies.length||!c)return;
    const px=c.clientWidth/2,py=c.clientHeight/2;
    let cl=null,md=Infinity;
    G.enemies.forEach(e=>{const d=Math.hypot(e.x-px,e.y-py);if(d<md){md=d;cl=e;}});
    if(!cl)return;
    const dx=cl.x-px,dy=cl.y-py,dist=Math.hypot(dx,dy);
    G.bullets.push({x:px,y:py,vx:(dx/dist)*6,vy:(dy/dist)*6,color:group.color,dmg:G.atk,size:5,life:140,ang:Math.atan2(dy,dx)});
  }

  function drawFrame(G){
    const c=canvasRef.current;if(!c)return;
    const ctx=c.getContext('2d');
    const dpr=window.devicePixelRatio||1;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const cw=c.clientWidth,ch=c.clientHeight,px=cw/2,py=ch/2,now=Date.now();
    const el=G.group.path[G.levelIndex];
    ctx.clearRect(0,0,cw,ch);
    const bg=ctx.createRadialGradient(px,py,0,px,py,Math.max(cw,ch)*0.7);
    bg.addColorStop(0,group.color+'0c');bg.addColorStop(1,'transparent');
    ctx.fillStyle=bg;ctx.fillRect(0,0,cw,ch);
    ctx.strokeStyle='rgba(255,255,255,0.018)';ctx.lineWidth=1;
    for(let x2=0;x2<cw;x2+=65){ctx.beginPath();ctx.moveTo(x2,0);ctx.lineTo(x2,ch);ctx.stroke();}
    for(let y2=0;y2<ch;y2+=65){ctx.beginPath();ctx.moveTo(0,y2);ctx.lineTo(cw,y2);ctx.stroke();}
    skillFXs.current.forEach(fx=>drawSkillFX(ctx,{...fx,cw,ch}));
    if(G.skillActive.shield>now||G.skillActive.invince>now){ctx.beginPath();ctx.arc(px,py,56+Math.sin(G.tick*0.12)*4,0,PI2);ctx.strokeStyle='#74b9ffcc';ctx.lineWidth=3;ctx.shadowColor='#74b9ff';ctx.shadowBlur=22;ctx.stroke();ctx.shadowBlur=0;}
    if(G.skillActive.radiate>now){ctx.beginPath();ctx.arc(px,py,88+Math.sin(G.tick*0.08)*12,0,PI2);ctx.strokeStyle='#ff5c5c55';ctx.lineWidth=2;ctx.shadowColor='#ff5c5c';ctx.shadowBlur=22;ctx.stroke();ctx.shadowBlur=0;}
    const as=atomRef.current;
    if(as){tickAtom(as,el,group.color,px,py);renderAtom(ctx,as,px,py,G.tick,group.color);}
    G.bullets.forEach(b=>{b.ang=(b.ang||0)+0.18;drawBullet(ctx,b,group);});
    G.enemies.forEach(e=>{
      ctx.beginPath();ctx.ellipse(e.x,e.y+e.size-2,e.size*0.75,e.size*0.28,0,0,PI2);ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fill();
      const eg=ctx.createRadialGradient(e.x-e.size*0.3,e.y-e.size*0.3,0,e.x,e.y,e.size);
      eg.addColorStop(0,e.frozen>0?'#cce8ff':'#ffffff28');eg.addColorStop(1,e.frozen>0?'#74b9ff88':e.color+'cc');
      ctx.beginPath();ctx.arc(e.x,e.y,e.size,0,PI2);ctx.fillStyle=eg;ctx.fill();
      ctx.strokeStyle=e.frozen>0?'#74b9ff':e.color;ctx.lineWidth=e.type==='boss'?2.5:1.5;ctx.shadowColor=e.color;ctx.shadowBlur=e.type==='boss'?18:8;ctx.stroke();ctx.shadowBlur=0;
      const bw=e.size*2.5,bx=e.x-bw/2,by=e.y-e.size-13;ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(bx,by,bw,5);
      const hp=e.hp/e.maxHp;ctx.fillStyle=hp>0.6?'#69db7c':hp>0.3?'#ffd43b':'#ff5c5c';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=5;ctx.fillRect(bx,by,bw*hp,5);ctx.shadowBlur=0;
      if(e.burning>0){ctx.beginPath();ctx.arc(e.x+e.size-4,e.y-e.size+5,3.5,0,PI2);ctx.fillStyle='#ff922b';ctx.shadowColor='#ff922b';ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;}
      if(e.poisoned>0){ctx.beginPath();ctx.arc(e.x+e.size-4,e.y-e.size+13,3.5,0,PI2);ctx.fillStyle='#63e6be';ctx.shadowColor='#63e6be';ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;}
      if(e.stunned>0){ctx.font='14px sans-serif';ctx.fillStyle='#ffd43b';ctx.textAlign='center';ctx.fillText('★',e.x,e.y-e.size-16);}
    });
    G.particles.forEach(p=>{ctx.globalAlpha=p.life/70;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,PI2);ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;});
    ctx.globalAlpha=1;
    floatNums.current.forEach(f=>{ctx.globalAlpha=f.life/65;ctx.fillStyle=f.color;ctx.shadowColor=f.color;ctx.shadowBlur=10;ctx.font='bold 14px "JetBrains Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(f.text,f.x,f.y);ctx.shadowBlur=0;});
    ctx.globalAlpha=1;
  }

  function snapshotUI(G,now){
    const el=G.group.path[G.levelIndex],next=G.group.path[G.levelIndex+1];
    const pct=next?Math.min(100,((G.electrons-el.sn)/(next.sn-el.sn))*100):100;
    const cdEnd=G.skillCooldowns[el.sym]||0;
    const banked=(G.bankedSkills||[]).map(s=>({...s,cdEnd:G.skillCooldowns[s.sym]||0,cdReady:(G.skillCooldowns[s.sym]||0)<=now,cdSecs:Math.ceil(Math.max(0,(G.skillCooldowns[s.sym]||0)-now)/1000)}));
    return{el,next,pct,electrons:G.electrons,atk:G.atk,kills:G.kills,wave:G.wave,levelIndex:G.levelIndex,path:G.group.path,cdPct:cdEnd>now?Math.min(100,(cdEnd-now)/el.cd*100):0,cdReady:cdEnd<=now,cdSecs:Math.ceil(Math.max(0,cdEnd-now)/1000),enemies:[...G.enemies].slice(0,4).map(e=>({...e})),banked};
  }

  function loop(G){
    G.tick++;const now=Date.now();
    const si=G.skillActive.speedBoost>now?170:510;
    if(now-G.lastShot>si&&G.enemies.length>0){shoot(G);G.lastShot=now;}
    G.bullets.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.life--;G.enemies.forEach(e=>{if(Math.hypot(b.x-e.x,b.y-e.y)<e.size+b.size){let d=b.dmg;if(e.debuffed)d=Math.floor(d*1.3);e.hp-=d;floatText(e.x,e.y-10,d,'#ff8fa3');b.life=0;if(e.hp<=0)killEnemy(G,e);}});});
    G.bullets=G.bullets.filter(b=>b.life>0);
    if(canvasRef.current){
      const cw=canvasRef.current.clientWidth,ch=canvasRef.current.clientHeight;
      G.enemies.forEach(e=>{e.ang+=0.025;if(e.frozen>0){e.frozen-=1/60;return;}if(e.stunned>0){e.stunned-=1/60;return;}const dx=cw/2-e.x,dy=ch/2-e.y,dist=Math.hypot(dx,dy);if(dist>e.size+25){e.vx=(dx/dist)*e.speed;e.vy=(dy/dist)*e.speed;e.x+=e.vx;e.y+=e.vy;}if(e.burning>0&&G.tick%60===0){e.hp-=G.atk;e.burning--;floatText(e.x,e.y,G.atk,'#ff922b');if(e.hp<=0)killEnemy(G,e);}if(e.poisoned>0&&G.tick%90===0){const d=Math.floor(G.atk*0.7);e.hp-=d;e.poisoned--;floatText(e.x,e.y,d,'#63e6be');if(e.hp<=0)killEnemy(G,e);}});
    }
    if(G.skillActive.radiate>now&&G.tick%60===0)G.enemies.forEach(e=>{const d=Math.floor(G.atk*1.5);e.hp-=d;floatText(e.x,e.y,d,'#ff5c5c');if(e.hp<=0)killEnemy(G,e);});
    G.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=0.91;p.vy*=0.91;p.life--;});
    G.particles=G.particles.filter(p=>p.life>0);
    floatNums.current.forEach(f=>{f.y+=f.vy;f.life--;});
    floatNums.current=floatNums.current.filter(f=>f.life>0);
    skillFXs.current.forEach(fx=>{fx.life--;fx.progress=1-fx.life/fx.maxLife;fx.alpha=Math.min(1,fx.life/(fx.maxLife*0.3));});
    skillFXs.current=skillFXs.current.filter(fx=>fx.life>0);
    drawFrame(G);
    if(G.tick%3===0)setUiState(snapshotUI(G,now));
    rafRef.current=requestAnimationFrame(()=>loop(G));
  }

  const execSkill=useCallback((el,G,isRecall=false)=>{
    const now=Date.now();
    if(G.skillCooldowns[el.sym]>now)return;
    G.skillCooldowns[el.sym]=now+el.cd;
    addLog(`${isRecall?'召回':''}技能：${el.skill}`,'skill');
    const c=canvasRef.current,cw=c?c.clientWidth:600,ch=c?c.clientHeight:400,px=cw/2,py=ch/2;
    const fc=el.fxColor||group.color,fb={x:px,y:py,color:fc,life:52,maxLife:52};
    if(isRecall){const as=atomRef.current;if(as&&!as.recalling&&as.phase===0){as.recalling=true;as.recallPhase=1;as.recallT=0;as.recallEl=el;}}
    const fns={
      skillBurst:()=>{G.skillActive.speedBoost=now+5000;floatText(px,py,'攻速↑','#67e8f9');addFX('lightning',{...fb,targets:G.enemies.slice(0,4).map(e=>({x:e.x,y:e.y}))});},
      skillAoe:()=>{G.enemies.forEach(e=>{const d=G.atk*3;e.hp-=d;floatText(e.x,e.y,d,'#ff8fa3');});G.enemies=G.enemies.filter(e=>e.hp>0);addFX('explosion',{...fb,radius:Math.min(cw,ch)*0.52,rings:5,life:58,maxLife:58});},
      skillChain:()=>{const tg=[...G.enemies].sort((a,b)=>a.hp-b.hp).slice(0,5);tg.forEach((e,i)=>setTimeout(()=>{const d=G.atk*4;e.hp-=d;if(e.hp<=0)killEnemy(G,e);floatText(e.x,e.y,d,'#a78bfa');},i*140));addFX('chain',{...fb,targets:tg.map(e=>({x:e.x,y:e.y}))});},
      skillSnipe:()=>{const e=G.enemies.reduce((a,b)=>a.hp>b.hp?a:b,G.enemies[0]);if(e){const d=G.atk*8;e.hp-=d;floatText(e.x,e.y,'!'+d,'#ffd43b');if(e.hp<=0)killEnemy(G,e);addFX('snipe',{...fb,fx:px,fy:py,tx:e.x,ty:e.y,life:36,maxLife:36});}},
      skillReset:()=>{Object.keys(G.skillCooldowns).forEach(k=>{G.skillCooldowns[k]=0;});floatText(px,py,'CD重置','#67e8f9');addFX('reset',{...fb,life:62,maxLife:62});},
      skillShield:()=>{G.skillActive.shield=now+4000;floatText(px,py,'護盾↑','#74b9ff');addFX('shield',{...fb});},
      skillBurn:()=>{G.enemies.forEach(e=>{e.burning=5;});floatText(px,py,'燃燒！','#ff922b');addFX('burn',{...fb,color:'#ff922b'});},
      skillArmor:()=>{G.skillActive.armorBoost=now+6000;floatText(px,py,'防禦↑','#74c0fc');addFX('shield',{...fb,color:'#74c0fc',life:72,maxLife:72});},
      skillBomb:()=>{const e=G.enemies[0];if(e){const d=G.atk*6;e.hp-=d;floatText(e.x,e.y,'💥'+d,'#ffa94d');if(e.hp<=0)killEnemy(G,e);addFX('explosion',{x:e.x,y:e.y,color:'#ff6b6b',radius:90,rings:4,life:48,maxLife:48});spawnP(G,e.x,e.y,'#ff6b6b',14);}},
      skillPierce:()=>{G.enemies.forEach(e=>{const d=G.atk*2;e.hp-=d;floatText(e.x,e.y,d,'#a9e34b');if(e.hp<=0)killEnemy(G,e);});addFX('snipe',{...fb,fx:0,fy:py,tx:cw,ty:py,color:'#a9e34b',life:32,maxLife:32});},
      skillPoison:()=>{G.enemies.forEach(e=>{e.poisoned=8;});floatText(px,py,'毒素！','#63e6be');addFX('poison',{...fb,color:'#63e6be',life:58,maxLife:58});},
      skillReflect:()=>{G.skillActive.reflect=now+5000;addFX('shield',{...fb,color:'#c8e87a',life:42,maxLife:42});},
      skillSlow:()=>{G.enemies.forEach(e=>{e.speed*=0.5;e.vx*=0.5;e.vy*=0.5;});floatText(px,py,'減速！','#74b9ff');addFX('slow',{...fb,life:58,maxLife:58});},
      skillFreeze:()=>{const e=G.enemies.reduce((a,b)=>a.hp>b.hp?a:b,G.enemies[0]);if(e){e.frozen=3;floatText(e.x,e.y,'冰凍','#74b9ff');addFX('freeze',{x:e.x,y:e.y,color:'#74b9ff',radius:65,life:52,maxLife:52});}},
      skillStun:()=>{G.enemies.forEach(e=>{e.stunned=2;});floatText(px,py,'麻痺！','#ffd43b');addFX('stun',{...fb,color:'#ffd43b',life:58,maxLife:58});},
      skillReveal:()=>{floatText(px,py,'偵測中','#63e6be');addFX('slow',{...fb,color:'#ff6b6b',life:42,maxLife:42});},
      skillDebuff:()=>{G.enemies.forEach(e=>{e.debuffed=true;});floatText(px,py,'腐蝕！',fc);addFX('poison',{...fb,life:52,maxLife:52});},
      skillBlind:()=>{G.enemies.forEach(e=>{e.blinded=3;});floatText(px,py,'致盲！',fc);addFX('flash',{...fb,cw,ch,life:22,maxLife:22});},
      skillCrit:()=>{const e=G.enemies[0];if(e){const d=G.atk*12;e.hp-=d;floatText(e.x,e.y,'CRIT! '+d,'#ff5c5c');if(e.hp<=0)killEnemy(G,e);addFX('explosion',{x:e.x,y:e.y,color:'#ff5c5c',radius:105,rings:5,life:48,maxLife:48});spawnP(G,e.x,e.y,'#ff5c5c',22);}},
      skillInvince:()=>{G.skillActive.invince=now+3000;floatText(px,py,'無敵！','#ffd43b');addFX('shield',{...fb,color:'#ffd43b',life:52,maxLife:52});},
      skillRadiate:()=>{G.skillActive.radiate=now+8000;floatText(px,py,'輻射開始','#ff5c5c');addFX('radiate',{...fb,life:60,maxLife:60});},
    };
    (fns[el.fn]||fns.skillAoe)();
  },[addLog,group]);

  const useMainSkill=useCallback(()=>{const G=stateRef.current;if(!G)return;execSkill(G.group.path[G.levelIndex],G,false);},[execSkill]);
  const useBankedSkill=useCallback((skill)=>{const G=stateRef.current;if(!G)return;const as=atomRef.current;if(as&&as.recalling)return;execSkill(skill,G,true);},[execSkill]);

  useEffect(()=>{
    const el0=group.path[0];
    atomRef.current=createAtomState(el0,group.color);
    const G={group,levelIndex:0,electrons:el0.sn,atk:Math.max(3,Math.floor(el0.sn*0.5)),kills:0,wave:1,enemies:[],bullets:[],particles:[],skillCooldowns:{},skillActive:{},bankedSkills:[],tick:0,lastShot:0};
    group.path.forEach(e=>{G.skillCooldowns[e.sym]=0;});
    stateRef.current=G;spawnWave(G);rafRef.current=requestAnimationFrame(()=>loop(G));
    return()=>cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  useEffect(()=>{
    const resize=()=>{
      const a=arenaRef.current,c=canvasRef.current;if(!a||!c)return;
      const dpr=window.devicePixelRatio||1;
      const w=a.clientWidth,h=a.clientHeight;
      if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
      c.style.width=w+'px';c.style.height=h+'px';
    };
    resize();
    window.addEventListener('resize',resize);
    window.addEventListener('orientationchange',()=>setTimeout(resize,150));
    return()=>{window.removeEventListener('resize',resize);window.removeEventListener('orientationchange',resize);};
  },[]);

  useEffect(()=>{
    const h=e=>{if(e.code==='Space'||e.key==='q'||e.key==='Q'){e.preventDefault();useMainSkill();}};
    window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);
  },[useMainSkill]);

  const {color,glow}=group;
  const ui=uiState;

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh',overflow:'hidden',background:'var(--bg)',WebkitUserSelect:'none',userSelect:'none'}}>
      <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:100,background:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)'}}/>
      {evoPopup&&<div style={{position:'fixed',inset:0,background:`${glow}0.14)`,pointerEvents:'none',zIndex:200,animation:'evo-flash 0.8s ease-out forwards'}}/>}
      {evoPopup&&<div style={{position:'fixed',top:'36%',left:'50%',fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'clamp(1rem,4vw,2rem)',fontWeight:900,color:evoPopup.color,pointerEvents:'none',zIndex:300,textAlign:'center',whiteSpace:'nowrap',textShadow:`0 0 40px ${evoPopup.color}`,animation:'evo-popup 1.5s ease-out forwards'}}>⬆ 進化 → {evoPopup.sym} {evoPopup.name}</div>}

      {ui&&(
        <div style={{flexShrink:0,background:'rgba(11,11,20,0.97)',borderBottom:'1px solid var(--border)',padding:'8px 14px',display:'flex',alignItems:'center',gap:'10px',zIndex:10}}>
          <button onClick={onBack} style={{background:'transparent',border:'1px solid var(--border)',borderRadius:'8px',padding:'4px 10px',color:'var(--muted)',fontFamily:'var(--font-mono),monospace',fontSize:'0.65rem',cursor:'pointer',flexShrink:0,WebkitTapHighlightColor:'transparent'}}>←</button>
          <div style={{fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'0.95rem',fontWeight:700,color,flexShrink:0}}>{ui.el.sym}</div>
          <div style={{fontSize:'0.75rem',color:'var(--muted)',flexShrink:0}}>{ui.el.name}</div>
          <div style={{flex:1,height:'5px',background:'var(--surface3)',borderRadius:'3px',overflow:'hidden',minWidth:0}}>
            <div style={{height:'100%',width:`${ui.pct}%`,background:`linear-gradient(90deg,${color}88,${color})`,borderRadius:'3px',boxShadow:`0 0 8px ${color}60`,transition:'width 0.3s ease'}}/>
          </div>
          {ui.next&&<div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.62rem',color:'var(--muted)',flexShrink:0}}>→{ui.next.sym}</div>}
          <div style={{display:'flex',alignItems:'center',gap:'5px',flexShrink:0}}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><polygon points="8,1 14.5,4.5 14.5,11.5 8,15 1.5,11.5 1.5,4.5" fill={color} opacity="0.9"/></svg>
            <span style={{fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'0.85rem',fontWeight:700,color}}>{ui.electrons}</span>
          </div>
          <div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.62rem',color:'var(--muted)',border:'1px solid var(--border)',borderRadius:'10px',padding:'2px 7px',flexShrink:0}}>W{ui.wave}</div>
        </div>
      )}

      <div ref={arenaRef} style={{flex:1,position:'relative',overflow:'hidden',background:'radial-gradient(ellipse at center,#0e0e1a 0%,var(--bg) 75%)'}}>
        <canvas ref={canvasRef} style={{display:'block',width:'100%',height:'100%',touchAction:'none'}}/>
        <div key={waveKey} style={{position:'absolute',top:'12px',left:'50%',background:'rgba(11,11,20,0.9)',border:'1px solid var(--border)',borderRadius:'20px',padding:'4px 16px',fontFamily:'var(--font-mono),monospace',fontSize:'0.68rem',color:'var(--muted)',letterSpacing:'0.15em',animation:'wave-in 0.5s ease-out'}}>WAVE {waveNum}</div>
      </div>

      {ui&&(
        <div style={{flexShrink:0,background:'rgba(11,11,20,0.98)',borderTop:'1px solid var(--border)',padding:'10px 12px',paddingBottom:'max(10px,env(safe-area-inset-bottom,10px))'}}>
          <div style={{display:'flex',gap:'6px',marginBottom:'8px'}}>
            {[['ATK',ui.atk],['擊殺',ui.kills]].map(([l,v])=>(
              <div key={l} style={{flex:1,background:'var(--surface2)',borderRadius:'8px',padding:'4px 8px',textAlign:'center'}}>
                <div style={{color:'var(--muted)',fontSize:'0.58rem',fontFamily:'var(--font-mono),monospace'}}>{l}</div>
                <div style={{color:'var(--text)',fontSize:'0.85rem',fontWeight:600,fontFamily:'var(--font-mono),monospace'}}>{v}</div>
              </div>
            ))}
            <div style={{flex:3,background:'var(--surface2)',borderRadius:'8px',padding:'6px 10px',display:'flex',alignItems:'center',gap:'8px',justifyContent:'center'}}>
              {ui.enemies.length>0?ui.enemies.map(e=>(
                <div key={e.id} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'2px'}}>
                  <div style={{width:`${8+e.size*0.2}px`,height:`${8+e.size*0.2}px`,borderRadius:'50%',background:e.color+'44',border:`1px solid ${e.color}88`}}/>
                  <div style={{width:'22px',height:'2px',background:'#333',borderRadius:'1px'}}>
                    <div style={{width:`${(e.hp/e.maxHp*100).toFixed(0)}%`,height:'100%',background:e.color,borderRadius:'1px'}}/>
                  </div>
                </div>
              )):<span style={{color:'var(--muted)',fontSize:'0.6rem',fontFamily:'var(--font-mono),monospace'}}>待機中</span>}
            </div>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <button onTouchStart={e=>{e.preventDefault();useMainSkill();}} onClick={useMainSkill} disabled={!ui.cdReady}
              style={{flex:3,background:ui.cdReady?`linear-gradient(135deg,${glow}0.18),${glow}0.08))`:'var(--surface2)',border:`1px solid ${ui.cdReady?color+'60':'var(--border)'}`,borderRadius:'12px',padding:'9px 12px',color:'var(--text)',cursor:ui.cdReady?'pointer':'not-allowed',opacity:ui.cdReady?1:0.5,position:'relative',overflow:'hidden',textAlign:'left',WebkitTapHighlightColor:'transparent'}}>
              <div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.52rem',color:ui.el.fxColor||color,position:'absolute',top:'6px',right:'8px',opacity:0.8}}>{ui.el.fxType}</div>
              <div style={{fontWeight:600,fontSize:'0.88rem'}}>{ui.el.skill}</div>
              <div style={{fontSize:'0.6rem',color:'var(--muted)',marginTop:'2px',fontFamily:'var(--font-mono),monospace'}}>{ui.el.skillDesc}</div>
              {!ui.cdReady&&<div style={{fontFamily:'var(--font-orbitron),Orbitron,monospace',fontSize:'1rem',fontWeight:700,color,marginTop:'3px',textShadow:`0 0 10px ${color}`}}>{ui.cdSecs}s</div>}
              {!ui.cdReady&&<div style={{position:'absolute',bottom:0,left:0,height:'3px',width:`${100-ui.cdPct}%`,background:`linear-gradient(90deg,${color}88,${color})`,boxShadow:`0 0 8px ${color}`}}/>}
              {ui.cdReady&&<div style={{position:'absolute',inset:0,borderRadius:'12px',background:`${glow}0.06)`,animation:'skill-pulse 2s ease-in-out infinite',pointerEvents:'none'}}/>}
            </button>
            {ui.banked.map(s=>(
              <button key={s.sym} onTouchStart={e=>{e.preventDefault();useBankedSkill(s);}} onClick={()=>useBankedSkill(s)} disabled={!s.cdReady}
                style={{flex:1,background:s.cdReady?`${glow}0.10)`:'var(--surface2)',border:`1px solid ${s.cdReady?color+'40':'var(--border)'}`,borderRadius:'12px',padding:'8px 6px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'3px',cursor:s.cdReady?'pointer':'not-allowed',opacity:s.cdReady?1:0.5,position:'relative',overflow:'hidden',WebkitTapHighlightColor:'transparent'}}>
                <div style={{fontFamily:'var(--font-orbitron),Orbitron,sans-serif',fontSize:'0.85rem',fontWeight:700,color}}>{s.sym}</div>
                <div style={{fontSize:'0.52rem',color:'var(--muted)',textAlign:'center',fontFamily:'var(--font-mono),monospace',lineHeight:1.3}}>{s.skill}</div>
                {!s.cdReady&&<div style={{fontFamily:'var(--font-mono),monospace',fontSize:'0.72rem',color}}>{s.cdSecs}s</div>}
                {!s.cdReady&&<div style={{position:'absolute',bottom:0,left:0,right:0,height:'2px',background:'var(--surface3)'}}>
                  <div style={{height:'100%',width:`${Math.max(0,100-Math.round(s.cdSecs/(s.cd/1000)*100))}%`,background:color,boxShadow:`0 0 6px ${color}`}}/>
                </div>}
              </button>
            ))}
          </div>
          <div style={{textAlign:'center',marginTop:'5px',fontFamily:'var(--font-mono),monospace',fontSize:'0.55rem',color:'var(--muted)',opacity:0.4}}>SPACE / Q 主技能</div>
        </div>
      )}
    </div>
  );
}
