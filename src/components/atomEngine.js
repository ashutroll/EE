export const PI2 = Math.PI * 2;

export function h2(v) {
  return Math.floor(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
}

export function lerpColor(a, b, t) {
  const p = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const [ar,ag,ab]=p(a),[br,bg,bb]=p(b);
  return '#'+[ar+(br-ar)*t,ag+(bg-ag)*t,ab+(bb-ab)*t]
    .map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
}

const SHELL_TABLE = {
  3:[2,1],11:[8,1],19:[8,1],37:[8,1],55:[8,1],87:[8,1],
  4:[2,2],12:[8,2],20:[8,2],38:[8,2],56:[8,2],88:[8,2],
  5:[2,3],13:[8,3],31:[18,3],49:[18,3],81:[18,3],
  6:[2,4],14:[8,4],32:[18,4],50:[18,4],82:[18,4],
  7:[2,5],15:[8,5],33:[18,5],51:[18,5],83:[18,5],
  8:[2,6],16:[8,6],34:[18,6],52:[18,6],84:[18,6],
  9:[2,7],17:[8,7],35:[18,7],53:[18,7],85:[18,7],
  10:[2,8],18:[8,8],36:[18,8],54:[18,8],86:[18,8],
};

export function getShells(sn) {
  return SHELL_TABLE[sn] || [2,1];
}

export function drawShell(ctx,cx,cy,n,r,tick,color,opacity,speedMult) {
  if (n<0.1||r<2||opacity<0.02) return;
  const tilt=0.62, rY=tick*0.005;
  ctx.save();
  ctx.translate(cx,cy);ctx.rotate(rY);
  ctx.beginPath();
  for (let a=0;a<=PI2;a+=0.1) {
    const px=Math.cos(a)*r,py=Math.sin(a)*r*Math.cos(tilt);
    a===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
  }
  ctx.closePath();
  ctx.strokeStyle=color+h2(opacity*0.28*255);
  ctx.lineWidth=0.8;ctx.stroke();
  ctx.restore();
  const cnt=Math.min(Math.round(n),8);
  const asp=(PI2/(60*2))*speedMult;
  for (let i=0;i<cnt;i++) {
    const a=(i/cnt)*PI2+tick*asp;
    const ex=cx+Math.cos(rY)*Math.cos(a)*r-Math.sin(rY)*Math.sin(a)*r*Math.cos(tilt);
    const ey=cy+Math.sin(rY)*Math.cos(a)*r+Math.cos(rY)*Math.sin(a)*r*Math.cos(tilt);
    const depth=(Math.sin(a)*Math.sin(tilt)+1)/2;
    const vis=depth*opacity;
    if (vis<0.04) continue;
    for (let k=1;k<=10;k++) {
      const ta=a-k*0.04*speedMult;
      const tx=cx+Math.cos(rY)*Math.cos(ta)*r-Math.sin(rY)*Math.sin(ta)*r*Math.cos(tilt);
      const ty=cy+Math.sin(rY)*Math.cos(ta)*r+Math.cos(rY)*Math.sin(ta)*r*Math.cos(tilt);
      ctx.beginPath();ctx.arc(tx,ty,1.4*(1-k/11)*vis,0,PI2);
      ctx.fillStyle=color+h2((1-k/11)*vis*150);ctx.fill();
    }
    const eR=4+depth*3.5;
    const eg=ctx.createRadialGradient(ex,ey,0,ex,ey,eR*2.5);
    eg.addColorStop(0,'#ffffff');eg.addColorStop(0.3,color);eg.addColorStop(1,color+'00');
    ctx.globalAlpha=vis*0.9;
    ctx.beginPath();ctx.arc(ex,ey,eR*2.5,0,PI2);ctx.fillStyle=eg;ctx.fill();
    ctx.beginPath();ctx.arc(ex,ey,eR*0.45,0,PI2);ctx.fillStyle='#ffffff';ctx.fill();
    ctx.globalAlpha=1;
  }
}

export function drawNucleus(ctx,cx,cy,sym,color,glowMult=1) {
  const nr=15;
  const ng=ctx.createRadialGradient(cx-nr*0.35,cy-nr*0.35,0,cx,cy,nr*1.4);
  ng.addColorStop(0,'#ffffff');ng.addColorStop(0.2,color+'ff');
  ng.addColorStop(0.7,color+'bb');ng.addColorStop(1,color+'00');
  ctx.beginPath();ctx.arc(cx,cy,nr,0,PI2);ctx.fillStyle=ng;ctx.fill();
  const nog=ctx.createRadialGradient(cx,cy,nr*0.5,cx,cy,nr*2.6*glowMult);
  nog.addColorStop(0,color+h2(0.45*255));nog.addColorStop(1,color+'00');
  ctx.beginPath();ctx.arc(cx,cy,nr*2.6*glowMult,0,PI2);ctx.fillStyle=nog;ctx.fill();
  ctx.save();ctx.rotate(0);
  ctx.beginPath();ctx.arc(cx,cy,nr+5,0,Math.PI*1.6);
  ctx.strokeStyle=color+'70';ctx.lineWidth=1.5;
  ctx.shadowColor=color;ctx.shadowBlur=8*glowMult;ctx.stroke();ctx.shadowBlur=0;
  ctx.restore();
  ctx.fillStyle='rgba(255,255,255,0.97)';
  ctx.font='bold 15px Orbitron,monospace';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor=color;ctx.shadowBlur=10*glowMult;
  ctx.fillText(sym,cx,cy);ctx.shadowBlur=0;
}

export function spawnPhotons(arr,cx,cy,n,color,speed) {
  for (let i=0;i<n;i++) {
    const a=(i/n)*PI2+Math.random()*0.5;
    const s=speed*(0.7+Math.random()*0.6);
    arr.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:60+Math.random()*20,max:80,color});
  }
}
export function updatePhotons(arr) {
  arr.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=0.93;p.vy*=0.93;p.life--;});
  return arr.filter(p=>p.life>0);
}
export function drawPhotons(ctx,arr) {
  arr.forEach(p=>{
    ctx.globalAlpha=Math.max(0,p.life/p.max)*0.9;
    ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,PI2);
    ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=10;
    ctx.fill();ctx.shadowBlur=0;
  });
  ctx.globalAlpha=1;
}

export const EVO_PL=[0,50,60,40];
export const RECALL_PL=[0,40,55,45,55,35];

export function createAtomState(el,color) {
  const [inner,outer]=getShells(el.sn);
  return {
    innerN:inner,innerR:34,innerOp:0.28,
    outerN:outer,outerR:62,outerOp:1.0,
    sym:el.sym,color,transitionColor:color,
    phase:0,phaseT:0,photons:[],rings:[],
    midN:0,midR:62,midOp:0,newInnerN:0,newInnerOp:0,newOuterR:70,newOuterOp:0,
    burstR:0,burstOp:0,fromColor:color,
    recalling:false,recallEl:null,recallPhase:0,recallT:0,
  };
}

export function tickAtom(as,el,groupColor,cx,cy) {
  if (as.phase>0) {
    as.phaseT++;
    const p=Math.min(1,as.phaseT/EVO_PL[as.phase]);
    if (as.phase===1) { as.innerR=34*(1-p); as.innerOp=0.28*(1-p); }
    else if (as.phase===2) {
      as.midR=as.midR-(as.midR-34)*0.06;as.midOp=1.0-(1.0-0.28)*p;
      as.newInnerN=p*8;as.newInnerOp=p*0.28;as.newOuterR=70-8*p;as.newOuterOp=p;
      as.transitionColor=lerpColor(as.fromColor,groupColor,p);
    }
    else if (as.phase===3) { as.burstR=p*90;as.burstOp=1-p; }
    if (as.phaseT>=EVO_PL[as.phase]) {
      as.phaseT=0;as.phase++;
      if (as.phase===2) { as.midR=62;as.midOp=1.0;as.midN=1;as.newInnerN=0;as.newOuterOp=0; }
      if (as.phase===3) {
        const [ni,no]=getShells(el.sn);
        as.innerN=ni;as.innerR=34;as.innerOp=0.28;
        as.outerN=no;as.outerR=62;as.outerOp=1.0;
        as.sym=el.sym;as.color=groupColor;as.transitionColor=groupColor;
        spawnPhotons(as.photons,cx,cy,16,groupColor,4);
        spawnPhotons(as.photons,cx,cy,8,'#ffd43b',6);
      }
      if (as.phase>3) { as.phase=0;as.burstR=0;as.burstOp=0;as.midR=62;as.newInnerN=0;as.newOuterOp=0; }
    }
  }
  if (as.recalling&&as.recallEl) {
    as.recallT++;
    const p=Math.min(1,as.recallT/RECALL_PL[as.recallPhase]);
    const rc=as.recallEl.color||groupColor;
    if (as.recallPhase===1) { as.outerR=62-(62-34)*p; }
    else if (as.recallPhase===2) {
      as.innerN=8*(1-p);as.innerR=34+60*p;as.innerOp=0.28*(1-p);
      if (as.recallT%5===0){spawnPhotons(as.photons,cx,cy,4,'#ffd43b',3.5);spawnPhotons(as.photons,cx,cy,2,rc,5);}
      as.outerR=34+(50-34)*p;as.transitionColor=lerpColor(groupColor,rc,p);
      as.sym=p>0.5?as.recallEl.sym:el.sym;
    }
    else if (as.recallPhase===3) {
      if (as.recallT===1){spawnPhotons(as.photons,cx,cy,20,'#ffd43b',5);spawnPhotons(as.photons,cx,cy,10,rc,7);}
      if (as.recallT%12===0) as.rings.push({r:18,op:0.9});
      as.innerN=0;as.innerOp=0;as.outerR=50;as.sym=as.recallEl.sym;as.transitionColor=rc;
    }
    else if (as.recallPhase===4) {
      as.outerR=50+(62-50)*p;as.innerN=8*p;as.innerR=34;as.innerOp=0.28*p;
      as.transitionColor=lerpColor(rc,groupColor,p);as.sym=p>0.5?el.sym:as.recallEl.sym;
    }
    else if (as.recallPhase===5) {
      if (as.recallT===1) spawnPhotons(as.photons,cx,cy,12,groupColor,3.5);
      const [ni,no]=getShells(el.sn);
      as.innerN=ni;as.innerR=34;as.innerOp=0.28;as.outerN=no;as.outerR=62;as.outerOp=1.0;
      as.sym=el.sym;as.transitionColor=groupColor;
    }
    if (as.recallT>=RECALL_PL[as.recallPhase]) {
      as.recallT=0;as.recallPhase++;
      if (as.recallPhase===2) { as.outerR=34; }
      if (as.recallPhase===3) { as.rings=[]; }
      if (as.recallPhase>=6) {
        as.recalling=false;as.recallPhase=0;as.recallEl=null;
        const [ni,no]=getShells(el.sn);
        as.innerN=ni;as.innerR=34;as.innerOp=0.28;as.outerN=no;as.outerR=62;as.outerOp=1.0;
        as.sym=el.sym;as.transitionColor=groupColor;
      }
    }
  }
  as.photons=updatePhotons(as.photons);
  as.rings.forEach(r=>{r.r+=2.5;r.op-=0.04;});
  as.rings=as.rings.filter(r=>r.op>0);
}

export function renderAtom(ctx,as,cx,cy,tick,groupColor) {
  const c=as.transitionColor||as.color;
  const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,85);
  bg.addColorStop(0,c+'20');bg.addColorStop(1,'transparent');
  ctx.fillStyle=bg;ctx.fillRect(cx-90,cy-90,180,180);
  if (as.burstOp>0) {
    for (let i=0;i<3;i++) {
      ctx.beginPath();ctx.arc(cx,cy,(as.burstR||0)*(0.4+i*0.3),0,PI2);
      ctx.strokeStyle=c+h2((as.burstOp||0)*(0.7-i*0.2)*255);
      ctx.lineWidth=2.5;ctx.stroke();
    }
  }
  as.rings.forEach(r=>{
    ctx.beginPath();ctx.arc(cx,cy,r.r,0,PI2);
    ctx.strokeStyle='#ffd43b'+h2(r.op*180);ctx.lineWidth=1.8;ctx.stroke();
  });
  drawPhotons(ctx,as.photons);
  const ph=as.phase,rph=as.recallPhase;
  if (ph===0&&!as.recalling) {
    drawShell(ctx,cx,cy,as.innerN,as.innerR,tick,c,as.innerOp,2);
    drawShell(ctx,cx,cy,as.outerN,as.outerR,tick,c,as.outerOp,1);
  } else if (ph===1) {
    drawShell(ctx,cx,cy,as.innerN,as.innerR,tick,c,as.innerOp,2);
    drawShell(ctx,cx,cy,as.outerN,62,tick,c,as.outerOp,1);
  } else if (ph===2) {
    if (as.innerOp>0.01) drawShell(ctx,cx,cy,as.innerN,as.innerR,tick,c,as.innerOp,2);
    drawShell(ctx,cx,cy,as.midN||1,as.midR||62,tick,c,as.midOp||0.5,1.5);
    if (as.newInnerN>0) drawShell(ctx,cx,cy,as.newInnerN,34,tick,groupColor,as.newInnerOp,2);
    if (as.newOuterOp>0) drawShell(ctx,cx,cy,1,as.newOuterR||62,tick,groupColor,as.newOuterOp,1);
  } else if (ph===3) {
    drawShell(ctx,cx,cy,as.innerN,as.innerR,tick,c,as.innerOp,2);
    drawShell(ctx,cx,cy,as.outerN,as.outerR,tick,c,as.outerOp,1);
  } else if (as.recalling) {
    if (as.innerOp>0.01&&rph<3) drawShell(ctx,cx,cy,as.innerN,as.innerR,tick,c,as.innerOp,2);
    if (rph>=3&&rph<5) drawShell(ctx,cx,cy,as.innerN,34,tick,c,as.innerOp,2);
    drawShell(ctx,cx,cy,as.outerN||1,as.outerR,tick,c,as.outerOp,rph===3?1.8:1);
  }
  drawNucleus(ctx,cx,cy,as.sym,c,as.recallPhase===3?1.8:1);
}
