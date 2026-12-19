"use strict";
function calculate(kind,x){
 const vals=Object.values(x);
 if(!vals.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e12))throw Error("Introduce valores numéricos válidos.");
 const nonneg=(...a)=>a.every(v=>v>=0);
 const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const eff=a=>Math.expm1(Math.log1p(a/100)/12);
 const annuity=(r,n)=>Math.abs(r)<1e-12?n:Math.expm1(n*Math.log1p(r))/r;
 const pvAnnuity=(r,n)=>Math.abs(r)<1e-12?n:-Math.expm1(-n*Math.log1p(r))/r;
 let metrics,rows=[],headers=[];
 if(kind==="interes-compuesto"){
  if(!nonneg(x.initial,x.monthly)||!integer(x.years,1,80)||x.rate<=-100||x.rate>100||x.inflation<=-100||x.inflation>100)throw Error("Revisa el plazo, capital y porcentajes.");
  const r=eff(x.rate);let balance=x.initial;
  headers=["Año","Capital aportado","Saldo nominal","Saldo en euros de hoy"];
  for(let y=1;y<=x.years;y++){for(let m=0;m<12;m++)balance=balance*(1+r)+x.monthly;rows.push([y,x.initial+x.monthly*y*12,balance,balance/(1+x.inflation/100)**y]);}
  const paid=x.initial+x.monthly*x.years*12;
  metrics=[["Capital final",balance],["Total aportado",paid],["Rendimiento acumulado",balance-paid],["Capital en euros de hoy",balance/(1+x.inflation/100)**x.years]];
 }else if(kind==="jubilacion"){
  if(!nonneg(x.expense,x.pension,x.other,x.savings)||!integer(x.duration,1,60)||x.realRate<=-100||x.realRate>30)throw Error("Revisa ingresos, gastos, plazo y rentabilidad real.");
  const gap=Math.max(0,x.expense-x.pension-x.other),r=eff(x.realRate),n=x.duration*12,capital=gap*pvAnnuity(r,n);
  let balance=capital;headers=["Año","Retiradas del año","Capital restante estimado"];
  for(let y=1;y<=x.duration;y++){for(let m=0;m<12;m++)balance=balance*(1+r)-gap;rows.push([y,gap*12,y===x.duration?0:Math.max(0,balance)]);}
  metrics=[["Déficit mensual",gap],["Capital objetivo al jubilarte",capital],["Ahorro adicional necesario",Math.max(0,capital-x.savings)],["Cobertura del capital objetivo",capital===0?100:x.savings/capital*100,"%"]];
 }else if(kind==="patrimonio-neto"){
  if(!nonneg(...vals))throw Error("Introduce importes iguales o superiores a cero.");
  const assets=x.cash+x.investments+x.property+x.otherAssets,debts=x.mortgage+x.loans+x.otherDebts;
  metrics=[["Activos totales",assets],["Deudas totales",debts],["Patrimonio neto",assets-debts],["Deuda sobre activos",assets>0?debts/assets*100:null,"%"]];
  headers=["Concepto","Importe"];
  rows=[["Liquidez",x.cash],["Inversiones",x.investments],["Inmuebles",x.property],["Otros activos",x.otherAssets],["Hipotecas",x.mortgage],["Préstamos",x.loans],["Otras deudas",x.otherDebts]];
 }else if(kind==="depositos"){
  if(!nonneg(x.capital,x.rate,x.tax)||x.rate>100||x.tax>100||!integer(x.months,1,120))throw Error("Revisa capital, TIN, plazo y retención.");
  const gross=x.capital*x.rate/100*x.months/12, tax=gross*x.tax/100,net=gross-tax;
  metrics=[["Interés bruto total",gross],["Retención estimada",tax],["Interés neto total",net],["Importe final",x.capital+net],["Rentabilidad neta del plazo",x.capital>0?net/x.capital*100:null,"%"],["Equivalente neto mensual",net/x.months]];
  headers=["Mes","Interés bruto acumulado","Interés neto acumulado"];
  for(let m=1;m<=x.months;m++)rows.push([m,gross*m/x.months,net*m/x.months]);
 }else if(kind==="hipotecas"){
  if(!nonneg(x.principal,x.rate)||x.principal<=0||x.rate>100||!integer(x.years,1,50))throw Error("Revisa el préstamo, TIN y plazo.");
  const n=x.years*12,r=x.rate/1200,quota=x.principal/pvAnnuity(r,n);
  let remaining=x.principal,total=0,totalInterest=0;
  headers=["Mes","Cuota","Interés","Amortización","Capital pendiente"];
  for(let m=1;m<=n;m++){const interest=remaining*r,principal=m===n?remaining:Math.min(remaining,quota-interest),payment=interest+principal;remaining=Math.max(0,remaining-principal);total+=payment;totalInterest+=interest;rows.push([m,payment,interest,principal,remaining]);}
  metrics=[["Cuota mensual estimada",quota],["Intereses totales",totalInterest],["Importe total pagado",total],["Capital prestado",x.principal]];
 }else throw Error("Herramienta no disponible.");
 if(!metrics.every(m=>m[1]===null||Number.isFinite(m[1]))||!rows.every(row=>row.every(v=>typeof v==="string"||Number.isFinite(v))))throw Error("El resultado excede el rango de cálculo.");
 return {metrics,headers,rows};
}
const form=document.getElementById("calc-form");
const money=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",minimumFractionDigits:2});const number=new Intl.NumberFormat("es-ES",{maximumFractionDigits:2,minimumFractionDigits:2});const fmt=(v,u)=>v===null?"No disponible":u==="%"?number.format(v)+" %":money.format(v);
function render(){const error=document.getElementById("calc-error"),metrics=document.getElementById("calc-metrics"),thead=document.getElementById("calc-thead"),tbody=document.getElementById("calc-tbody");error.textContent="";metrics.replaceChildren();thead.replaceChildren();tbody.replaceChildren();try{if(!form.checkValidity())throw Error("Completa todos los campos correctamente.");const x=Object.fromEntries(Array.from(form.querySelectorAll("input")).map(e=>[e.id,e.valueAsNumber]));const result=calculate(form.dataset.kind,x);for(const [label,value,unit] of result.metrics){const div=document.createElement("div");div.className="fp-metric";const span=document.createElement("span"),strong=document.createElement("strong");span.textContent=label;strong.textContent=fmt(value,unit);div.append(span,strong);metrics.append(div);}const hr=document.createElement("tr");for(const label of result.headers){const th=document.createElement("th");th.scope="col";th.textContent=label;hr.append(th);}thead.append(hr);const fragment=document.createDocumentFragment();for(const row of result.rows){const tr=document.createElement("tr");row.forEach((v,i)=>{const td=document.createElement("td");td.textContent=i===0?String(v):money.format(v);tr.append(td);});fragment.append(tr);}tbody.append(fragment);}catch(e){error.textContent=e.message;}}
form.addEventListener("submit",e=>{e.preventDefault();render();});form.addEventListener("input",()=>{document.getElementById("calc-error").textContent="Pulsa Calcular para actualizar los resultados.";});form.addEventListener("reset",()=>setTimeout(render,0));
// Keep all inputs local. Only enable editing after the submit handler is in place.
form.querySelectorAll("input[disabled], button[disabled]").forEach(control => { control.disabled = false; });
const loading = document.getElementById("calc-loading");
if (loading) loading.remove();
render();
