'use strict';
const ids=['length','width','height','gs','dr','emin','emax','water','unit','precision'];
const el=id=>document.getElementById(id);
const defaults={length:'300',width:'300',height:'200',gs:'2.65',dr:'70',emin:'0.367',emax:'0.692',water:'50',unit:'mm',precision:'3',mode:'sat'};
let lastReport='';
const getMode=()=>document.querySelector('input[name="mode"]:checked').value;
function calculate(){
 const data=Object.fromEntries(ids.map(id=>[id,el(id).value]));data.mode=getMode();
 const raw=['length','width','height','gs','dr','emin','emax','water'];
 const x=Object.fromEntries(raw.map(k=>[k,Number(data[k])]));
 let err='';
 if(raw.some(k=>data[k].trim()===''||!Number.isFinite(x[k])))err='Enter a valid number in every field.';
 else if(['length','width','height','gs'].some(k=>x[k]<=0))err='Dimensions and specific gravity must be greater than zero.';
 else if(x.emin<0||x.emax<=x.emin)err='Void ratios must satisfy 0 ≤ e_min < e_max.';
 else if(x.dr<0||x.dr>100)err='Relative density must be between 0% and 100%.';
 else if(x.water<0||(data.mode==='sat'&&x.water>100))err='The selected water condition is outside its permitted range.';
 const scale={mm:1e-3,cm:1e-2,m:1}[data.unit];
 const V=x.length*x.width*x.height*scale**3;
 const e=x.emax-(x.dr/100)*(x.emax-x.emin);
 const md=V*x.gs*1000/(1+e);
 const mw=data.mode==='sat'?(x.water/100)*e*V*1000/(1+e):(x.water/100)*md;
 const sr=e===0?(mw===0?0:Infinity):mw/(e*V*1000/(1+e))*100;
 if(!err&&sr>100+1e-9)err='This moisture content implies saturation above 100%. Reduce the moisture content.';
 if(!err&&(![V,e,md,mw,sr].every(Number.isFinite)||md<=0))err='These inputs produce values outside the supported numerical range.';
 el('error').hidden=!err;el('error').textContent=err;el('result-content').hidden=!!err;el('copy').disabled=!!err;
 el('status').textContent=err?'Check inputs':'Calculated';
 if(err){lastReport='';return;}
 const f=v=>v.toFixed(Number(data.precision));
 const output={dry:f(md),watermass:f(mw),total:`${f(md+mw)} kg`,volume:`${V.toFixed(6)} m³`,voidratio:e.toFixed(4),density:`${(md/V).toFixed(1)} kg/m³`,moisture:`${(mw/md*100).toFixed(2)}%`,saturation:`${sr.toFixed(2)}%`};
 Object.entries(output).forEach(([id,value])=>el(id).textContent=value);
 lastReport=`SOIL MECHANICS — SAMPLE PREPARATION\nDimensions: ${data.length} × ${data.width} × ${data.height} ${data.unit}\nSpecific gravity: ${data.gs}\nRelative density: ${data.dr}%\ne_min: ${data.emin}\ne_max: ${data.emax}\nWater input: ${data.mode==='sat'?'Saturation':'Moisture content'} ${data.water}%\nDry soil mass: ${output.dry} kg\nWater mass: ${output.watermass} kg\nTotal wet mass: ${output.total}\nSample volume: ${output.volume}\nTarget void ratio: ${output.voidratio}\nDry density: ${output.density}\nMoisture content: ${output.moisture}\nDegree of saturation: ${output.saturation}`;
}
function updateWaterLabel(){document.querySelector('#water-label').firstChild.textContent=getMode()==='sat'?'Degree of saturation (%)':'Gravimetric moisture content (%)';}
ids.forEach(id=>el(id).addEventListener('input',calculate));
document.querySelectorAll('input[name="mode"]').forEach(r=>r.addEventListener('change',()=>{el('water').value='50';updateWaterLabel();calculate();}));
el('reset').addEventListener('click',()=>{ids.forEach(id=>el(id).value=defaults[id]);document.querySelector('input[value="sat"]').checked=true;updateWaterLabel();calculate();});
el('copy').addEventListener('click',async()=>{if(!lastReport)return;try{await navigator.clipboard.writeText(lastReport);el('copy').textContent='Copied';setTimeout(()=>el('copy').textContent='Copy results',1800);}catch{const t=document.createElement('textarea');t.value=lastReport;document.body.append(t);t.select();document.execCommand('copy');t.remove();el('copy').textContent='Copied';setTimeout(()=>el('copy').textContent='Copy results',1800);}});
updateWaterLabel();calculate();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
