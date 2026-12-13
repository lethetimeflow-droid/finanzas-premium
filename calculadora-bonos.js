"use strict";
function bond(x){
 const {nominal,price,coupon,freq,years,tax,gainTax,fee}=x;
 if(![nominal,price,coupon,freq,years,tax,gainTax,fee].every(Number.isFinite)||nominal<=0||nominal>1e12||price<.01||price>1000||coupon<0||coupon>100||![1,2,4,12].includes(freq)||years<=0||years>100||tax<0||tax>100||gainTax<0||gainTax>100||fee<0||fee>1e12)throw Error("Revisa los importes, porcentajes y plazo.");
 const n=Math.round(years*freq);
 if(n<1||Math.abs(years*freq-n)>1e-5)throw Error("El plazo debe contener un número entero de periodos de cupón.");
 const cost=nominal*price/100+fee, gross=nominal*coupon/100, net=gross*(1-tax/100), redemptionTax=Math.max(0,nominal-cost)*gainTax/100, redemption=nominal-redemptionTax;
 function irr(payment,principal){
   let lo=-50,hi=50;
   for(let i=0;i<160;i++){
     const mid=(lo+hi)/2;let pv=principal*Math.exp(-mid*n);
     if(payment>0)for(let k=1;k<=n;k++)pv+=payment*Math.exp(-mid*k);
     if(pv>cost)lo=mid;else hi=mid;
   }
   return Math.expm1((lo+hi)/2*freq)*100;
 }
 return {n,cost,gross,net,monthly:net/12,cashYield:net/cost*100,grossCoupons:gross/freq*n,netCoupons:net/freq*n,redemptionTax,redemption,total:net/freq*n+redemption,profit:net/freq*n+redemption-cost,ytm:irr(gross/freq,nominal),netYtm:irr(net/freq,redemption)};
}
function paymentDate(start,k,months){
 const [y,m,d]=start.split("-").map(Number);
 const target=new Date(Date.UTC(y,m-1+k*months,1));
 const last=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();
 target.setUTCDate(Math.min(d,last));
 return target.toISOString().slice(0,10);
}

const $=id=>document.getElementById(id);
const form=$("bond-form");
function setDate(){const d=new Date();$("start").value=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
function clearResults(){for(const id of ["cost","gross","net","monthly","cashYield","grossCoupons","netCoupons","redemptionTax","redemption","total","profit","ytm","netYtm"])$("out-"+id).textContent="—";$("schedule").replaceChildren();for(const id of ["coupon","principal"]){$(id+"-share").textContent="";$(id+"-bar").style.width="0%";}}
function render(){
 $("error").textContent="";
 try{
 if(!form.checkValidity())throw Error("Completa todos los campos con valores válidos.");
 const x=Object.fromEntries(["nominal","price","coupon","freq","years","tax","gainTax","fee"].map(id=>[id,Number($(id).value)]));
 const r=bond(x), currency=$("currency").value, start=$("start").value;
 const fmt=new Intl.NumberFormat("es-ES",{style:"currency",currency});
 const percent=new Intl.NumberFormat("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2});
 for(const id of ["cost","gross","net","monthly","cashYield","grossCoupons","netCoupons","redemptionTax","redemption","total","profit","ytm","netYtm"])$("out-"+id).textContent=["ytm","netYtm","cashYield"].includes(id)?percent.format(r[id])+" %":fmt.format(r[id]);
 for(const [id,value] of [["coupon",r.netCoupons],["principal",r.redemption]]){const share=r.total>0?value/r.total*100:0;$(id+"-share").textContent=percent.format(share)+" %";$(id+"-bar").style.width=share+"%";}
 const rows=document.createDocumentFragment(),perGross=r.gross/x.freq,perNet=r.net/x.freq;
 for(let k=1;k<=r.n;k++){const tr=document.createElement("tr"),principal=k===r.n?r.redemption:0;const date=paymentDate(start,k,12/x.freq).split("-").reverse().join("/");for(const value of [date,fmt.format(perGross),fmt.format(perNet),fmt.format(principal),fmt.format(k*perNet+principal)]){const td=document.createElement("td");td.textContent=value;tr.append(td);}rows.append(tr);}
 $("schedule").replaceChildren(rows);
 }catch(e){clearResults();$("error").textContent=e.message;}
}
form.addEventListener("submit",e=>{e.preventDefault();render();});form.addEventListener("input",()=>{clearResults();$("error").textContent="Pulsa Calcular rentabilidad para actualizar.";});form.addEventListener("reset",()=>setTimeout(()=>{setDate();render();},0));setDate();render();
