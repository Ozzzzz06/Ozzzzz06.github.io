(function(){
var BASE='https://cdn.jsdelivr.net/gh/watermoon7/durhack2026@f3cc9eca64ac36a941f56a1358596c4e12037a8c/';
var RAWB='https://raw.githubusercontent.com/watermoon7/durhack2026/f3cc9eca64ac36a941f56a1358596c4e12037a8c/';
var SCEN='backend/data/raw/scenarios/2020_covid_crash_rebound/';
var DATASETS=[
{id:'spy',ticker:'SPY',name:'S&P 500 ETF'},
{id:'tlt',ticker:'TLT',name:'20Y Treasury ETF'},
{id:'gld',ticker:'GLD',name:'Gold ETF'},
{id:'audusd',ticker:'AUDUSD=X',name:'Australian Dollar / US Dollar'},
{id:'ccl',ticker:'CCL',name:'Carnival'},
{id:'zm',ticker:'ZM',name:'Zoom'},
{id:'btc',ticker:'BTC-USD',name:'Bitcoin'}
];
var NB=64,BARS=16,BPB=4,BEAT=0.5,LOOP=NB*BEAT;
var KEY=[0,2,3,5,7,8,10],PENTA=[0,3,5,7,10],CHORD_LINE=[5,2,6,3,0,4];
var LEGATO=0.9,VFLOOR=0.3,TRIGGER=0.75,MIN_GAP=4,MAX_TIE=4,BASS_REP=3,SWING_W=0.8;
var LEAD_PAT=[[1.0],[0.5,0.5],[0.75,0.25],[0.25,0.25,0.25,0.25]];
var INSTRUMENTS=[
{id:'kick',role:'drum',root:24,oct:1,sub:[1,2],off:0},
{id:'snare',role:'drum',root:48,oct:1,sub:[1,2],off:0.5},
{id:'hihat',role:'drum',root:72,oct:1,sub:[2,4],off:0},
{id:'synth',role:'lead',root:60,oct:2},
{id:'bass',role:'bass',root:36,oct:2},
{id:'pad',role:'pad',root:36,oct:4},
{id:'guitar',role:'guitar',root:36,oct:4}
];
var INST={};INSTRUMENTS.forEach(function(i){INST[i.id]=i});

function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function pyRound(x){var f=Math.floor(x),d=x-f;if(d<0.5)return f;if(d>0.5)return f+1;return f%2===0?f:f+1}
function mod(a,n){return((a%n)+n)%n}
function median(a){var s=a.slice().sort(function(x,y){return x-y}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}

var CRC_T=(function(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0}return t})();
function crc32(s){var c=0xFFFFFFFF,i;for(i=0;i<s.length;i++)c=CRC_T[(c^s.charCodeAt(i))&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function PyRandom(seed){
  var N=624,M=397,mt=new Uint32Array(N),mti=N+1;
  function initGen(s){mt[0]=s>>>0;for(var i=1;i<N;i++){var p=mt[i-1]^(mt[i-1]>>>30);mt[i]=(Math.imul(1812433253,p)+i)>>>0}mti=N}
  function initArr(key){
    initGen(19650218);var i=1,j=0,k=Math.max(N,key.length),p;
    for(;k;k--){p=mt[i-1]^(mt[i-1]>>>30);mt[i]=((mt[i]^Math.imul(p,1664525))+key[j]+j)>>>0;i++;j++;if(i>=N){mt[0]=mt[N-1];i=1}if(j>=key.length)j=0}
    for(k=N-1;k;k--){p=mt[i-1]^(mt[i-1]>>>30);mt[i]=((mt[i]^Math.imul(p,1566083941))-i)>>>0;i++;if(i>=N){mt[0]=mt[N-1];i=1}}
    mt[0]=0x80000000;
  }
  function gen(){
    var y,kk;
    if(mti>=N){
      for(kk=0;kk<N-M;kk++){y=(mt[kk]&0x80000000)|(mt[kk+1]&0x7fffffff);mt[kk]=mt[kk+M]^(y>>>1)^((y&1)?0x9908b0df:0)}
      for(;kk<N-1;kk++){y=(mt[kk]&0x80000000)|(mt[kk+1]&0x7fffffff);mt[kk]=mt[kk+(M-N)]^(y>>>1)^((y&1)?0x9908b0df:0)}
      y=(mt[N-1]&0x80000000)|(mt[0]&0x7fffffff);mt[N-1]=mt[M-1]^(y>>>1)^((y&1)?0x9908b0df:0);mti=0;
    }
    y=mt[mti++];y^=y>>>11;y^=(y<<7)&0x9d2c5680;y^=(y<<15)&0xefc60000;y^=y>>>18;return y>>>0;
  }
  initArr([seed>>>0]);
  this.getrandbits=function(k){return gen()>>>(32-k)};
  this.choice=function(a){var n=a.length,k=n.toString(2).length,r=this.getrandbits(k);while(r>=n)r=this.getrandbits(k);return a[r]};
}
function stableRng(source,id){return new PyRandom(crc32(source+':'+id))}

function parseCSV(text){
  var lines=text.trim().split(/\r?\n/),h=lines[0].split(','),ix={},rows=[],i;
  h.forEach(function(n,j){ix[n.trim()]=j});
  for(i=1;i<lines.length;i++){var c=lines[i].split(',');if(c.length<h.length)continue;
    rows.push({date:c[ix.date],open:+c[ix.open],high:+c[ix.high],low:+c[ix.low],close:+c[ix.close],adj:+c[ix.adj_close],vol:+c[ix.volume]})}
  return rows;
}
function interp(x,ys){var n=ys.length,i=Math.min(Math.floor(x),n-2);if(i<0)i=0;var f=x-i;return ys[i]*(1-f)+ys[i+1]*f}
function stockToIR(source,rows){
  var n=rows.length,i,tx=[],logc=[],rng=[],vol=[];
  if(n<2||n>NB*2)throw new Error('unsupported length '+n);
  for(i=0;i<NB;i++)tx.push(i*(n-1)/(NB-1));
  rows.forEach(function(r){logc.push(Math.log(r.adj));rng.push((r.high-r.low)/r.close);vol.push(r.vol)});
  var lc=tx.map(function(x){return interp(x,logc)}),rg=tx.map(function(x){return interp(x,rng)}),vl=tx.map(function(x){return interp(x,vol)});
  var dates=tx.map(function(x){return rows[pyRound(x)].date});
  var trend=lc.map(function(x,k){var a=Math.max(0,k-4),s=0;for(var j=a;j<=k;j++)s+=lc[j];return s/(k-a+1)});
  var mv=median(vl),mn=Math.min.apply(null,lc),mx=Math.max.apply(null,lc);
  var level=lc.map(function(x){return mx===mn?0.5:(x-mn)/(mx-mn)});
  var sv=lc.map(function(x,k){return Math.round((x-trend[k])*1e9)/1e9});
  var swing=new Array(NB),idx=sv.map(function(x,k){return k}).sort(function(a,b){return sv[a]-sv[b]});
  if(sv.every(function(x){return x===sv[0]})){for(i=0;i<NB;i++)swing[i]=0.5}
  else{i=0;while(i<NB){var j2=i;while(j2+1<NB&&sv[idx[j2+1]]===sv[idx[i]])j2++;var avg=(i+j2)/2+1;for(var q=i;q<=j2;q++)swing[idx[q]]=(avg-1)/(NB-1);i=j2+1}}
  var beats=[];
  for(i=0;i<NB;i++){
    beats.push({date:dates[i],level:level[i],swing:swing[i],
      activity:Math.sqrt(clamp(rg[i]/0.09,0,1)),
      intensity:mv>0?clamp(vl[i]/mv/3,0,1):0.5});
  }
  var bars=[];
  for(var b=0;b<BARS;b++){var e=lc[b*BPB+BPB-1],s0=b===0?lc[0]:lc[(b-1)*BPB+BPB-1];bars.push({mood:clamp((e-s0)/0.06,-1,1)/2+0.5})}
  var peak=0,price=lc.map(function(x){return Math.exp(x)}),dd=price.map(function(p){peak=Math.max(peak,p);return p/peak-1});
  return{source:source,beats:beats,bars:bars,dd:dd};
}

function velOf(intensity){return pyRound(127*(VFLOOR+(1-VFLOOR)*intensity))}
function Note(s,d,m,v){return{s:s,d:d,m:m,v:v}}
function triadOf(deg){var r=KEY[deg%7],t=KEY[(deg+2)%7],f=KEY[(deg+4)%7];return{degree:deg,pcs:[r,t,f],minor:mod(t-r,12)===3}}
function chordForMood(m){return triadOf(CHORD_LINE[Math.min(Math.floor((1-m)*6),5)])}
function barChords(ir){return ir.bars.map(function(b){return chordForMood(b.mood)})}
function poolNotes(ch,low,high,strong){
  var allowed={},out=[],n;ch.pcs.forEach(function(p){allowed[p]=1});
  if(!strong)PENTA.forEach(function(p){allowed[p]=1});
  for(n=low;n<=high;n++)if(allowed[n%12])out.push(n);
  return out;
}
function nearestNote(pool,t){var best=pool[0],bd=Math.abs(best-t);for(var i=1;i<pool.length;i++){var d=Math.abs(pool[i]-t);if(d<bd||(d===bd&&pool[i]<best)){best=pool[i];bd=d}}return best}
function stepToward(pool,cur,target){
  var below=pool.filter(function(n){return n<cur}),above=pool.filter(function(n){return n>cur});
  if(target>cur&&above.length)return above[0];
  if(target<cur&&below.length)return below[below.length-1];
  if(above.length)return above[0];
  return below.length?below[below.length-1]:cur;
}
function neighbour(pool,p,up){
  var above=pool.filter(function(n){return n>p}),below=pool.filter(function(n){return n<p});
  if(up)return above.length?above[0]:below[below.length-1];
  return below.length?below[below.length-1]:above[0];
}
function ornamentBeats(ir){
  var chosen=[];
  ir.beats.forEach(function(b,i){var spaced=!chosen.length||i-chosen[chosen.length-1]>=MIN_GAP;if(b.activity>=TRIGGER&&spaced)chosen.push(i)});
  return chosen;
}
function sequence(beat,steps,vel){var out=[],start=beat;steps.forEach(function(st){out.push(Note(start,st[0]*LEGATO,st[1],vel));start+=st[0]});return out}
function leadOrnament(rng,beat,pitch,nextPitch,pool,vel){
  var kind=rng.choice(['grace','mordent','trill','run']),upper=neighbour(pool,pitch,true),steps,i;
  if(kind==='grace')steps=[[0.125,neighbour(pool,pitch,false)],[0.875,pitch]];
  else if(kind==='mordent')steps=[[0.125,pitch],[0.125,upper],[0.75,pitch]];
  else if(kind==='trill'){steps=[];for(i=0;i<8;i++)steps.push([0.125,i%2===0?pitch:upper])}
  else{steps=[];var cur=pitch;for(i=0;i<4;i++){steps.push([0.25,cur]);cur=stepToward(pool,cur,nextPitch)}}
  return sequence(beat,steps,vel);
}
function guitarOrnament(rng,beat,voicing,vel){
  var start=beat,end=beat+1;
  if(rng.choice(['roll','hammer'])==='roll'){
    var gap=1/voicing.length;
    return voicing.map(function(p,i){return Note(start+i*gap,end-(start+i*gap),p,vel)});
  }
  var top=voicing[voicing.length-1],allowed={},n,from=null;
  voicing.forEach(function(p){allowed[p%12]=1});PENTA.forEach(function(p){allowed[p]=1});
  for(n=top-1;n>top-12;n--)if(allowed[mod(n,12)]){from=n;break}
  var body=voicing.slice(0,-1).map(function(p){return Note(start,LEGATO,p,vel)});
  return body.concat([Note(start,0.125,from,vel),Note(start+0.125,(1-0.125)*LEGATO,top,vel)]);
}
function trimOverlaps(notes){
  var ordered=notes.slice().sort(function(a,b){return a.s-b.s||a.m-b.m}),next={},out=[],i;
  for(i=ordered.length-1;i>=0;i--){
    var n=ordered[i],f=next[n.m],end=n.s+n.d;
    if(f!==undefined&&end>f){if(f<=n.s)continue;n=Note(n.s,f-n.s,n.m,n.v)}
    next[n.m]=n.s;out.push(n);
  }
  out.reverse();return out;
}
function rootFrom(low,ch){return low+mod(ch.pcs[0]-low,12)}

function renderDrum(ir,ins){
  var scale=[],o,k,notes=[],i;
  for(o=0;o<ins.oct;o++)PENTA.forEach(function(p){scale.push(ins.root+12*o+p)});
  scale.push(ins.root+12*ins.oct);
  ir.beats.forEach(function(b,index){
    var midi=scale[pyRound(b.level*(scale.length-1))],slot=Math.min(Math.floor(b.activity*ins.sub.length),ins.sub.length-1),count=ins.sub[slot],vel=velOf(b.intensity),step=(1-ins.off)/count;
    for(k=0;k<count;k++)notes.push(Note(index+ins.off+k*step,step*LEGATO,midi,vel));
  });
  if(ins.id==='snare'){
    var busy={};ir.beats.forEach(function(b,i2){if(i2%BPB===BPB-1&&b.activity>=TRIGGER)busy[i2]=1});
    notes=notes.filter(function(n){return!busy[Math.floor(n.s)]});
    Object.keys(busy).map(Number).sort(function(a,b){return a-b}).forEach(function(ix){
      var v=velOf(ir.beats[ix].intensity);[47,45,43,41].forEach(function(t,kk){notes.push(Note(ix+kk*0.25,0.25*LEGATO,t,v))});
    });
  }else if(ins.id==='hihat'){
    for(var bar=0;bar<ir.bars.length;bar++){
      var prev=mod(bar-1,ir.bars.length),sum=0;
      for(i=0;i<BPB;i++)sum+=ir.beats[prev*BPB+i].activity;
      if(sum/BPB>=TRIGGER)notes.push(Note(bar*BPB,LEGATO,49,velOf(ir.beats[bar*BPB].intensity)));
    }
  }
  return notes.sort(function(a,b){return a.s-b.s||a.m-b.m});
}
function beatPools(ir,ins){
  var low=ins.root,high=ins.root+12*ins.oct,chords=barChords(ir);
  return ir.beats.map(function(b,i){return poolNotes(chords[Math.floor(i/BPB)],low,high,(i%BPB)===0||(i%BPB)===2)});
}
function renderLead(ir,ins){
  var low=ins.root,high=ins.root+12*ins.oct,n=ir.beats.length,i,j;
  var pools=beatPools(ir,ins),pitches=[];
  for(i=0;i<n;i++){
    var s=0,c=0;for(j=Math.max(0,i-2);j<=Math.min(n-1,i+2);j++){s+=ir.beats[j].level;c++}
    var pos=clamp(s/c+(ir.beats[i].swing-0.5)*SWING_W,0,1);
    pitches.push(nearestNote(pools[i],low+pos*(high-low)));
  }
  var orn={};ornamentBeats(ir).forEach(function(b){orn[b]=1});
  var rng=stableRng(ir.source,ins.id),held=[];
  ir.beats.forEach(function(beat,index){
    var pitch=pitches[index],vel=velOf(beat.intensity),nextP=pitches[(index+1)%n];
    if(orn[index]){leadOrnament(rng,index,pitch,nextP,pools[index],vel).forEach(function(x){held.push([x.s,x.d,x.m,x.v,1.0])});return}
    var pat=LEAD_PAT[Math.min(Math.floor(beat.activity*LEAD_PAT.length),LEAD_PAT.length-1)],last=held.length?held[held.length-1]:null;
    var tie=last&&pat.length===1&&pat[0]===1.0&&last[2]===pitch&&last[1]<MAX_TIE&&Math.abs(last[0]+last[1]-index)<1e-9;
    if(tie){last[1]+=1.0;return}
    var cur=pitch,start=index;
    pat.forEach(function(f){held.push([start,f,cur,vel,LEGATO]);start+=f;cur=stepToward(pools[index],cur,nextP)});
  });
  return held.map(function(h){return Note(h[0],h[1]*h[4],h[2],h[3])});
}
function chordCycle(ch,ins){var r=ins.root+mod(ch.pcs[0]-ins.root,12);return[r,r+7,r+12]}
function nextUp(cy,p){var i=cy.indexOf(p);if(i>=0)return cy[(i+1)%3];return cy[0]!==p?cy[0]:cy[1]}
function approachNote(nextRoot,ins){
  var n,below=null;
  for(n=nextRoot-1;n>nextRoot-3;n--)if(KEY.indexOf(mod(n,12))>=0){below=n;break}
  if(below!==null&&below>=ins.root)return below;
  for(n=nextRoot+1;n<nextRoot+3;n++)if(KEY.indexOf(mod(n,12))>=0)return n;
}
function renderBass(ir,ins){
  var chords=barChords(ir),held=[],run=0;
  ir.beats.forEach(function(beat,index){
    var bar=Math.floor(index/BPB),bib=index%BPB,vel=velOf(beat.intensity),cycle=chordCycle(chords[bar],ins),start=index;
    var pitch=bib===0?cycle[0]:cycle[Math.min(Math.floor(beat.swing*3),2)];
    var nextChord=chords[(bar+1)%chords.length],line;
    if(bib===BPB-1&&nextChord.degree!==chords[bar].degree){
      var step=approachNote(chordCycle(nextChord,ins)[0],ins);
      line=beat.activity>=0.5?[[0.5,pitch],[0.5,step]]:[[1.0,step]];
    }else if(beat.activity>=0.5)line=[[0.5,pitch],[0.5,nextUp(cycle,pitch)]];
    else line=[[1.0,pitch]];
    line.forEach(function(ln){
      var length=ln[0],wanted=ln[1],last=held.length?held[held.length-1]:null;
      if(last&&length===1.0&&beat.activity<0.25&&last[2]===wanted&&last[1]<MAX_TIE&&Math.abs(last[0]+last[1]-start)<1e-9){last[1]+=1.0;start+=length;return}
      var p=wanted;run=(last&&last[2]===p)?run+1:1;
      if(run>BASS_REP){p=nextUp(cycle,p);run=1}
      held.push([start,length,p,vel]);start+=length;
    });
  });
  return held.map(function(h){return Note(h[0],h[1]*LEGATO,h[2],h[3])});
}
function renderPad(ir,ins){
  var notes=[];
  barChords(ir).forEach(function(ch,bar){
    var beats=ir.beats.slice(bar*BPB,(bar+1)*BPB),ma=0,strikes,length,st,i;
    beats.forEach(function(b){ma+=b.activity});ma/=beats.length;
    strikes=ma<1/3?1:(ma<2/3?2:4);length=BPB/strikes;
    for(st=0;st<strikes;st++){
      var cov=beats.slice(st*length,(st+1)*length),mi=0;cov.forEach(function(b){mi+=b.intensity});
      var vel=velOf(mi/cov.length),start=bar*BPB+st*length,r=rootFrom(36,ch),third=ch.minor?3:4;
      [r,r+12,r+19,r+24,r+24+third].forEach(function(p){notes.push(Note(start,length*LEGATO,p,vel))});
    }
  });
  return notes.sort(function(a,b){return a.s-b.s||a.m-b.m});
}
function renderGuitar(ir,ins){
  var chords=barChords(ir),orn={},notes=[],end=ir.beats.length;
  ornamentBeats(ir).forEach(function(b){orn[b]=1});
  var rng=stableRng(ir.source,ins.id);
  function strum(start,ring,pitches,vel){pitches.forEach(function(p,i){notes.push(Note(start+i*0.04,ring*LEGATO,p,vel))})}
  ir.beats.forEach(function(beat,index){
    var ch=chords[Math.floor(index/BPB)],r=rootFrom(40,ch),voicing=[r,r+7,r+12],vel=velOf(beat.intensity);
    if(orn[index]){guitarOrnament(rng,index,voicing,vel).forEach(function(n){notes.push(n)});return}
    if(beat.activity<1/3){if(index%2===0)strum(index,2.0,voicing,vel);return}
    strum(index,1.0,voicing,vel);
    if(beat.activity>=2/3){strum(index+0.5,0.5,voicing.slice(-4).reverse(),Math.max(1,pyRound(vel*0.7)))}
  });
  var clipped=notes.map(function(n){return Note(n.s,Math.min(n.d,end-n.s),n.m,n.v)}).filter(function(n){return n.d>0});
  return trimOverlaps(clipped);
}
function renderNotes(ir,ins){
  if(ins.role==='drum')return renderDrum(ir,ins);
  if(ins.role==='lead')return renderLead(ir,ins);
  if(ins.role==='bass')return renderBass(ir,ins);
  if(ins.role==='pad')return renderPad(ir,ins);
  return renderGuitar(ir,ins);
}

if(typeof document==='undefined'){module.exports={crc32:crc32,PyRandom:PyRandom,stockToIR:stockToIR,renderNotes:renderNotes,INSTRUMENTS:INSTRUMENTS,parseCSV:parseCSV,pyRound:pyRound,chordForMood:chordForMood};return}

/* ---------- sounds: self-hosted by the project, loaded from its public repo ---------- */
var PRESET={
  kick:{kind:'drum',sample:'kick',vol:115,root:24},
  snare:{kind:'drum',sample:'snare-m',vol:110,root:48,acc:{47:'tom-hh',45:'tom-h',43:'tom-m',41:'tom-l'}},
  hihat:{kind:'drum',sample:'hhclosed',vol:95,root:72,acc:{49:'crash'}},
  synth:{kind:'sf',file:'acoustic_grand_piano',vol:127},
  bass:{kind:'sf',file:'electric_bass_pick',vol:95},
  pad:{kind:'sf',file:'rock_organ',vol:85},
  guitar:{kind:'sf',file:'distortion_guitar',vol:100}
};
var MIX={
  kick:{hp:0,lo:2,mid:0,hi:0,send:0.02,level:1},
  snare:{hp:120,lo:0,mid:0,hi:1,send:0.15,level:1},
  hihat:{hp:400,lo:0,mid:0,hi:1,send:0.08,level:0.64},
  synth:{hp:150,lo:-2,mid:0,hi:2,send:0.3,level:1},
  bass:{hp:0,lo:1,mid:-1,hi:-2,send:0.03,level:1.5},
  pad:{hp:90,lo:-2,mid:0,hi:0,send:0.25,level:1.4},
  guitar:{hp:120,lo:-3,mid:2,hi:0,send:0.1,level:0.8}
};
var DRUM_FILES=['kick','snare-m','hhclosed','crash','tom-hh','tom-h','tom-m','tom-l'];
var DRUM_DEPTH=0.25;

function get(path,buf){
  function ok(r){if(!r.ok)throw new Error(r.status);return buf?r.arrayBuffer():r.text()}
  return fetch(BASE+path).then(ok).catch(function(){return fetch(RAWB+path).then(ok)});
}
var AC=null,master=null,chains={},drumBufs=null,sfPromise={},sfSamples={},sfBuf={},voiceBuf=null,voiceLoading=null;
function ensureCtx(){
  if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)()}
  if(AC.state==='suspended')AC.resume();
}
function decode(ab){return new Promise(function(res,rej){var p=AC.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)})}
function nameToMidi(n){var m=/^([A-G])([b#]?)(-?\d+)$/.exec(n);if(!m)return null;var s={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='b'?-1:m[2]==='#'?1:0);return 12*(+m[3]+1)+s}
function b64ToBuf(d){var b=atob(d.slice(d.indexOf(',')+1)),n=b.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=b.charCodeAt(i);return u.buffer}
function loadSFText(file){
  if(!sfPromise[file])sfPromise[file]=get('frontend/public/soundfonts/'+file+'-mp3.js',false).then(function(t){
    var a=t.indexOf('{',t.lastIndexOf('MIDI.Soundfont.')),b=t.lastIndexOf('}'),src=t.slice(a,b+1),obj;
    try{obj=JSON.parse(src)}catch(e){obj=(new Function('return ('+src+')'))()}
    var map={};Object.keys(obj).forEach(function(k){var m=nameToMidi(k);if(m!==null)map[m]=obj[k]});
    sfSamples[file]=map;sfBuf[file]={};return map;
  });
  return sfPromise[file];
}
function nearestKey(map,m){var best=null,bd=1e9;Object.keys(map).forEach(function(k){var d=Math.abs(k-m);if(d<bd){bd=d;best=+k}});return best}
function loadSFNotes(file,midis){
  return loadSFText(file).then(function(map){
    var jobs=[];
    midis.forEach(function(m){
      if(sfBuf[file][m]&&typeof sfBuf[file][m].then!=='function')return;
      var key=map[m]!==undefined?m:nearestKey(map,m);
      if(sfBuf[file][m]===undefined)sfBuf[file][m]=decode(b64ToBuf(map[key])).then(function(b){sfBuf[file][m]=b;return b});
      jobs.push(sfBuf[file][m]);
    });
    return Promise.all(jobs);
  });
}
function loadDrums(){
  if(drumBufs)return Promise.resolve(drumBufs);
  var ext=(new Audio().canPlayType('audio/ogg; codecs="vorbis"'))?'ogg':'m4a',bufs={};
  drumBufs=Promise.all(DRUM_FILES.map(function(n){
    return get('frontend/public/drums/LM-2/'+n+'.'+ext,true).then(decode).then(function(b){bufs[n]=b});
  })).then(function(){drumBufs=bufs;return bufs});
  return drumBufs;
}
function loadVoice(){
  if(voiceBuf)return Promise.resolve(voiceBuf);
  if(!voiceLoading)voiceLoading=get('frontend/public/voice/2020_covid_crash_rebound.mp3',true).then(decode).then(function(b){voiceBuf=b;return b});
  return voiceLoading;
}
function makeImpulse(sec){
  var len=Math.floor(AC.sampleRate*sec),buf=AC.createBuffer(2,len,AC.sampleRate);
  for(var c=0;c<2;c++){var d=buf.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  return buf;
}
function buildGraph(){
  var bus=AC.createGain(),comp=AC.createDynamicsCompressor(),lim=AC.createDynamicsCompressor(),out=AC.createGain();
  comp.threshold.value=-18;comp.ratio.value=3;
  lim.threshold.value=-1;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.003;lim.release.value=0.1;
  out.gain.value=Math.pow(10,-2/20)*1.2;
  bus.connect(comp);comp.connect(lim);lim.connect(out);out.connect(AC.destination);
  var conv=AC.createConvolver();conv.buffer=makeImpulse(2.2);conv.connect(bus);
  chains={};
  INSTRUMENTS.forEach(function(ins){
    var m=MIX[ins.id],input=AC.createGain(),node=input;input.gain.value=m.level;
    function add(f){node.connect(f);node=f}
    if(m.hp>0){var hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=m.hp;add(hp)}
    var lo=AC.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=250;lo.gain.value=m.lo;add(lo);
    var mid=AC.createBiquadFilter();mid.type='peaking';mid.frequency.value=1000;mid.Q.value=0.8;mid.gain.value=m.mid;add(mid);
    var hi=AC.createBiquadFilter();hi.type='highshelf';hi.frequency.value=4000;hi.gain.value=m.hi;add(hi);
    node.connect(bus);
    var send=AC.createGain();send.gain.value=m.send;node.connect(send);send.connect(conv);
    chains[ins.id]=input;
  });
  master={bus:bus,out:out};
}
function playNote(id,n,t,dur){
  var P=PRESET[id],vel=n.v/127,s,g;
  if(!chains[id])return;
  if(P.kind==='drum'){
    if(!drumBufs||typeof drumBufs.then==='function')return;
    var acc=P.acc&&P.acc[n.m],b=drumBufs[acc||P.sample];
    if(!b)return;
    s=AC.createBufferSource();s.buffer=b;if(!acc)s.detune.value=(n.m-P.root)*DRUM_DEPTH*100;
    g=AC.createGain();g.gain.value=vel*(P.vol/127)*1.1;s.connect(g);g.connect(chains[id]);s.start(t);
  }else{
    var bufp=sfBuf[P.file]&&sfBuf[P.file][n.m];
    if(!bufp||typeof bufp.then==='function')return;
    s=AC.createBufferSource();s.buffer=bufp;
    var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=800*Math.pow(15,vel);
    g=AC.createGain();g.gain.setValueAtTime(vel*(P.vol/127)*1.1,t);g.gain.setTargetAtTime(0.0001,t+dur,0.1);
    s.connect(f);f.connect(g);g.connect(chains[id]);s.start(t);s.stop(t+dur+0.8);
  }
}

/* ---------- stage drawing: the project's own artwork, copied from its stage art ---------- */
var CHROME='#c9ced4',STAND='#9aa3ad',HEAD='#f4efe4';
function kickArt(){
  var lugs='',d;for(d=0;d<360;d+=45){var r=d*Math.PI/180;lugs+='<circle cx="'+(180+88*Math.cos(r)).toFixed(2)+'" cy="'+(280+88*Math.sin(r)).toFixed(2)+'" r="4"/>'}
  return '<path d="M108 340 L90 400 M252 340 L270 400" stroke="'+STAND+'" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="180" cy="280" r="94" fill="url(#mb-shell)"/><circle cx="180" cy="280" r="80" fill="'+HEAD+'" stroke="'+CHROME+'" stroke-width="4"/><circle cx="180" cy="280" r="26" fill="none" stroke="#e5ddcd" stroke-width="3"/><g fill="'+CHROME+'">'+lugs+'</g>';
}
function snareArt(){
  return '<g stroke="'+STAND+'" stroke-width="4" stroke-linecap="round" fill="none"><line x1="345" y1="268" x2="345" y2="400"/><path d="M345 372 L321 400 M345 372 L369 400"/></g><path d="M301 232 V266 A44 9 0 0 0 389 266 V232 Z" fill="url(#mb-shell)"/><path d="M301 263 A44 9 0 0 0 389 263 V267 A44 9 0 0 1 301 267 Z" fill="'+CHROME+'"/><ellipse cx="345" cy="232" rx="44" ry="9" fill="'+HEAD+'" stroke="'+CHROME+'" stroke-width="3"/>';
}
function hihatArt(){
  return '<g stroke="'+STAND+'" stroke-width="4" stroke-linecap="round" fill="none"><line x1="452" y1="160" x2="452" y2="400"/><path d="M452 372 L428 400 M452 372 L476 400"/></g><ellipse cx="452" cy="169" rx="46" ry="7" fill="url(#mb-brass)"/><ellipse cx="452" cy="160" rx="46" ry="7" fill="url(#mb-brass)" stroke="#a87b14" stroke-width="1"/><circle cx="452" cy="158" r="3" fill="#7a5a10"/>';
}
function octave(x){
  var w='',b='',i;
  for(i=0;i<7;i++)w+='<rect x="'+(x+35+i*25)+'" y="62" width="25" height="68" rx="2"/>';
  [17,43,92,117,142].forEach(function(dx){b+='<rect x="'+(x+35+dx)+'" y="62" width="15" height="40" rx="2"/>'});
  return '<g fill="#f7f6f2" stroke="#1d1f23" stroke-width="1.5">'+w+'</g><g fill="#111214">'+b+'</g>';
}
function synthArt(){
  var knobs=[[44,0],[74,45],[104,-50],[134,55],[164,-20]],k='';
  knobs.forEach(function(kn){var a=kn[1]*Math.PI/180;k+='<circle cx="'+kn[0]+'" cy="38" r="9" fill="#3a3d43"/><line x1="'+kn[0]+'" y1="38" x2="'+(kn[0]+7*Math.sin(a)).toFixed(2)+'" y2="'+(38-7*Math.cos(a)).toFixed(2)+'" stroke="#e9eef3" stroke-width="2" stroke-linecap="round"/>'});
  return '<g transform="translate(410 428) scale(0.905)"><rect x="0" y="10" width="18" height="130" rx="4" fill="#8a5632"/><rect x="402" y="10" width="18" height="130" rx="4" fill="#8a5632"/><rect x="16" y="14" width="388" height="122" rx="6" fill="#1d1f23"/>'+k+'<rect x="216" y="28" width="90" height="22" rx="3" fill="#0d0e10"/><circle cx="354" cy="39" r="6" fill="#e3a72f"/><circle cx="379" cy="39" r="6" fill="#3a3d43"/>'+octave(0)+octave(175)+'</g>';
}
function tuners(xs,ys,r){
  var s='';ys.forEach(function(y){s+='<line x1="'+xs[0]+'" y1="'+y+'" x2="'+xs[xs.length-1]+'" y2="'+y+'" stroke-width="3"/>';xs.forEach(function(x){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="none"/>'})});
  return '<g fill="'+CHROME+'" stroke="'+CHROME+'">'+s+'</g>';
}
function bassArt(){
  var fr='',st='';
  [98,119,139,158,176,193,209,224,238].forEach(function(y){fr+='<line x1="72" y1="'+y+'" x2="88" y2="'+y+'"/>'});
  [74,78,82,86].forEach(function(x){st+='<line x1="'+x+'" y1="22" x2="'+x+'" y2="378"/>'});
  return '<g transform="translate(980 50)">'+tuners([58,102],[30,52],5)+'<path d="M70 76 L65 22 C65 9 95 9 95 22 L90 76 Z" fill="#e6c487"/><path d="M80 240 C60 224 26 230 28 262 C30 290 48 300 42 320 C32 346 16 360 22 386 C30 412 62 414 80 408 C98 414 130 412 138 386 C144 360 128 346 118 320 C112 300 130 290 132 262 C134 230 100 224 80 240 Z" fill="url(#mb-sunburst)"/><rect x="70" y="72" width="20" height="178" fill="#e6c487"/><rect x="72" y="76" width="16" height="170" fill="#3b2416"/><g stroke="'+CHROME+'" stroke-width="1.2">'+fr+'</g><path d="M80 250 C66 244 48 250 50 270 C52 290 62 300 58 318 L102 318 C98 300 108 290 110 270 C112 250 94 244 80 250 Z" fill="'+HEAD+'"/><rect x="62" y="300" width="36" height="12" rx="4" fill="#1d1f23"/><rect x="62" y="374" width="36" height="12" rx="2" fill="'+CHROME+'"/><g stroke="#e9eef3" stroke-width="1">'+st+'</g></g>';
}
function padArt(){
  var f='',w='',b='',i;
  for(i=0;i<5;i++)f+='<rect x="'+(20+i*22)+'" y="20" width="4" height="30" rx="2" fill="#9fb3c8"/><rect x="'+(15+i*22)+'" y="'+(22+((i*7)%20))+'" width="14" height="7" rx="2" fill="#5aa9e6"/>';
  for(i=0;i<12;i++)w+='<rect x="'+(15+i*20)+'" y="60" width="20" height="48" rx="2"/>';
  [1,2,4,5,6,8,9,11].forEach(function(j){b+='<rect x="'+(15+j*20-6)+'" y="60" width="12" height="28" rx="2"/>'});
  return '<g transform="translate(530 250)"><rect x="4" y="6" width="262" height="108" rx="10" fill="#f3eee2"/><path d="M4 16 A10 10 0 0 1 14 6 H256 A10 10 0 0 1 266 16 Z" fill="#5aa9e6"/><rect x="4" y="6" width="262" height="108" rx="10" fill="none" stroke="#d8cfbd" stroke-width="2"/>'+f+'<rect x="145" y="22" width="110" height="26" rx="4" fill="#1d2b3a"/><path d="M151 40 Q165 26 179 36 T207 34 T249 30" stroke="#ffd23f" stroke-width="2" fill="none"/><g fill="#fbfaf6" stroke="#1d2b3a" stroke-width="1.2">'+w+'</g><g fill="#1d2b3a">'+b+'</g></g>';
}
function guitarArt(){
  var fr='',st='';
  [98,119,139,158,176,193,209,224,238,251,263].forEach(function(y){fr+='<line x1="70" y1="'+y+'" x2="90" y2="'+y+'"/>'});
  [72,75.2,78.4,81.6,84.8,88].forEach(function(x){st+='<line x1="'+x+'" y1="18" x2="'+x+'" y2="366"/>'});
  return '<g transform="translate(820 50)">'+tuners([57,103],[22,38,54],4.5)+'<path d="M68 76 L63 18 C63 6 97 6 97 18 L92 76 Z" fill="#8a5632"/><rect x="68" y="72" width="24" height="176" fill="#8a5632"/><path d="M80 236 C52 220 18 232 20 266 C22 296 42 304 36 324 C24 352 14 366 19 392 C26 416 60 418 80 414 C100 418 134 416 141 392 C146 366 136 352 124 324 C118 304 138 296 140 266 C142 232 108 220 80 236 Z" fill="#e2b77a" stroke="#a87444" stroke-width="3"/><circle cx="80" cy="296" r="22" fill="#e2b77a" stroke="#a87444" stroke-width="4"/><circle cx="80" cy="296" r="17" fill="#2a1a10"/><rect x="70" y="76" width="20" height="192" fill="#3b2416"/><g stroke="'+CHROME+'" stroke-width="1.2">'+fr+'</g><rect x="60" y="360" width="40" height="10" rx="3" fill="#3b2416"/><g stroke="#f4efe4" stroke-width="0.9">'+st+'</g></g>';
}
function voiceArt(){
  var g='';[440,448,456,464].forEach(function(y){g+='<line x1="207" y1="'+y+'" x2="233" y2="'+y+'"/>'});
  return '<g stroke="'+STAND+'" stroke-width="4" stroke-linecap="round" fill="none"><line x1="220" y1="508" x2="220" y2="552"/><path d="M220 552 L194 572 M220 552 L246 572 M220 552 L220 572"/></g><rect x="211" y="474" width="18" height="36" rx="6" fill="#2a2f36"/><rect x="204" y="428" width="32" height="48" rx="16" fill="'+CHROME+'"/><g stroke="'+STAND+'" stroke-width="1.5">'+g+'</g><rect x="208" y="472" width="24" height="6" rx="2" fill="'+STAND+'"/>';
}
var ART={kick:kickArt,snare:snareArt,hihat:hihatArt,synth:synthArt,bass:bassArt,pad:padArt,guitar:guitarArt};
var PLACE={
  kick:{o:{k:'c',cx:180,cy:280,r:104},tag:[180,158],zone:0},
  snare:{o:{k:'r',x:294,y:212,w:102,h:196,rx:22},tag:[345,190],zone:0},
  hihat:{o:{k:'r',x:402,y:136,w:100,h:272,rx:22},tag:[452,112],zone:0},
  synth:{o:{k:'r',x:402,y:430,w:396,h:136,rx:14},tag:[600,592],zone:1},
  bass:{o:{k:'r',x:990,y:44,w:140,h:432,rx:28},tag:[1060,500],zone:2},
  pad:{o:{k:'r',x:530,y:250,w:270,h:120,rx:14},tag:[665,228],zone:3},
  guitar:{o:{k:'r',x:830,y:44,w:140,h:432,rx:28},tag:[900,500],zone:4}
};
var POOLS=[[290,280,250,160],[600,498,230,95],[1060,262,120,232],[665,310,170,90],[900,262,110,232]];
function outlineEl(o,attrs){
  if(o.k==='c')return '<circle cx="'+o.cx+'" cy="'+o.cy+'" r="'+o.r+'" '+attrs+'/>';
  return '<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" rx="'+o.rx+'" '+attrs+'/>';
}
function buildStage(){
  var s='<svg viewBox="0 0 1200 620" role="group" aria-label="Stage" xmlns="http://www.w3.org/2000/svg">';
  s+='<defs><radialGradient id="mb-sunburst" cx="50%" cy="58%" r="58%"><stop offset="0%" stop-color="#f3c25a"/><stop offset="45%" stop-color="#d9822b"/><stop offset="80%" stop-color="#6e2c0e"/><stop offset="100%" stop-color="#1e0e06"/></radialGradient><linearGradient id="mb-brass" x1="0" x2="1"><stop offset="0%" stop-color="#a87b14"/><stop offset="50%" stop-color="#e8c55a"/><stop offset="100%" stop-color="#a87b14"/></linearGradient><linearGradient id="mb-shell" x1="0" x2="1"><stop offset="0%" stop-color="#6d1018"/><stop offset="50%" stop-color="#b3212c"/><stop offset="100%" stop-color="#6d1018"/></linearGradient><radialGradient id="mb-pool"><stop offset="0%" stop-color="#fff1b0"/><stop offset="70%" stop-color="#fff4c8" stop-opacity="0.7"/><stop offset="100%" stop-color="#fff4c8" stop-opacity="0"/></radialGradient></defs>';
  s+='<rect width="1200" height="620" fill="#14171c"/>';
  POOLS.forEach(function(p,i){s+='<ellipse id="pool'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" rx="'+p[2]+'" ry="'+p[3]+'" fill="url(#mb-pool)" opacity="0.12"/>'});
  s+='<g data-play="1" style="cursor:pointer"><circle id="playRing" cx="600" cy="80" r="42" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="263.9" stroke-dashoffset="263.9" transform="rotate(-90 600 80)"/><circle cx="600" cy="80" r="34" fill="#ffd23f"/><path id="playIcon" d="M592 66 L616 80 L592 94 Z" fill="#14171c"/></g>';
  Object.keys(PLACE).forEach(function(id){s+='<g id="art-'+id+'" class="sr-pc">'+ART[id]()+'</g>'});
  s+='<g id="art-voice" class="sr-pc">'+voiceArt()+'</g>';
  Object.keys(PLACE).forEach(function(id){
    var o=PLACE[id].o;
    s+=outlineEl(o,'id="out-'+id+'" data-piece="'+id+'" fill="transparent" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="6 6" style="pointer-events:all;cursor:pointer"');
  });
  s+='<rect id="out-voice" data-mic="1" x="156" y="420" width="128" height="160" rx="22" fill="transparent" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="6 6" style="pointer-events:all;cursor:pointer"/>';
  Object.keys(PLACE).forEach(function(id){
    var t=PLACE[id].tag;
    s+='<g id="tag-'+id+'" transform="translate('+(t[0]-70)+' '+(t[1]-15)+')" style="display:none"><rect width="140" height="30" rx="15" fill="#14171c" stroke="#ffd23f" stroke-width="2"/><text id="tt-'+id+'" x="14" y="20" fill="#f4efe4" font-family="ui-monospace,Menlo,monospace" font-size="14" font-weight="700"></text><polyline id="tp-'+id+'" fill="none" stroke="#ffd23f" stroke-width="1.6" points=""/><g data-clear="'+id+'" style="cursor:pointer"><circle cx="124" cy="15" r="9" fill="#2a2f36"/><path d="M120 11 L128 19 M128 11 L120 19" stroke="#f4efe4" stroke-width="2" stroke-linecap="round"/></g></g>';
  });
  s+='<g id="tag-voice" transform="translate(130 585)"><rect width="180" height="30" rx="15" fill="#14171c" stroke="rgba(255,255,255,0.3)" stroke-width="2"/><text id="tt-voice" x="90" y="20" text-anchor="middle" fill="#f4efe4" font-family="ui-monospace,Menlo,monospace" font-size="13">Sung track: off</text></g>';
  s+='</svg>';
  return s;
}

/* ---------- app ---------- */
var root=document.getElementById('srApp');
if(!root)return;
var tray=document.getElementById('srTray'),stageEl=document.getElementById('srStage'),statusEl=document.getElementById('srStatus'),playBtn=document.getElementById('srPlay'),mixBtn=document.getElementById('srMix'),clearBtn=document.getElementById('srClear');
stageEl.innerHTML=buildStage();
var IRS={},noteCache={},assign={},ready={},armed=null,running=false,t0=0,timer=null,raf=0,cursor={},vis=[],pulse={},voiceOn=false,voiceSrc=[],nextVoiceLoop=0,dataReady=false;
INSTRUMENTS.forEach(function(i){assign[i.id]=null;ready[i.id]=false;pulse[i.id]=-9});
function el(id){return document.getElementById(id)}
function status(msg){statusEl.textContent=msg}
function notesFor(ds,inst){
  var k=ds+':'+inst;
  if(!noteCache[k])noteCache[k]=renderNotes(IRS[ds],INST[inst]);
  return noteCache[k];
}
function dsName(id){return DATASETS.filter(function(x){return x.id===id})[0]}

function renderTag(id){
  var g=el('tag-'+id),ds=assign[id],out=el('out-'+id);
  if(!ds){g.style.display='none';out.setAttribute('stroke','rgba(255,255,255,0.22)');out.setAttribute('stroke-dasharray','6 6');return}
  var d=dsName(ds);g.style.display='';
  el('tt-'+id).textContent=d.id.toUpperCase();
  var ir=IRS[ds],pts=ir.beats.map(function(b,i){return(62+i*0.8).toFixed(1)+','+(24-b.level*16).toFixed(1)}).join(' ');
  el('tp-'+id).setAttribute('points',pts);
  out.setAttribute('stroke','#ffd23f');out.setAttribute('stroke-dasharray','');
}
function prepare(id,ds){
  ensureCtx();
  if(!master)buildGraph();
  var P=PRESET[id],notes=notesFor(ds,id),job;
  status('Loading the project\'s '+(P.kind==='drum'?'LinnDrum samples':P.file.replace(/_/g,' ')+' sounds')+'...');
  if(P.kind==='drum')job=loadDrums();
  else{var set={};notes.forEach(function(n){set[n.m]=1});job=loadSFNotes(P.file,Object.keys(set).map(Number))}
  return job.then(function(){if(assign[id]===ds){ready[id]=true;resync(id)}status('')},function(){status('Could not load some of the project\'s sounds. Check your connection and try again.')});
}
function setPiece(id,ds){
  assign[id]=ds;ready[id]=false;renderTag(id);
  if(ds)prepare(id,ds);else{vis=vis.filter(function(e){return e.id!==id})}
}
function resync(id){
  if(!running||!assign[id])return;
  var notes=notesFor(assign[id],id),now=AC.currentTime,pos=((now+0.05-t0)%LOOP+LOOP)%LOOP/BEAT,loop=Math.floor((now+0.05-t0)/LOOP),i=0;
  while(i<notes.length&&notes[i].s<pos)i++;
  if(i>=notes.length){i=0;loop++}
  cursor[id]={i:i,loop:loop};
}
function sched(){
  var horizon=AC.currentTime+0.25;
  INSTRUMENTS.forEach(function(ins){
    var id=ins.id,ds=assign[id];
    if(!ds||!ready[id]||!cursor[id])return;
    var notes=notesFor(ds,id),c=cursor[id],guard=0;
    while(guard++<400){
      var n=notes[c.i],at=t0+c.loop*LOOP+n.s*BEAT;
      if(at>=horizon)break;
      if(at>=AC.currentTime-0.02){playNote(id,n,Math.max(at,AC.currentTime),n.d*BEAT);vis.push({t:at,id:id,v:n.v/127})}
      c.i++;if(c.i>=notes.length){c.i=0;c.loop++}
    }
  });
  while(voiceOn&&voiceBuf&&t0+nextVoiceLoop*LOOP<horizon){startVoice(t0+nextVoiceLoop*LOOP,0);nextVoiceLoop++}
  vis.sort(function(a,b){return a.t-b.t});
}
function startVoice(at,offset){
  var s=AC.createBufferSource(),g=AC.createGain();
  s.buffer=voiceBuf;g.gain.value=Math.pow(10,-6/20);s.connect(g);g.connect(AC.destination);
  s.start(Math.max(at,AC.currentTime),offset);voiceSrc.push(s);
  s.onended=function(){voiceSrc=voiceSrc.filter(function(x){return x!==s})};
}
function stopVoice(){voiceSrc.forEach(function(s){try{s.stop()}catch(e){}});voiceSrc=[]}
function toggleVoice(){
  ensureCtx();
  voiceOn=!voiceOn;
  var tv=el('tt-voice'),ov=el('out-voice');
  tv.textContent=voiceOn?'Sung track: Market Rollercoaster':'Sung track: off';
  ov.setAttribute('stroke',voiceOn?'#ffd23f':'rgba(255,255,255,0.22)');ov.setAttribute('stroke-dasharray',voiceOn?'':'6 6');
  if(!voiceOn){stopVoice();return}
  status('Loading the project\'s ElevenLabs sung track...');
  loadVoice().then(function(){
    status('');
    if(running&&voiceOn){var now=AC.currentTime,off=((now-t0)%LOOP+LOOP)%LOOP;stopVoice();startVoice(now+0.05,off);nextVoiceLoop=Math.floor((now-t0)/LOOP)+1}
  },function(){voiceOn=false;tv.textContent='Sung track: off';status('Could not load the sung track.')});
}
function start(){
  ensureCtx();
  if(!master)buildGraph();
  if(!INSTRUMENTS.some(function(i){return assign[i.id]})&&!voiceOn){loadBand()}
  t0=AC.currentTime+0.15;running=true;vis=[];cursor={};nextVoiceLoop=0;
  INSTRUMENTS.forEach(function(i){if(assign[i.id]&&ready[i.id])resync(i.id)});
  sched();timer=setInterval(sched,40);raf=requestAnimationFrame(tick);
  el('playIcon').setAttribute('d','M590 66 H600 V94 H590 Z M606 66 H616 V94 H606 Z');
  playBtn.textContent='Stop';
}
function stop(){
  running=false;clearInterval(timer);cancelAnimationFrame(raf);vis=[];stopVoice();
  if(master){var old=master;old.out.gain.setTargetAtTime(0,AC.currentTime,0.03);setTimeout(function(){try{old.out.disconnect()}catch(e){}},500);master=null;chains={}}
  el('playIcon').setAttribute('d','M592 66 L616 80 L592 94 Z');
  el('playRing').setAttribute('stroke-dashoffset','263.9');
  playBtn.textContent='Play';
  INSTRUMENTS.forEach(function(i){el('art-'+i.id).style.transform=''});
  status('');
}
function tick(){
  if(!running)return;
  var now=AC.currentTime;
  while(vis.length&&vis[0].t<=now){var e=vis.shift();pulse[e.id]=e.t}
  INSTRUMENTS.forEach(function(ins){
    var id=ins.id,d=Math.max(0,1-(now-pulse[id])/0.16),a=el('art-'+id);
    a.style.transform=d>0?'scale('+(1+0.05*d).toFixed(3)+')':'';
    var o=el('out-'+id);if(assign[id])o.setAttribute('stroke-width',(2+4*d).toFixed(1));
  });
  var pos=Math.max(0,((now-t0)%LOOP))/LOOP;
  el('playRing').setAttribute('stroke-dashoffset',(263.9*(1-pos)).toFixed(1));
  var beat=Math.min(NB-1,Math.floor(pos*NB)),spy=IRS.spy;
  var dt=new Date(spy.beats[beat].date+'T00:00:00Z');
  status(dt.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})+'  \u00b7  S&P 500 ETF is '+(-spy.dd[beat]*100).toFixed(1)+'% below its peak');
  for(var z=0;z<POOLS.length;z++){
    var m=0;INSTRUMENTS.forEach(function(ins){if(PLACE[ins.id]&&PLACE[ins.id].zone===z&&assign[ins.id])m=Math.max(m,Math.max(0,1-(now-pulse[ins.id])/0.4))});
    el('pool'+z).setAttribute('opacity',(0.12+0.4*m).toFixed(2));
  }
  raf=requestAnimationFrame(tick);
}
function loadBand(){
  var preset={kick:'spy',snare:'tlt',hihat:'gld',synth:'ccl',bass:'gld',pad:'spy',guitar:'btc'};
  Object.keys(preset).forEach(function(id){setPiece(id,preset[id])});
}
function setArmed(ds){
  armed=ds;
  Array.prototype.forEach.call(tray.children,function(c){c.classList.toggle('armed',c.getAttribute('data-ds')===ds)});
}
function buildTray(){
  DATASETS.forEach(function(d){
    var b=document.createElement('button');
    b.type='button';b.className='sr-chip';b.setAttribute('data-ds',d.id);
    b.innerHTML='<b>'+d.id.toUpperCase()+'</b><span>'+d.name+'</span>';
    tray.appendChild(b);
    var drag=null;
    b.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,moved:false,ghost:null};b.setPointerCapture(e.pointerId)});
    b.addEventListener('pointermove',function(e){
      if(!drag)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;drag.ghost=b.cloneNode(true);drag.ghost.className='sr-chip sr-ghost';document.body.appendChild(drag.ghost)}
      if(drag.moved){
        drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
        var t=document.elementFromPoint(e.clientX,e.clientY),p=t&&t.closest&&t.closest('[data-piece]');
        INSTRUMENTS.forEach(function(i){var o=el('out-'+i.id);o.setAttribute('fill',p&&p.getAttribute('data-piece')===i.id?'rgba(255,210,63,0.18)':'transparent')});
      }
    });
    function end(e){
      if(!drag)return;
      var dr=drag;drag=null;
      INSTRUMENTS.forEach(function(i){el('out-'+i.id).setAttribute('fill','transparent')});
      if(dr.moved){
        dr.ghost.remove();
        var t=document.elementFromPoint(e.clientX,e.clientY),p=t&&t.closest&&t.closest('[data-piece]');
        if(p)setPiece(p.getAttribute('data-piece'),d.id);
      }else setArmed(armed===d.id?null:d.id);
    }
    b.addEventListener('pointerup',end);
    b.addEventListener('pointercancel',function(){if(drag){if(drag.ghost)drag.ghost.remove();drag=null}});
  });
}
stageEl.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var c=t.closest('[data-clear]');
  if(c){setPiece(c.getAttribute('data-clear'),null);return}
  if(t.closest('[data-play]')){playBtn.click();return}
  if(t.closest('[data-mic]')){toggleVoice();return}
  var p=t.closest('[data-piece]');
  if(p&&armed){setPiece(p.getAttribute('data-piece'),armed);setArmed(null)}
});
playBtn.addEventListener('click',function(){if(!dataReady)return;if(running)stop();else start()});
mixBtn.addEventListener('click',function(){if(dataReady)loadBand()});
clearBtn.addEventListener('click',function(){INSTRUMENTS.forEach(function(i){setPiece(i.id,null)})});

status('Loading the project\'s COVID-crash price data...');
Promise.all(DATASETS.map(function(d){return get(SCEN+d.id+'.csv',false).then(function(t){IRS[d.id]=stockToIR(d.ticker,parseCSV(t))})}))
.then(function(){dataReady=true;buildTray();status('Drag a stock onto an instrument, then press play.')},
function(){status('Could not load the project\'s price data. Check your connection and reload.')});
})();
