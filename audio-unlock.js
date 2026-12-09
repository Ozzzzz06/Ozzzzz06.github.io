(function(){
var done=false,el=null;
function wav(){
  var n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),i;
  function s(o,t){for(var k=0;k<t.length;k++)b[o+k]=t.charCodeAt(k)}
  s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);
  for(i=0;i<n;i++)b[44+i]=128;
  return new Blob([b],{type:'audio/wav'});
}
function unlock(){
  if(done)return;done=true;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{
    el=new Audio(URL.createObjectURL(wav()));
    el.loop=true;el.setAttribute('playsinline','');
    var p=el.play();if(p&&p.catch)p.catch(function(){done=false});
  }catch(e){done=false}
  if(done){['touchend','pointerup','click','keydown'].forEach(function(t){document.removeEventListener(t,unlock,true)})}
}
['touchend','pointerup','click','keydown'].forEach(function(t){document.addEventListener(t,unlock,true)});
document.addEventListener('visibilitychange',function(){
  if(!el)return;
  if(document.hidden)el.pause();else{var p=el.play();if(p&&p.catch)p.catch(function(){})}
});
})();
