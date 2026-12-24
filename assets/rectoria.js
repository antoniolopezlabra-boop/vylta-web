/* RectorIA: ejemplo ilustrativo de la portada y formulario de contacto. No guarda ni envía datos. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)},TOTAL=240;
var aula=$('#alumnos'),rango=$('#sube');
/* Orden fijo y disperso, para que los lugares vacíos no se junten en una esquina */
for(var i=0,p=[];i<TOTAL;i++){var n=document.createElement('i');aula.appendChild(n);p.push(n)}
var orden=p.map(function(_,k){return k*97%TOTAL});
var num=function(v){return (v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('es-MX',{minimumFractionDigits:1,maximumFractionDigits:1})+' %'};
var DICE=[
  [0,'ok','Sin cambio','Nadie se va, pero tus costos sí suben.'],
  [5,'ok','Conviene','Avisa con tiempo y ofrece plazos.'],
  [8,'warn','Conviene, con cuidado','Hazlo en dos partes y habla antes con quien duda.'],
  [12,'bad','Mejor no','Se van demasiados. Busca el ingreso por otro lado.']];
function pinta(){
  var x=+rango.value,cae=x*.35+Math.pow(Math.max(0,x-5),2)*.11,van=Math.round(TOTAL*cae/100),quedan=TOTAL-van;
  orden.forEach(function(k,j){p[k].className=j<van?'va':'';p[k].style.setProperty('--d',Math.min(j,30))});
  $('#sube-v').textContent=x?'+'+x+' %':'Igual';
  $('#quedan').textContent=quedan+' de '+TOTAL;
  $('#ingreso').textContent=num(((1+x/100)*quedan/TOTAL-1)*100);
  var d=DICE.filter(function(r){return x<=r[0]})[0],c=$('#dicta');
  c.dataset.t=d[1];c.querySelector('b').textContent=d[2];c.querySelector('span').textContent=d[3];
  rango.setAttribute('aria-valuetext',(x?'Subir '+x+' por ciento':'Sin aumento')+'. '+d[2]);
}
rango.addEventListener('input',pinta);pinta();

var $$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
/* Pantallas: pestañas con flechas del teclado */
var tabs=$$('.tabs [role=tab]');
function abre(t,foco){tabs.forEach(function(x){var si=x===t;x.setAttribute('aria-selected',si);x.tabIndex=si?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!si});
  $('#lema').textContent=t.dataset.l;if(foco)t.focus();var c=t.parentNode;c.scrollTo({left:t.offsetLeft-c.offsetLeft-20,behavior:'smooth'})}
tabs.forEach(function(t,i){t.addEventListener('click',function(){abre(t)});
  t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();abre(tabs[(i+d+tabs.length)%tabs.length],true)}})});
function di(id,b,t){var r=$(id);r.querySelector('b').textContent=b;r.querySelector('span').textContent=t}

/* 1. ¿Contra quién compites? Cada punto es una escuela con tres rasgos fijos */
var mapa=$('#mapa'),N=60,esc=[];
for(var k=0;k<N;k++){
  var e={nivel:k<27,precio:k<13||(k>27&&k%3===0),cerca:k<6||(k>13&&k%4===1)},a=k*2.39996,r=e.cerca?25+k*7%7:37+k*5%11,q=document.createElement('i');
  q.style.left=50+r*Math.cos(a)+'%';q.style.top=50+r*Math.sin(a)+'%';mapa.appendChild(q);e.el=q;esc.push(e)}
var fil=$$('#filtros button');
function filtra(){
  var on=fil.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.dataset.f}),n=0;
  esc.forEach(function(e){var si=on.every(function(f){return e[f]});if(si)n++;e.el.className=!on.length?'':si?'si':'no'});
  di('#r1-j',n+(' escuelas'),on.length===3?'Esta es tu competencia real. Con ellas sí vale la pena compararte.':on.length?'Vas bien. Sigue quitando las que no compiten contigo.':'Son todas las de la ciudad. ¿De verdad compites con todas?')}
fil.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');filtra()})});filtra();

/* 2. ¿Conviene abrir otro grupo? */
var salon=$('#salon'),META=15,bancas=[];
for(k=1;k<=24;k++){(function(n){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n+(n===1?' alumno':' alumnos'));b.addEventListener('click',function(){sienta(n===hay?n-1:n)});salon.appendChild(b);bancas.push(b)})(k)}
var hay=0;
function sienta(n){hay=n;bancas.forEach(function(b,i){b.className=i<n?'si':''});$('#lleno').style.width=n/24*100+'%';
  var f=META-n;
  if(f>0)di('#r2-j',n+(n===1?' alumno':' alumnos'),f===1?'Falta 1 para que el grupo se pague solo.':'Faltan '+f+' para que el grupo se pague solo. Todavía no lo abras.');
  else di('#r2-j',n+' alumnos',f===0?'Aquí se paga solo. Ya puedes abrirlo.':'Se paga solo, y '+(-f===1?'1 lugar más ya deja':-f+' lugares más ya dejan')+' ganancia.')}
sienta(8);

/* 3. ¿Qué harías primero? */
var ops=$$('#elige button'),val=$('#valen'),fi=$$('li',val);
ops.forEach(function(b,i){b.addEventListener('click',function(){
  ops.forEach(function(x){x.setAttribute('aria-checked',x===b)});val.classList.add('ya');fi.forEach(function(l,j){l.className=i===j&&i?'tu':''});
  if(i===0)di('#r3-j','Buena elección','Es lo que más vale en este ejemplo, y no le sube el precio a nadie.');
  else di('#r3-j','Suma, pero no es lo primero','En este ejemplo, llenar los lugares vacíos vale '+(i===1?'más del doble.':'tres veces más.'))})});

/* Para quién es */
var pers=$$('#quienes button'),pr=$('#preg');
pers.forEach(function(b){b.addEventListener('click',function(){pers.forEach(function(x){x.setAttribute('aria-checked',x===b)});pr.textContent=b.dataset.q;pr.classList.remove('n');void pr.offsetWidth;pr.classList.add('n')})});

/* Contacto: arma el correo en el dispositivo de la persona */
var msg=$('#msg'),aviso=$('#aviso'),org=$('#org');
function texto(){
  var niv=[].slice.call(document.querySelectorAll('.ops input:checked')).map(function(c){return c.value}),L=[];
  [['Nombre','#nom'],['Institución','#org']].forEach(function(f){var v=$(f[1]).value.trim();if(v)L.push(f[0]+': '+v)});
  if(niv.length)L.push('Niveles: '+niv.join(', '));
  return 'Quiero conocer RectorIA para mi escuela.\n\n'+L.join('\n')+(msg.value.trim()?'\n\n'+msg.value.trim():'');
}
function falta(){if(org.value.trim())return false;aviso.textContent='Escribe el nombre de tu institución para preparar el mensaje.';org.setAttribute('aria-invalid','true');org.focus();return true}
org.addEventListener('input',function(){org.removeAttribute('aria-invalid')});
$('#form').addEventListener('submit',function(e){
  e.preventDefault();if(falta())return;
  if(window.vfunnel)vfunnel('corp_contact');
  location.href='mailto:hola@vylta.lat?subject='+encodeURIComponent('RectorIA para '+org.value.trim())+'&body='+encodeURIComponent(texto());
  aviso.textContent='Revisa tu correo: solo falta darle Enviar. Si no se abrió, copia el mensaje y mándalo a hola@vylta.lat.';
});
$('#copiar').addEventListener('click',function(){
  if(falta())return;
  navigator.clipboard.writeText(texto()).then(function(){aviso.textContent='Mensaje copiado. Pégalo en un correo a hola@vylta.lat.'},function(){aviso.textContent='No se pudo copiar. Escríbenos a hola@vylta.lat.'});
});
})();
