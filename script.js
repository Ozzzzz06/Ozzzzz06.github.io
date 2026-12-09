(function(){
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}

var g=9.80665,rho=1.2,Cd=0.47,r=0.009986,A=Math.PI*r*r,SLOW=0.3;
var HMIN=0.05,HMAX=0.40,H0MIN=0.30,H0MAX=1.20,MMIN=5,MMAX=60,LF=0.2;
var pc=document.getElementById('projCanvas'),pctx=pc.getContext('2d');
var hS=document.getElementById('h'),h0S=document.getElementById('h0'),mS=document.getElementById('m'),rollBtn=document.getElementById('rollBtn');
function kOf(mg){return rho*Cd*A/(2*mg/1000)}
function traj(v0,h0,drag,mg){
  var dt=0.0005,pts=[[0,h0,0]],kk=drag?kOf(mg):0;
  function f(s){var v=Math.sqrt(s[2]*s[2]+s[3]*s[3]);return[s[2],s[3],-kk*v*s[2],-g-kk*v*s[3]]}
  var s=[0,h0,v0,0],n=0;
  while(s[1]>0&&n<200000){
    var k1=f(s),k2=f(s.map(function(a,i){return a+dt/2*k1[i]})),k3=f(s.map(function(a,i){return a+dt/2*k2[i]})),k4=f(s.map(function(a,i){return a+dt*k3[i]}));
    var p=s.map(function(a,i){return a+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i])});
    if(p[1]<=0){var t=s[1]/(s[1]-p[1]);pts.push([s[0]+t*(p[0]-s[0]),0,(n+t)*dt]);break}
    s=p;n++;if(n%40===0)pts.push([s[0],s[1],n*dt]);
  }
  return pts;
}
function land(p){return p[p.length-1][0]}
var HI=land(traj(Math.sqrt(2*g*HMAX),H0MAX,false,MMAX));
var LO=land(traj(Math.sqrt(10/7*g*HMIN),H0MIN,true,MMIN));
var PAD=40,X0=LF+HMAX+0.05,TOP=H0MAX+HMAX+0.05;
var SC=(pc.width-2*PAD)/(X0+HI*1.04);
pc.height=Math.round(2*PAD+TOP*SC);

var anim=null;
function ballAt(T,h,h0,p3){
  var a=5/7*g*Math.SQRT1_2,Linc=h*Math.SQRT2,t1=Math.sqrt(2*Linc/a),v=a*t1,t2=t1+LF/v;
  if(T<=t1){var d=0.5*a*T*T;return{x:-LF-h+d*Math.SQRT1_2,y:h0+h-d*Math.SQRT1_2,m:'inc',end:false}}
  if(T<=t2){return{x:-LF+v*(T-t1),y:h0,m:'flat',end:false}}
  var tf=T-t2,last=p3[p3.length-1];
  if(tf>=last[2])return{x:last[0],y:0,m:'fly',end:true};
  for(var i=1;i<p3.length;i++){if(p3[i][2]>=tf){var q=p3[i-1],w=p3[i],u=(tf-q[2])/(w[2]-q[2]);return{x:q[0]+u*(w[0]-q[0]),y:q[1]+u*(w[1]-q[1]),m:'fly',end:false}}}
  return{x:last[0],y:0,m:'fly',end:true};
}
function totalTime(h,p3){var a=5/7*g*Math.SQRT1_2,Linc=h*Math.SQRT2,t1=Math.sqrt(2*Linc/a),v=a*t1;return t1+LF/v+p3[p3.length-1][2]}
function drawProj(simT){
  var h=parseFloat(hS.value),h0=parseFloat(h0S.value),mg=parseFloat(mS.value);
  document.getElementById('hOut').textContent=h.toFixed(2)+' m';
  document.getElementById('h0Out').textContent=h0.toFixed(2)+' m';
  document.getElementById('mOut').textContent=mg.toFixed(0)+' g';
  var vI=Math.sqrt(2*g*h),vR=Math.sqrt(10/7*g*h);
  var models=[
    {n:'Perfect energy conservation',c:css('--c1'),p:traj(vI,h0,false,mg)},
    {n:'Lagrangian ramp model (no air drag)',c:css('--c2'),p:traj(vR,h0,false,mg)},
    {n:'Lagrangian model + quadratic air drag',c:css('--c3'),p:traj(vR,h0,true,mg)}
  ];
  var W=pc.width,H=pc.height,s=SC;
  var X=function(x){return PAD+(X0+x)*s},Y=function(y){return H-PAD-y*s};
  pctx.clearRect(0,0,W,H);
  pctx.fillStyle=css('--acc')+'22';
  pctx.fillRect(X(LO),H-PAD-10,(HI-LO)*s,10);
  pctx.strokeStyle=css('--line');pctx.lineWidth=1;pctx.beginPath();pctx.moveTo(PAD,H-PAD);pctx.lineTo(W-PAD/2,H-PAD);pctx.stroke();
  pctx.fillStyle=css('--mut');pctx.font='12px monospace';
  pctx.fillText('landing range over all slider settings: '+LO.toFixed(2)+' to '+HI.toFixed(2)+' m',X(LO),H-PAD+18);
  pctx.fillText('distance from ramp end (m)',W-PAD-190,H-PAD+34);
  pctx.fillStyle=css('--line');pctx.fillRect(X(-LF),Y(h0),LF*s,h0*s);
  pctx.strokeStyle=css('--fg');pctx.lineWidth=6;pctx.lineCap='round';pctx.lineJoin='round';
  pctx.beginPath();pctx.moveTo(X(0),Y(h0));pctx.lineTo(X(-LF),Y(h0));pctx.lineTo(X(-LF-HMAX-0.03),Y(h0+HMAX+0.03));pctx.stroke();
  pctx.setLineDash([5,4]);pctx.lineWidth=1.2;pctx.strokeStyle=css('--mut');
  pctx.beginPath();pctx.moveTo(X(-LF-h),Y(h0));pctx.lineTo(X(-LF-h),Y(h0+h));pctx.stroke();
  pctx.beginPath();pctx.moveTo(X(0)+12,H-PAD);pctx.lineTo(X(0)+12,Y(h0));pctx.stroke();
  pctx.setLineDash([]);
  pctx.fillStyle=css('--mut');
  pctx.fillText('h = '+h.toFixed(2)+' m',X(-LF-h)-62,Y(h0+h/2));
  pctx.fillText('h0 = '+h0.toFixed(2)+' m',X(0)+18,Y(h0/2));
  var ul=document.getElementById('projLegend');ul.innerHTML='';
  models.forEach(function(md){
    pctx.strokeStyle=md.c;pctx.lineWidth=2.5;pctx.beginPath();
    md.p.forEach(function(q,i){var a=X(q[0]),b=Y(q[1]);if(i)pctx.lineTo(a,b);else pctx.moveTo(a,b)});
    pctx.stroke();
    var d=land(md.p);
    pctx.fillStyle=md.c;pctx.beginPath();pctx.arc(X(d),H-PAD,5,0,7);pctx.fill();
    var li=document.createElement('li');li.innerHTML='<i style="background:'+md.c+'"></i>'+md.n+': '+d.toFixed(3)+' m';ul.appendChild(li);
  });
  var br=7,bx,by,end=false;
  if(simT==null){bx=X(-LF-h)+br*0.707;by=Y(h0+h)-br*0.707}
  else{var b=ballAt(simT,h,h0,models[2].p);end=b.end;
    if(b.m==='inc'){bx=X(b.x)+br*0.707;by=Y(b.y)-br*0.707}else{bx=X(b.x);by=Y(b.y)-br}}
  pctx.fillStyle=css('--fg');pctx.beginPath();pctx.arc(bx,by,br,0,7);pctx.fill();
  pctx.strokeStyle=css('--acc');pctx.lineWidth=2;pctx.beginPath();pctx.arc(bx,by,br,0,7);pctx.stroke();
  return{T:totalTime(h,models[2].p),end:end};
}
function stop(){if(anim){cancelAnimationFrame(anim.id);anim=null}rollBtn.textContent='Roll the ball'}
function frame(ts){
  if(!anim)return;
  if(anim.t0==null)anim.t0=ts;
  var T=(ts-anim.t0)/1000*SLOW,res=drawProj(Math.min(T,anim.T));
  if(T>=anim.T){anim=null;rollBtn.textContent='Roll again';return}
  anim.id=requestAnimationFrame(frame);
}
rollBtn.addEventListener('click',function(){
  stop();
  var info=drawProj(0);
  rollBtn.textContent='Stop';
  anim={t0:null,T:info.T,id:0};
  anim.id=requestAnimationFrame(frame);
});
[hS,h0S,mS].forEach(function(el){el.addEventListener('input',function(){stop();drawProj(null)})});

var sc=document.getElementById('specCanvas'),sctx=sc.getContext('2d'),showComp=true,seed=11;
function rnd(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}
function gauss(){return Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd())}
function pv(x,c,w,a,eta){var G=Math.exp(-4*Math.log(2)*Math.pow((x-c)/w,2)),L=1/(1+4*Math.pow((x-c)/w,2));return a*(eta*L+(1-eta)*G)}
var peaks=[],xs=[],data=[],fitv=[],ymax=1.6;
function mkPeaks(){
  var nb=2+Math.floor(rnd()*2),i,j,centers=[];
  peaks=[];
  for(i=0;i<nb;i++){var c=1000+(i+0.3+0.5*rnd())*(700/nb);centers.push(c);peaks.push([c,90+70*rnd(),0.8+0.5*rnd(),0.3+0.5*rnd()])}
  centers.forEach(function(c){
    var ns=1+Math.floor(rnd()*3);
    for(j=0;j<ns;j++)peaks.push([c+(rnd()-0.5)*160,16+24*rnd(),0.15+0.4*rnd(),0.2+0.6*rnd()]);
  });
  if(rnd()<0.6)peaks.push([1650+rnd()*100,20+20*rnd(),0.2+0.3*rnd(),0.4]);
}
function fit(x){var y=0;peaks.forEach(function(p){y+=pv(x,p[0],p[1],p[2],p[3])});return y}
function gen(){
  mkPeaks();xs=[];data=[];fitv=[];
  for(var x=900;x<=1800;x+=3){xs.push(x);var f=fit(x);fitv.push(f);data.push(f+0.03*gauss())}
  ymax=Math.max.apply(null,fitv)*1.15;
}
function drawSpec(){
  var W=sc.width,H=sc.height,pad=36,mainH=H*0.68,resTop=mainH+20,resH=H-resTop-pad;
  sctx.clearRect(0,0,W,H);
  var X=function(x){return pad+(x-900)/900*(W-2*pad)},Y=function(y){return mainH-pad/2-y/ymax*(mainH-pad)};
  sctx.strokeStyle=css('--line');sctx.lineWidth=1;sctx.beginPath();sctx.moveTo(pad,Y(0));sctx.lineTo(W-pad,Y(0));sctx.stroke();
  var cols=[css('--c2'),css('--c3'),css('--c4'),css('--c1')];
  if(showComp){peaks.forEach(function(p,i){sctx.fillStyle=cols[i%4]+'44';sctx.beginPath();sctx.moveTo(X(900),Y(0));xs.forEach(function(x){sctx.lineTo(X(x),Y(pv(x,p[0],p[1],p[2],p[3])))});sctx.lineTo(X(1800),Y(0));sctx.closePath();sctx.fill()})}
  sctx.strokeStyle=css('--mut');sctx.lineWidth=1;sctx.beginPath();data.forEach(function(y,i){var a=X(xs[i]),b=Y(y);if(i)sctx.lineTo(a,b);else sctx.moveTo(a,b)});sctx.stroke();
  sctx.strokeStyle=css('--acc');sctx.lineWidth=2.2;sctx.beginPath();xs.forEach(function(x,i){var a=X(x),b=Y(fitv[i]);if(i)sctx.lineTo(a,b);else sctx.moveTo(a,b)});sctx.stroke();
  var rm=resTop+resH/2;sctx.strokeStyle=css('--line');sctx.lineWidth=1;sctx.beginPath();sctx.moveTo(pad,rm);sctx.lineTo(W-pad,rm);sctx.stroke();
  sctx.strokeStyle=css('--c2');sctx.beginPath();xs.forEach(function(x,i){var res=data[i]-fitv[i],a=X(x),b=rm-res*resH*3;if(i)sctx.lineTo(a,b);else sctx.moveTo(a,b)});sctx.stroke();
  sctx.fillStyle=css('--mut');sctx.font='12px monospace';sctx.fillText('SYNTHETIC: data (grey), fit (teal), residual below',pad,16);sctx.fillText('wavenumber (arbitrary axis)',W-pad-170,H-10);
}
document.getElementById('toggleComp').addEventListener('click',function(){showComp=!showComp;this.textContent=showComp?'Hide components':'Show components';drawSpec()});
document.getElementById('reNoise').addEventListener('click',function(){seed=Math.floor(Math.random()*1e9)+1;gen();drawSpec()});
gen();drawProj(null);drawSpec();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){drawProj(null);drawSpec()});
})();
