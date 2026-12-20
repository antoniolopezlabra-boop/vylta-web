/* VYLTA, la empresa: movimiento de la portada y de /empresa. Sin librerías.
   Si la persona pide menos movimiento, la clase .mo no existe y todo queda visible y quieto. */
(function(){
'use strict';
var D=document,H=D.documentElement,mo=H.classList.contains('mo');
var $$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))},$=function(s,r){return (r||D).querySelector(s)};
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
var pausa=false,ciclos=[];
/* Un solo reloj para todo: cada pieza trabaja nada más cuando se ve */
function vivo(el,fn){var o={on:false,fn:fn};ciclos.push(o);new IntersectionObserver(function(e){o.on=e[e.length-1].isIntersecting;despierta()},{rootMargin:'80px'}).observe(el);return o}
var raf=0,ant=0;
function despierta(){if(!raf&&!pausa&&!D.hidden&&ciclos.some(function(c){return c.on})){ant=performance.now();raf=requestAnimationFrame(paso)}}
function paso(t){raf=0;var dt=Math.min(50,t-ant);ant=t;ciclos.forEach(function(c){if(c.on)c.fn(t/1000,dt/1000)});vel*=.82;if(!pausa&&!D.hidden&&ciclos.some(function(c){return c.on}))raf=requestAnimationFrame(paso)}
D.addEventListener('visibilitychange',despierta);

/* ── Títulos palabra por palabra ── */
function parte(el){
  var n=0;(function v(nodo){[].slice.call(nodo.childNodes).forEach(function(c){
    if(c.nodeType===3){var f=D.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(p){
      if(!p)return;if(/^\s+$/.test(p)){f.appendChild(D.createTextNode(' '));return}
      var a=D.createElement('span'),b=D.createElement('span');a.className='w';a.style.setProperty('--i',n++);b.textContent=p;a.appendChild(b);f.appendChild(a)});nodo.replaceChild(f,c)}
    else if(c.nodeType===1)v(c)})})(el);
  el.style.setProperty('--n',n);
}
if(mo){
  $$('h1,.top h2,.sect h2,.faq h2,.cont h2,.cierre h2,[data-luz]').forEach(parte);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ya');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
  $$('h1,.top h2,.sect h2,.faq h2,.cont h2,.cierre h2,[data-r]').forEach(function(e){io.observe(e)});
  var ver=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('on',e.isIntersecting)})},{threshold:.25});
  $$('[data-on]').forEach(function(e){ver.observe(e)});
}

/* ── Avance ligado al scroll: escribe --p (0 a 1) en cada escena ── */
var esc=mo?$$('[data-p]').map(function(e){return {e:e,t:e.dataset.p,u:-1}}):[],pend=false,vel=0,yA=scrollY;
function mide(){
  pend=false;var h=innerHeight;vel=clamp(vel+scrollY-yA,-160,160);yA=scrollY;
  esc.forEach(function(o){
    var r=o.e.getBoundingClientRect(),p;
    if(r.bottom<-h||r.top>2*h){p=r.top>0?0:1}
    else if(o.t==='pin')p=r.height>h*1.3?clamp(-r.top/(r.height-h),0,1):clamp((h*.85-r.top)/(h*.75),0,1);
    else if(o.t==='cruza')p=clamp((h-r.top)/(h+r.height),0,1);
    else p=clamp((h*.96-r.top)/(h*(+o.e.dataset.l||.6)),0,1);
    p=Math.round(p*1000)/1000;if(p!==o.u){o.u=p;o.e.style.setProperty('--p',p);if(o.f)o.f(p)}
  });
}
function pide(){if(!pend){pend=true;requestAnimationFrame(mide)}}
if(mo){addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);mide()}

/* ── Figuras: se dibujan una vez y las partículas toman su lugar ── */
var R=220;
function dibuja(f){
  var c=D.createElement('canvas');c.width=c.height=R;var g=c.getContext('2d',{willReadFrequently:true});
  g.translate(R/2,R/2);g.scale(R/2.1,R/2.1);g.fillStyle=g.strokeStyle='#fff';g.lineCap=g.lineJoin='round';
  var L=function(w,p){g.lineWidth=w;g.beginPath();p.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.stroke()};
  var B=function(x,y,w,h){g.fillRect(x,y,w,h)},X=function(x,y,w,h){g.clearRect(x,y,w,h)};
  f(g,L,B,X);var d=g.getImageData(0,0,R,R).data,o=[];
  for(var i=0;i<R*R;i++)if(d[i*4+3]>120)o.push(i);return o;
}
var FIG={
  v:function(g,L){L(.3,[[-.5,-.55],[0,.55]]);L(.3,[[.5,-.55],[0,.55]]);g.lineWidth=.035;g.beginPath();g.roundRect(-.97,-.97,1.94,1.94,.5);g.stroke()},
  corp:function(g,L,B,X){B(-.86,-.12,.5,.97);B(-.3,-.92,.62,1.77);B(.38,-.46,.5,1.31);
    for(var y=0;y<9;y++)for(var x=0;x<3;x++)X(-.21+x*.17,-.8+y*.175,.1,.1);
    for(y=0;y<5;y++)for(x=0;x<2;x++){X(-.76+x*.18,-.01+y*.17,.11,.09)}for(y=0;y<7;y++)for(x=0;x<2;x++)X(.48+x*.18,-.34+y*.17,.11,.09);L(.04,[[-.98,.88],[.98,.88]])},
  gob:function(g,L,B){g.beginPath();g.moveTo(0,-.9);g.lineTo(.92,-.38);g.lineTo(-.92,-.38);g.closePath();g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,-.57,.11,0,7);g.fill();g.globalCompositeOperation='source-over';
    B(-.86,-.33,1.72,.1);for(var i=0;i<5;i++)B(-.76+i*.345,-.16,.14,.72);B(-.86,.62,1.72,.09);B(-.98,.76,1.96,.1)},
  esc:function(g,L){g.beginPath();g.moveTo(0,-.66);g.lineTo(.98,-.2);g.lineTo(0,.26);g.lineTo(-.98,-.2);g.closePath();g.fill();
    g.beginPath();g.moveTo(-.54,.1);g.lineTo(0,.36);g.lineTo(.54,.1);g.lineTo(.54,.46);g.quadraticCurveTo(0,.84,-.54,.46);g.closePath();g.fill();L(.045,[[0,-.2],[.82,-.1],[.82,.42]]);L(.12,[[.82,.46],[.82,.66]])},
  campo:function(g,L){for(var i=-5;i<6;i++)L(.045,[[i*.05,.12],[i*.2,.94]]);L(.03,[[-.95,.1],[.95,.1]]);L(.06,[[0,.1],[0,-.5]]);
    [[1,-.42,.62],[-1,-.2,.56]].forEach(function(h){g.save();g.translate(0,h[1]+.08);g.scale(h[0],1);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.08,-h[2],h[2]*1.15,-h[2]*.78);g.quadraticCurveTo(h[2]*.95,.02,0,0);g.fill();g.restore()})},
  ind:function(g){g.save();for(var i=0;i<10;i++){g.rotate(Math.PI/5);g.fillRect(-.13,-.95,.26,.3)}g.restore();g.beginPath();g.arc(0,0,.74,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,0,.5,0,7);g.fill();g.globalCompositeOperation='source-over';g.beginPath();g.arc(0,0,.26,0,7);g.fill()},
  com:function(g,L,B,X){for(var i=0;i<5;i++){g.beginPath();g.moveTo(-.78+i*.312,-.78);g.lineTo(-.78+i*.312+.27,-.78);g.lineTo(-.95+i*.38+.34,-.3);g.arc(-.95+i*.38+.17,-.3,.17,0,Math.PI);g.closePath();g.fill()}
    B(-.8,0,1.6,.85);X(-.62,.14,.72,.46);X(.28,.14,.36,.71);L(.05,[[-.95,.88],[.95,.88]])},
  tab:function(g,L,B){[.4,.62,.5,.86,1.12].forEach(function(h,i){B(-.82+i*.35,.8-h,.24,h)});L(.055,[[-.76,.02],[-.36,-.24],[-.02,-.14],[.34,-.5],[.78,-.82]]);[[-.76,.02],[-.36,-.24],[-.02,-.14],[.34,-.5],[.78,-.82]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],.075,0,7);g.fill()});L(.04,[[-.95,.88],[.95,.88]])}
};
var VS='attribute vec3 a,b;attribute vec4 r;attribute float s;uniform float m,t,z,pt;uniform vec2 u,c,q,e;varying vec3 C;varying float A;'+
'void main(){float k=smoothstep(r.x*.5,r.x*.5+.5,m-s*.05);vec3 p=mix(a,b,k);float h=sin(k*3.1416);'+
'p+=h*vec3(sin(p.y*3.+r.y*6.3+t)*.5,cos(p.x*3.+r.z*6.3)*.42,(r.y-.5)*1.6);'+
'p.xy+=.011*vec2(sin(t*1.3+r.y*40.),cos(t*1.1+r.z*40.));'+
'float g=sin(t*.42)*.34+q.x*.35,f=q.y*.2,X=p.x*cos(g)+p.z*sin(g),Z=p.z*cos(g)-p.x*sin(g),Y=p.y*cos(f)-Z*sin(f);'+
'float w=1./(1.+Z*.32);vec2 S=c+vec2(X,Y)*w*z;'+ /* pixeles */
'vec2 d=S-e;float l=length(d),i=exp(-l*l/(z*z*.07));S+=normalize(d+.001)*i*z*.2;'+
'gl_Position=vec4(S.x/u.x*2.-1.,1.-S.y/u.y*2.,0.,1.);gl_PointSize=pt*(.7+r.w*.9)*w;'+
'C=mix(vec3(.18,.9,.66),vec3(.9,.97,.94),smoothstep(-.12,.12,p.x+(r.z-.5)*.2));float o=step(.9,r.w);A=mix(.5+.5*r.y,.3,o)*(1.-s)+s*h*.5;}';
var FS='precision mediump float;varying vec3 C;varying float A;uniform float L;void main(){float d=L>.5?1.:smoothstep(.5,.3,length(gl_PointCoord-.5));gl_FragColor=vec4(C*A*d,A*d);}';

function campo(cv){
  var sec=cv.parentNode,fig=$('.fig',sec),gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl)return;
  var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);
  if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;
  gl.useProgram(P);sec.classList.add('gl');
  var chico=innerWidth<700,N=chico?4200:9000,M=N*2,i;
  var rr=new Float32Array(M*4),ss=new Float32Array(M),ix=new Uint16Array(M),az=function(){return Math.random()};
  for(i=0;i<N;i++){var q=[az(),az(),az(),az()];rr.set(q,i*4);rr.set(q,(i+N)*4);ss[i+N]=1;ix[i*2]=i;ix[i*2+1]=i+N}
  var buf=function(n,d,v){var b=gl.createBuffer(),l=gl.getAttribLocation(P,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,d,gl.FLOAT,false,0,0);return b};
  buf('r',4,rr);buf('s',1,ss);
  var polvo=function(){return [(az()-.5)*6,(az()-.5)*3.2,(az()-.5)*1.4]};
  function toma(n){
    var px=toma[n]||(toma[n]=dibuja(FIG[n])),o=new Float32Array(M*3),lado=R/2.1;
    for(var i=0;i<N;i++){var p;if(rr[i*4+3]>.9)p=polvo();else{var k=px[az()*px.length|0];p=[((k%R)+az()-R/2)/lado,((k/R|0)+az()-R/2)/lado,(az()-.5)*.26]}o.set(p,i*3);o.set(p,(i+N)*3)}
    return o;
  }
  var sueltas=new Float32Array(M*3);for(i=0;i<N;i++){var p=polvo();sueltas.set(p,i*3);sueltas.set(p,(i+N)*3)}
  var orden=(cv.dataset.f||'v').split(','),n=0,de=sueltas,a=toma(orden[0]),ba=buf('a',3,de),bb=buf('b',3,a),m=mo?0:1,reposo=0;
  var eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  var U={};['m','t','z','pt','u','c','q','e','L'].forEach(function(k){U[k]=gl.getUniformLocation(P,k)});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var dpr=Math.min(devicePixelRatio||1,2),W,Hh,cx,cy,z;
  function talla(){var r=cv.getBoundingClientRect(),f=fig.getBoundingClientRect();W=r.width;Hh=r.height;var nw=Math.round(W*dpr),nh=Math.round(Hh*dpr);if(cv.width!==nw||cv.height!==nh){cv.width=nw;cv.height=nh;gl.viewport(0,0,nw,nh)}cx=f.left-r.left+f.width/2;cy=f.top-r.top+f.height/2;z=Math.min(f.width,f.height)/2*.94}
  var qx=0,qy=0,tx=0,ty=0,ex=-9999,ey=-9999;
  if(mo)sec.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=cv.getBoundingClientRect();ex=e.clientX-r.left;ey=e.clientY-r.top;tx=ex/r.width*2-1;ty=ey/r.height*2-1});
  sec.addEventListener('pointerleave',function(){ex=ey=-9999;tx=ty=0});
  var pal=$('[data-pal]',sec),nom=(cv.dataset.n||'').split(',');
  function nombra(){if(!pal)return;pal.textContent=nom[n];if(mo)pal.animate([{transform:'translateY(70%)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.7,.1,1)'})}
  function pinta(t){
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.m,m*1.06);gl.uniform1f(U.t,t);gl.uniform1f(U.z,z);gl.uniform1f(U.pt,(chico?2.1:2.5)*dpr);
    gl.uniform2f(U.u,W,Hh);gl.uniform2f(U.c,cx,cy);gl.uniform2f(U.q,qx,qy);gl.uniform2f(U.e,ex,ey);
    gl.uniform1f(U.L,0);gl.drawArrays(gl.POINTS,0,N);if(m<1){gl.uniform1f(U.L,1);gl.drawElements(gl.LINES,M,gl.UNSIGNED_SHORT,0)}
  }
  function sigue(){n=(n+1)%orden.length;de=a;a=toma(orden[n]);gl.bindBuffer(gl.ARRAY_BUFFER,ba);gl.bufferData(gl.ARRAY_BUFFER,de,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);m=0;reposo=0;nombra()}
  /* Las demás figuras se preparan una por una cuando el navegador está libre */
  var falta=orden.slice(1),libre=window.requestIdleCallback||function(f){setTimeout(f,200)};
  if(mo)(function prep(){var k=falta.shift();if(k)libre(function(){if(!toma[k])toma[k]=dibuja(FIG[k]);prep()})})();
  talla();new ResizeObserver(function(){talla();pinta(0)}).observe(sec);pinta(0);
  if(mo)vivo(sec,function(t,dt){
    qx+=(tx-qx)*Math.min(1,dt*4);qy+=(ty-qy)*Math.min(1,dt*4);
    if(m<1)m=Math.min(1,m+dt/1.9);else if(orden.length>1&&(reposo+=dt)>2.1)sigue();
    pinta(t);
  });
}

/* ── Horizonte: vuelo hacia adelante ── */
function horizonte(cv){
  var g=cv.getContext('2d'),d=0,W,Hh,dpr=Math.min(devicePixelRatio||1,2);
  function talla(){W=cv.clientWidth;Hh=cv.clientHeight;cv.width=W*dpr;cv.height=Hh*dpr;pinta()}
  function pinta(){
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,Hh);
    var c=W*(+cv.dataset.c||.5),paso=Math.max(64,W/13),i;g.lineWidth=2;
    for(i=-40;i<=40;i++){var x=c+i*paso;g.globalAlpha=clamp(1-Math.abs(i)/26,.14,.95);g.strokeStyle=i%2?'#2EE6A8':'#DCE9E4';g.beginPath();g.moveTo(c+i*paso*.045,0);g.lineTo(x+(x-c)*.6,Hh*1.0);g.stroke()}
    g.strokeStyle='#2EE6A8';
    for(i=0;i<14;i++){var s=((i+d)%14)/14,y=Hh*Math.pow(s,3.1);g.globalAlpha=.08+s*.72;g.lineWidth=.8+s*2.4;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.globalAlpha=1;
  }
  new ResizeObserver(talla).observe(cv);
  vivo(cv,function(t,dt){d=(d+dt*.75+Math.min(Math.abs(vel),60)*.004)%14;pinta()});
}

/* ── Sectores: renglones que corren con el scroll ── */
function cinta(box){
  var f=$$('.fila',box).map(function(e,i){e.innerHTML+=e.innerHTML;return {e:e,x:0,s:i%2?-1:1,w:0}});
  var m=function(){f.forEach(function(o){o.w=o.e.scrollWidth/2})};m();new ResizeObserver(m).observe(box);if(D.fonts)D.fonts.ready.then(m);
  var emp=0;
  vivo(box,function(t,dt){emp+=(vel-emp)*.14;f.forEach(function(o){if(!o.w)return;o.x=(o.x+o.s*(dt*46+emp*.55))%o.w;var x=o.x>0?o.x-o.w:o.x;o.e.style.transform='translate3d('+x.toFixed(1)+'px,0,0) skewX('+clamp(-emp*.12*o.s,-7,7).toFixed(2)+'deg)'})});
}
/* ── La empresa: 1 entendemos, 2 desarrollamos, 3 entregamos y lo usa el cliente, 4 uno para cada sector ── */
function obra(c){
  var li=$$('.actos li',c),cs=$('.cs',c),caos=$('.caos',c),txt=$('.dice i',c),ver2=$('.dice span',c),ask=$('.z4 p',c),ok=$('.ok',c),esce=$('.esce',c),gente={};
  $$('.gente',c).forEach(function(g){gente[g.dataset.q]=g});
  var VIA=['WhatsApp','Correo','Teléfono'],folio=1042,cols=[[],[],[]],acto=0,reloj=0,tic=0,turno=0,frase=txt.textContent,alerta=ask.textContent,tope=1;
  function pone(){cols.forEach(function(q,i){q.forEach(function(d,k){d.style.left=(5.6+i*31.2)+'%';d.style.top=(27+k*14.6)+'%'})})}
  function llena(d){d.innerHTML='<b>Pedido '+folio+'</b><span>'+VIA[folio%3]+'</span>';d.classList.toggle('tarde',folio===1048);folio++}
  for(var i=0;i<7;i++){var d=D.createElement('div');d.style.setProperty('--n',i);cs.appendChild(d);llena(d);cols[i<2?2:i<4?1:0].push(d)}
  pone();
  function lleva(q,d){var g=gente[q];g.style.left=(parseFloat(d.style.left)+12)+'%';g.style.top=(parseFloat(d.style.top)+7)+'%';d.classList.add('mv');setTimeout(function(){d.classList.remove('mv')},850)}
  function mueve(){
    var t=turno++%3,d;
    if(t===0){d=cols[1].shift();cols[2].push(d);pone();lleva('almacen',d)}
    else if(t===1){d=cols[0].shift();cols[1].push(d);pone();lleva('almacen',d)}
    else{d=cols[2].shift();d.style.opacity=0;setTimeout(function(){d.style.transition='none';llena(d);cols[0].push(d);pone();d.style.transform='translateY(-60%)';d.offsetWidth;d.style.transition='';d.style.opacity='';d.style.transform='';lleva('ventas',d)},380);pone()}
  }
  function arranca(){
    reloj=0;esce.classList.remove('go');caos.classList.toggle('ord',acto!==1);ver2.textContent='';
    esce.offsetWidth;if(mo&&acto===2)esce.classList.add('go');
    ask.textContent=alerta;ok.style.visibility='';ok.classList.remove('ya2');tic=-1.6;
  }
  function cambia(n){if(n===acto)return;acto=n;c.dataset.a=n;var v=n===1?0:n===4?2:1;li.forEach(function(e,i){e.classList.toggle('es',i===v)});arranca()}
  /* Avance: 0 misión · .26 desarrollo · .5 entrega · .76 visión */
  var C=[0,.26,.76,1];
  c.avance=function(p){
    var n=p<.26?1:p<.5?2:p<.76?3:4;
    if(!(n===2&&acto===3&&tope===2))cambia(n);tope=n;
    li.forEach(function(e,i){e.style.setProperty('--s',clamp((p-C[i])/(C[i+1]-C[i]),0,1).toFixed(3))});
  };
  $$('.actos button',c).forEach(function(b,i){b.addEventListener('click',function(){
    if(!mo||c.offsetHeight<innerHeight*1.5){cambia([1,2,4][i]);return}
    scrollTo({top:c.getBoundingClientRect().top+scrollY+(c.offsetHeight-innerHeight)*(C[i]+.04),behavior:'smooth'})})});
  if(!mo){cambia(4);return}
  cambia(1);
  vivo(esce,function(t,dt){
    reloj+=dt;
    if(acto===1){ver2.textContent=frase.slice(0,Math.floor(Math.max(0,reloj-.5)*30));caos.classList.toggle('ord',reloj>4.2);if(reloj>14)arranca()}
    else if(acto===2){if(reloj>11.5)cambia(3)} /* si la persona no se mueve, la entrega llega sola */
    else if(acto===3){
      if((tic+=dt)>1.45){tic=0;mueve()}
      var f=(reloj+5)%9,g=gente.direccion,hecho=f>=2.2&&f<8.2&&reloj>3;
      if(reloj>2.6&&!hecho){g.style.left='79%';g.style.top='86%'}else if(hecho&&f>3){g.style.left='76%';g.style.top='85%'}
      ok.classList.toggle('ya2',f>1.8&&f<2.2);
      if(ok.style.visibility!==(hecho?'hidden':'')){ok.style.visibility=hecho?'hidden':'';ask.textContent=hecho?'Cliente avisado. Quedó registrado quién lo hizo y cuándo.':alerta}
    }
  });
}
$$('[data-obra]').forEach(function(c){obra(c);esc.forEach(function(o){if(o.e===c){o.f=c.avance;o.u=-1}})});
if(mo)mide();

$$('canvas.campo').forEach(function(c){try{campo(c)}catch(e){c.parentNode.classList.remove('gl')}});
if(mo){
  $$('canvas.hz').forEach(horizonte);$$('.cinta').forEach(cinta);
}
/* Pausa para quien lo necesite */
$$('[data-pausa]').forEach(function(b){b.addEventListener('click',function(){pausa=!pausa;H.classList.toggle('pausa',pausa);b.setAttribute('aria-pressed',pausa);b.lastChild.textContent=pausa?'Reanudar movimiento':'Pausar movimiento';despierta()})});
})();
