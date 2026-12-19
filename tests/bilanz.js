require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.71.js')); const S=globalThis.TalSim;
let w=S.createWorld(+process.argv[3]||5); const T=w.tiles; w.wisent = 10; w.pops.wisent = 10;
w.skills={schneiden:3,bauen:3,erde:3,beobachten:5,deuten:3,lauschen:3}; w.takeWood=true;
let maxErr=0, neg=0, years=0, rnd=0.123; const R=()=>{rnd=(rnd*9301+49297)%233280/233280; return rnd;};
for(let st=0; st<240; st++){
  for(const a of S.ACTIONS){ const tiles=T.map((t,i)=>i).filter(i=>S.actionState(w,i,a).ok); if(tiles.length && R()<0.5){ S.applyAction(w,tiles[(R()*tiles.length)|0],a.id); } }
  if (w.season===1) { const hs=T.map((t,i)=>i).filter(i=>T[i].t==='hecke'); if(hs.length) S.plantHedge(w, T.map((t,i)=>i).find(i=>T[i].t==='acker'&&T[i].wood<0.4) ?? 0, ['schlehe','hasel']); }
  // zoom work
  for(let k=0;k<3;k++){ const i=(R()*140)|0; S.seeZoom(w,i); const cells=S.zoomCells(w,i); for(let c=0;c<cells.length;c++){ const opts=S.cellOptions(w,i,c); if(opts.length && R()<0.3){ const o=opts[(R()*opts.length)|0]; const arg=o.needs==='seed'?Object.keys(w.seeds).find(x=>w.seeds[x]>0):o.needs==='shrub'?'hasel':null; if(o.needs&&!arg) continue; S.cellAction(w,i,c,o.id,arg,'trotzdem'); } } }
  w.kraft=9; w.holz=Math.max(w.holz,0); if(R()<0.3) w.kompost=(w.kompost||0);
  const res=S.stepSeason(w);
  if(res.rec){ years++; const e=res.rec.nb.err; for(const k of ['N','P','K','C']) maxErr=Math.max(maxErr, Math.abs(e[k])); }
  for(const t of T) if(t.t!=='bach') for(const k of ['n','org','P','K']) if((t[k]||0)<-1e-12) neg++;
  for(const s of ['kompost','holz','vorrat']) for(const e of ['N','P','K']) if(S.lager(w)[s][e]<-1e-12) neg++;
}
console.log('Jahre',years,'max Bilanzfehler',maxErr.toExponential(2),'negative Vorräte',neg,'Lager',JSON.stringify(S.lager(w),(k,v)=>typeof v==='number'?+v.toFixed(3):v));
console.log('letztes Jahr', JSON.stringify(w.nBudget.detail.N.ab,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
