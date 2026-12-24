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
  [0,'ok','Sin cambio','Nadie se va por el precio, pero tus costos sí suben cada año.'],
  [5,'ok','Conviene','Avisa con tiempo, explica en qué se nota y ofrece plazos a quien lo pida.'],
  [8,'warn','Conviene, con cuidado','Hazlo en dos partes y habla antes con las familias que ya lo están dudando.'],
  [12,'bad','Mejor no','Pierdes más alumnos de los que compensa el aumento. Busca el ingreso por otro lado.']];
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

/* Contacto: arma el correo en el dispositivo de la persona */
var msg=$('#msg'),aviso=$('#aviso'),org=$('#org');
function texto(){
  var niv=[].slice.call(document.querySelectorAll('.ops input:checked')).map(function(c){return c.value}),L=[];
  [['Nombre','#nom'],['Institución','#org'],['Puesto','#pue'],['Ciudad','#ciu']].forEach(function(f){var v=$(f[1]).value.trim();if(v)L.push(f[0]+': '+v)});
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
