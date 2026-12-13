"use strict";
const form=document.querySelector('#calc-form'), panel=document.querySelector('#output');
const euro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}), pct=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:2});
const money=n=>euro.format(n);
function calculate(kind,x){
 if(kind==='dividendos'){
  const cost=x.shares*x.price,gross=x.shares*x.dividend,tax=gross*x.tax/100,net=gross-tax;
  return {metrics:[['Neto anual',money(net)],['Media mensual neta',money(net/12)],['Capital invertido',money(cost)],['Rentabilidad bruta',pct.format(gross/cost)],['Retención estimada',money(tax)],['Rentabilidad neta',pct.format(net/cost)]],
  ratio:gross?net/gross:0,caption:'Del dividendo bruto anual de '+money(gross)+', recibirías '+money(net)+'.',
  headers:['Pagos iguales','Bruto por pago','Retención','Neto por pago'],
  rows:['Anual','Semestral','Trimestral','Mensual'].map((name,i)=>[name,...[gross,tax,net].map(n=>money(n/[1,2,4,12][i]))])};
 }
 const goal=x.spend*1200/x.withdraw, rate=Math.expm1(Math.log1p(x.rate/100)/12);
 let bal=x.capital,months=0;
 const rows=[['Hoy',money(bal),money(Math.max(0,goal-bal))]];
 while(bal<goal && months<1200){
  bal=bal*(1+rate)+x.saving;
  months++;
  if(months%12===0 || bal>=goal)rows.push([months%12?'Mes '+months:'Año '+months/12,money(bal),money(Math.max(0,goal-bal))]);
 }
 const y=Math.floor(months/12),m=months%12;
 const duration=[y?y+(y===1?' año':' años'):'',m?m+(m===1?' mes':' meses'):''].filter(Boolean).join(' y ');
 return {metrics:[['Capital objetivo',money(goal)],['Plazo estimado',bal<goal?'No se alcanza en 100 años':months?duration:'Alcanzado'],['Capital pendiente',money(Math.max(0,goal-x.capital))],['Gasto anual',money(x.spend*12)]],
 ratio:Math.min(1,x.capital/goal),caption:'Con tu capital actual cubres el '+pct.format(x.capital/goal)+' del objetivo.',
 headers:['Periodo','Capital en euros de hoy','Pendiente'],rows};
}
function node(tag,value,cls){
 const n=document.createElement(tag); n.textContent=value;if(cls)n.className=cls;return n;
}
function render(){
 const error=document.querySelector('#calc-error');
 panel.hidden=true;
 if(!form.checkValidity()){error.textContent='Revisa los campos marcados antes de calcular.';return;}
 const x=Object.fromEntries([...form.querySelectorAll('input')].map(e=>[e.id,e.valueAsNumber]));
 const r=calculate(form.dataset.kind,x);
 error.textContent='';
 document.querySelector('#calc-metrics').replaceChildren(...r.metrics.map(([label,value])=>{
  const n=node('div','','fp-metric'); n.append(node('span',label),node('strong',value));return n;
 }));
 document.querySelector('#caption').textContent=r.caption;
 document.querySelector('progress').value=r.ratio;
 const line=(values,heading=false)=>{
  const row=node('tr','');
  values.forEach((v,i)=>{const c=node(heading||!i?'th':'td',v);if(heading||!i)c.scope=heading?'col':'row';row.append(c)});
  return row;
 };
 document.querySelector('thead').replaceChildren(line(r.headers,true));
 document.querySelector('tbody').replaceChildren(...r.rows.map(v=>line(v)));
 panel.hidden=false;
}
form.onsubmit=e=>{e.preventDefault();render();if(!panel.hidden)panel.focus()};
form.oninput=()=>{panel.hidden=true;document.querySelector('#calc-error').textContent='Pulsa Calcular para ver el nuevo resultado.'};
form.onreset=()=>{panel.hidden=true;setTimeout(render,0)};
render();
