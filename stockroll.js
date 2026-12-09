(function(){
var RAW={
AAPL:"75.09,75.15,73.80,135|74.36,75.14,74.13,146|74.95,74.99,73.19,118|74.60,75.22,74.37,109|75.80,76.11,74.29,132|77.41,77.61,76.55,170|77.58,78.17,77.06,141|79.24,79.27,77.79,122|78.17,79.39,78.04,162|77.83,78.88,77.39,122|78.81,78.93,78.02,109|79.68,79.68,78.75,138|79.14,79.75,79.00,111|79.43,80.00,79.33,102|79.81,79.89,78.91,104|79.58,80.83,79.38,147|77.24,77.94,76.22,162|79.42,79.60,78.05,162|81.08,81.96,80.35,216|80.97,81.02,79.69,127|77.38,80.67,77.07,200|77.17,78.37,75.56,174|79.71,79.91,78.41,137|80.36,81.19,79.74,119|81.30,81.31,80.07,105|80.01,80.85,79.50,118|80.39,80.39,78.46,109|79.90,80.97,79.68,94|81.80,81.81,80.37,114|81.22,81.56,80.84,95|81.24,81.50,80.71,80|79.75,79.94,78.65,153|80.90,81.14,80.00,94|80.07,81.16,79.55,101|78.26,80.11,77.63,130|74.54,76.04,72.31,222|72.02,75.63,71.53,231|73.16,74.47,71.63,198|68.38,71.50,68.24,321|68.34,69.60,64.09,427|74.70,75.36,69.43,341|72.33,76.00,71.45,319|75.68,75.85,73.28,219|73.23,74.89,72.85,188|72.26,72.71,70.31,226|66.54,69.52,65.75,287|71.33,71.61,67.34,285|68.86,70.31,67.96,256|62.06,67.50,62.00,418|69.49,69.98,63.24,371|60.55,64.77,60.00,322|63.22,64.40,59.60,324|61.67,62.50,59.28,300|61.19,63.21,60.65,272|57.31,62.96,57.00,402|56.09,57.13,53.15,337|61.72,61.92,58.58,288|61.38,64.56,61.08,304|64.61,64.67,61.59,252|61.94,63.97,61.76,204|63.70,63.88,62.35,168|63.57,65.62,63.00,197",
TSLA:"28.68,28.71,28.11,143|29.53,30.27,29.13,267|30.10,30.10,29.33,152|31.27,31.44,30.22,268|32.81,33.23,31.22,467|32.09,33.25,31.52,427|31.88,32.33,31.58,194|34.99,35.04,32.80,398|35.86,36.49,34.99,435|34.57,35.86,34.45,261|34.23,34.30,32.81,326|34.03,34.38,33.54,204|36.48,36.57,35.23,267|37.97,39.63,37.27,471|38.15,38.80,37.04,295|37.65,38.26,36.95,215|37.20,37.63,35.95,204|37.79,38.45,37.21,177|38.73,39.32,37.83,267|42.72,43.39,41.20,435|43.37,43.53,42.17,236|52.00,52.41,44.90,706|59.14,64.60,55.59,914|48.98,56.40,46.94,726|49.93,53.06,45.80,598|49.87,51.32,48.67,256|51.42,54.67,50.16,370|51.63,52.23,50.53,175|51.15,52.65,50.89,180|53.60,54.53,49.00,394|53.34,54.20,52.37,235|57.23,57.33,55.49,246|61.16,62.99,60.07,381|59.96,60.80,57.33,265|60.07,60.87,58.70,215|55.59,57.57,54.81,228|53.33,57.11,52.47,259|51.92,54.22,51.74,211|45.27,49.32,44.60,364|44.53,46.03,40.77,363|49.57,49.58,45.78,303|49.70,53.80,47.74,387|49.97,51.10,48.32,226|48.30,49.72,47.87,163|46.90,47.13,45.62,190|40.53,44.20,40.33,256|43.02,44.53,40.53,234|42.28,43.57,40.87,200|37.37,39.63,36.42,284|36.44,40.50,33.47,340|29.67,32.99,29.48,307|28.68,31.46,26.40,360|24.08,26.99,23.37,357|28.51,30.13,23.90,453|28.50,31.80,28.39,424|28.95,29.47,27.37,247|33.67,34.25,31.60,343|35.95,37.13,34.07,318|35.21,37.33,34.15,261|34.29,35.05,32.94,216|33.48,34.44,32.75,180|34.93,36.20,33.13,267",
SPY:"324.87,324.89,322.53,59|322.41,323.64,321.10,78|323.64,323.73,320.36,56|322.73,323.54,322.24,40|324.45,325.78,322.67,68|326.65,326.73,325.52,48|325.71,327.46,325.20,53|327.95,327.96,325.92,47|327.45,328.62,326.84,63|328.19,329.02,327.26,72|330.92,330.92,329.45,54|331.95,332.18,330.85,96|331.30,332.18,330.82,78|331.34,332.95,331.17,49|331.72,332.17,329.41,52|328.77,332.53,327.36,88|323.50,325.12,322.66,84|326.89,327.85,323.60,64|326.62,328.63,326.40,54|327.68,327.91,323.54,75|321.73,327.17,320.73,114|324.12,326.16,323.22,69|329.06,330.01,327.72,63|332.86,333.09,330.67,66|333.98,334.19,332.80,50|332.20,333.99,331.60,64|334.68,334.75,331.19,42|335.26,337.02,334.68,55|337.42,337.65,336.43,44|337.06,338.12,335.56,55|337.60,337.73,336.20,65|336.73,337.67,335.21,57|338.34,339.08,337.48,49|336.95,338.64,333.68,74|333.48,335.81,332.58,114|322.42,333.56,321.24,161|312.65,324.61,311.69,219|311.50,318.11,310.70,195|297.51,311.56,297.51,284|296.26,297.89,285.54,385|309.09,309.16,294.46,239|300.24,313.84,297.57,300|312.86,313.10,303.33,177|302.46,308.47,300.01,186|297.46,298.78,290.23,229|274.23,284.19,273.45,309|288.42,288.52,273.50,276|274.36,281.94,270.88,255|248.11,266.66,247.68,392|269.32,271.48,248.52,330|239.85,256.90,237.36,297|252.80,256.17,237.07,262|240.00,248.37,228.02,328|240.51,247.38,232.22,289|228.80,244.47,228.50,347|222.95,229.68,218.26,326|243.15,244.10,233.80,235|246.79,256.35,239.75,299|261.20,262.80,249.05,258|253.42,260.81,251.05,224|261.65,262.43,253.53,171|257.75,263.33,256.22,195"
};
function parse(s){return s.split('|').map(function(r){var a=r.split(',').map(Number);return{c:a[0],h:a[1],l:a[2],v:a[3]}})}
var STOCKS={
AAPL:{name:'Apple',days:parse(RAW.AAPL)},
TSLA:{name:'Tesla',days:parse(RAW.TSLA)},
SPY:{name:'S&P 500 ETF',days:parse(RAW.SPY)}
};
var NB=64,BARS=16,BEAT=0.5;
var CH=[{n:'F',r:5,m:false},{n:'C',r:0,m:false},{n:'G',r:7,m:false},{n:'Dm',r:2,m:true},{n:'Am',r:9,m:true},{n:'Em',r:4,m:true}];
var INSTR=[
{id:'drums',name:'Drums',sub:'kick, snare, hats',map:'daily range sets hits per beat'},
{id:'bass',name:'Bass',sub:'root, fifth, octave',map:'price swings pick the note'},
{id:'lead',name:'Synth lead',sub:'melody',map:'price level sets pitch'},
{id:'pad',name:'Pad',sub:'chords',map:'each bar\'s return picks the chord'}
];
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function median(a){var s=a.slice().sort(function(x,y){return x-y}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function buildIR(days){
  var n=days.length,lc=[],act=[],vol=[],i,med=median(days.map(function(d){return d.v}));
  for(i=0;i<NB;i++){
    var p=i*(n-1)/(NB-1),i0=Math.floor(p),i1=Math.min(n-1,i0+1),f=p-i0,d=days[Math.round(p)];
    lc.push(Math.log(days[i0].c)*(1-f)+Math.log(days[i1].c)*f);
    act.push(clamp(Math.sqrt((d.h-d.l)/d.c)/0.3,0,1));
    vol.push(clamp(d.v/med/3,0.15,1));
  }
  var mn=Math.min.apply(null,lc),mx=Math.max.apply(null,lc);
  var raw=lc.map(function(x){return(x-mn)/(mx-mn)});
  var level=raw.map(function(x,i){var a=Math.max(0,i-1),b=Math.min(NB-1,i+1),s=0;for(var j=a;j<=b;j++)s+=raw[j];return s/(b-a+1)});
  var sw=lc.map(function(x,i){var a=Math.max(0,i-4),s=0;for(var j=a;j<=i;j++)s+=lc[j];return x-s/(i-a+1)});
  var order=sw.map(function(x,i){return i}).sort(function(a,b){return sw[a]-sw[b]}),swing=new Array(NB);
  order.forEach(function(idx,r){swing[idx]=r/(NB-1)*2-1});
  var chords=[];
  for(var b=0;b<BARS;b++){var s0=b*4,e=Math.min(NB-1,s0+4),m=clamp((lc[e]-lc[s0])/0.06,-1,1);chords.push(Math.round((1-m)*2.5))}
  return{level:level,swing:swing,act:act,vol:vol,chords:chords};
}
var IR={};
Object.keys(STOCKS).forEach(function(k){IR[k]=buildIR(STOCKS[k].days)});
function triad(ch){return[ch.r,ch.r+(ch.m?3:4),ch.r+7]}
function mtof(m){return 440*Math.pow(2,(m-69)/12)}

var AC=null,bus=null,noiseBuf=null;
function ensureAudio(){
  if(!AC){
    AC=new(window.AudioContext||window.webkitAudioContext)();
    var len=AC.sampleRate,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    noiseBuf=buf;
  }
  if(AC.state==='suspended')AC.resume();
}
function newBus(){
  var comp=AC.createDynamicsCompressor(),g=AC.createGain();
  g.gain.value=0.55;g.connect(comp);comp.connect(AC.destination);
  return{g:g,comp:comp};
}
function tone(type,f,t,dur,vol,cut,att){
  var o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
  att=att||0.005;o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut||4000;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(fl);fl.connect(g);g.connect(bus.g);o.start(t);o.stop(t+dur+0.05);
}
function noise(t,dur,vol,hp){
  var s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();
  s.buffer=noiseBuf;fl.type='highpass';fl.frequency.value=hp;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(bus.g);s.start(t);s.stop(t+dur+0.02);
}
function kick(t,v){
  var o=AC.createOscillator(),g=AC.createGain();
  o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+0.12);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
  o.connect(g);g.connect(bus.g);o.start(t);o.stop(t+0.3);
}
function playBeat(inst,ir,b,t){
  var bar=b>>2,bi=b&3,ch=CH[ir.chords[bar]],vol=ir.vol[b],act=ir.act[b],sw=ir.swing[b],tri=triad(ch),k,n;
  if(inst==='drums'){
    var v=0.25+0.5*vol;
    if(bi%2===0)kick(t,v*1.2);else{noise(t,0.15,v*0.8,1500);tone('triangle',190,t,0.1,v*0.4)}
    n=act<0.33?1:act<0.66?2:4;
    for(k=0;k<n;k++)noise(t+k*BEAT/n,0.05,v*0.25,7000);
  }else if(inst==='bass'){
    var root=36+ch.r,note=root;
    if(bi===2)note=root+(sw>0?7:0);
    if(bi===3)note=act>0.5?root+12:root+7;
    tone('sawtooth',mtof(note),t,BEAT*0.9,0.28*(0.4+0.6*vol),500+1500*vol);
  }else if(inst==='lead'){
    var pool=tri.map(function(x){return 60+x}).concat(tri.map(function(x){return 72+x})).sort(function(a,c){return a-c});
    var step=Math.abs(sw)>0.7?(sw>0?1:-1):0,idx=clamp(Math.floor(ir.level[b]*5.99)+step,0,5),lv=0.14*(0.4+0.6*vol),cut=1200+3500*vol;
    if(act<0.4)tone('sawtooth',mtof(pool[idx]),t,BEAT*0.95,lv,cut);
    else{tone('sawtooth',mtof(pool[idx]),t,BEAT*0.45,lv,cut);tone('sawtooth',mtof(pool[clamp(idx+(sw>0?1:-1),0,5)]),t+BEAT/2,BEAT*0.45,lv,cut)}
  }else if(inst==='pad'){
    if(bi===0)tri.forEach(function(x){tone('triangle',mtof(48+x),t,BEAT*4,0.11,600+2000*vol,0.25)});
  }
}

if(typeof document==='undefined'){module.exports={STOCKS:STOCKS,IR:IR,buildIR:buildIR,CH:CH,triad:triad};return}

function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
var root=document.getElementById('srApp');
if(!root)return;
var tray=document.getElementById('srTray'),lanesEl=document.getElementById('srLanes'),playBtn=document.getElementById('srPlay'),mixBtn=document.getElementById('srMix'),clearBtn=document.getElementById('srClear');
var assign={drums:null,bass:null,lead:null,pad:null},armed=null,running=false,t0=0,nextK=0,timer=null,raf=0,laneEls={};

Object.keys(STOCKS).forEach(function(sym){
  var b=document.createElement('button');
  b.type='button';b.className='sr-chip';b.setAttribute('data-sym',sym);
  b.innerHTML='<b>'+sym+'</b><span>'+STOCKS[sym].name+'</span>';
  tray.appendChild(b);
});
INSTR.forEach(function(ins){
  var d=document.createElement('div');
  d.className='sr-lane';d.setAttribute('data-inst',ins.id);
  d.innerHTML='<div class="sr-head"><b>'+ins.name+'</b><span>'+ins.sub+'</span><em></em></div><div class="sr-body"><canvas width="640" height="72"></canvas><div class="sr-hint">Drop a stock here</div></div><button type="button" class="sr-x" aria-label="Remove stock">&times;</button><p class="sr-map">'+ins.map+'</p>';
  lanesEl.appendChild(d);
  laneEls[ins.id]={el:d,cv:d.querySelector('canvas'),hint:d.querySelector('.sr-hint'),tag:d.querySelector('em'),x:d.querySelector('.sr-x')};
  laneEls[ins.id].x.addEventListener('click',function(){setLane(ins.id,null)});
  d.addEventListener('click',function(e){if(armed&&!e.target.closest('.sr-x')){setLane(ins.id,armed);setArmed(null)}});
});
function setArmed(sym){
  armed=sym;
  Array.prototype.forEach.call(tray.children,function(c){c.classList.toggle('armed',c.getAttribute('data-sym')===sym)});
  root.classList.toggle('has-armed',!!sym);
}
function setLane(id,sym){assign[id]=sym;var l=laneEls[id];l.hint.style.display=sym?'none':'';l.tag.textContent=sym||'';l.el.classList.toggle('filled',!!sym);draw(null)}
function draw(pos){
  INSTR.forEach(function(ins){
    var l=laneEls[ins.id],cv=l.cv,c=cv.getContext('2d'),W=cv.width,H=cv.height,sym=assign[ins.id];
    c.clearRect(0,0,W,H);
    if(!sym)return;
    var ir=IR[sym],bw=W/BARS;
    c.font='11px monospace';c.textBaseline='top';
    for(var b=0;b<BARS;b++){
      c.strokeStyle=css('--line');c.lineWidth=1;c.beginPath();c.moveTo(b*bw,0);c.lineTo(b*bw,H);c.stroke();
      c.fillStyle=css('--mut');c.fillText(CH[ir.chords[b]].n,b*bw+4,3);
    }
    c.strokeStyle=css('--acc');c.lineWidth=2;c.beginPath();
    ir.level.forEach(function(v,i){var x=(i+0.5)/NB*W,y=H-8-v*(H-30);if(i)c.lineTo(x,y);else c.moveTo(x,y)});
    c.stroke();
    if(pos!=null){c.strokeStyle=css('--fg');c.lineWidth=2;c.beginPath();c.moveTo(pos/NB*W,0);c.lineTo(pos/NB*W,H);c.stroke()}
  });
}
function tick(){
  if(!running)return;
  var pos=((AC.currentTime-t0)/BEAT)%NB;if(pos<0)pos=0;
  draw(pos);raf=requestAnimationFrame(tick);
}
function sched(){
  var horizon=AC.currentTime+0.2;
  while(t0+nextK*BEAT<horizon){
    var b=nextK%NB,t=t0+nextK*BEAT;
    INSTR.forEach(function(ins){var s=assign[ins.id];if(s)playBeat(ins.id,IR[s],b,t)});
    nextK++;
  }
}
function start(){
  ensureAudio();bus=newBus();t0=AC.currentTime+0.1;nextK=0;running=true;
  sched();timer=setInterval(sched,40);raf=requestAnimationFrame(tick);
  playBtn.textContent='Stop';
}
function stop(){
  running=false;clearInterval(timer);cancelAnimationFrame(raf);
  if(bus){var old=bus;old.g.gain.setTargetAtTime(0,AC.currentTime,0.03);setTimeout(function(){try{old.g.disconnect();old.comp.disconnect()}catch(e){}},400)}
  playBtn.textContent='Play';draw(null);
}
playBtn.addEventListener('click',function(){
  if(running){stop();return}
  if(!Object.keys(assign).some(function(k){return assign[k]})){setLane('drums','SPY');setLane('bass','AAPL');setLane('lead','TSLA');setLane('pad','SPY')}
  start();
});
mixBtn.addEventListener('click',function(){setLane('drums','SPY');setLane('bass','AAPL');setLane('lead','TSLA');setLane('pad','SPY')});
clearBtn.addEventListener('click',function(){INSTR.forEach(function(i){setLane(i.id,null)})});

var drag=null;
Array.prototype.forEach.call(tray.children,function(chip){
  chip.addEventListener('pointerdown',function(e){
    drag={sym:chip.getAttribute('data-sym'),x:e.clientX,y:e.clientY,moved:false,ghost:null,id:e.pointerId};
    chip.setPointerCapture(e.pointerId);
  });
  chip.addEventListener('pointermove',function(e){
    if(!drag)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
      drag.moved=true;drag.ghost=chip.cloneNode(true);drag.ghost.className='sr-chip sr-ghost';document.body.appendChild(drag.ghost);
    }
    if(drag.moved){
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
      var el=document.elementFromPoint(e.clientX,e.clientY),ln=el&&el.closest('.sr-lane');
      Array.prototype.forEach.call(lanesEl.children,function(x){x.classList.toggle('over',x===ln)});
    }
  });
  function end(e){
    if(!drag)return;
    var d=drag;drag=null;
    Array.prototype.forEach.call(lanesEl.children,function(x){x.classList.remove('over')});
    if(d.moved){
      d.ghost.remove();
      var el=document.elementFromPoint(e.clientX,e.clientY),ln=el&&el.closest('.sr-lane');
      if(ln)setLane(ln.getAttribute('data-inst'),d.sym);
    }else setArmed(armed===d.sym?null:d.sym);
  }
  chip.addEventListener('pointerup',end);
  chip.addEventListener('pointercancel',function(){if(drag){if(drag.ghost)drag.ghost.remove();drag=null;Array.prototype.forEach.call(lanesEl.children,function(x){x.classList.remove('over')})}});
});
draw(null);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){draw(null)});
})();
