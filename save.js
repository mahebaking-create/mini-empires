(()=>{
const VERSION=1;
const unitTypes=new Set(['sword','archer','knight','ram','gun','rider','cannon','mage','dino','dragon']);
const buildingTypes=new Set(['castle','tower','ct']);
const finite=(value,min,max)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
const integer=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const normalizedName=value=>typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,24):'';
const profileKey=name=>'mini-empires-save:v1:'+encodeURIComponent(normalizedName(name).toLocaleLowerCase());
const validUnit=value=>value&&typeof value==='object'&&integer(value.side,0,1)&&unitTypes.has(value.type)&&finite(value.x,-10000,10000)&&finite(value.y,-10000,10000)&&finite(value.hp,-1e12,1e12)&&finite(value.max,0,1e12)&&finite(value.cd,-1e6,1e6);
const validBuilding=value=>value&&typeof value==='object'&&integer(value.side,0,1)&&buildingTypes.has(value.type)&&finite(value.x,-10000,10000)&&finite(value.y,-10000,10000)&&finite(value.hp,-1e12,1e12)&&finite(value.max,0,1e12)&&finite(value.cd,-1e6,1e6);
const validArmies=value=>Array.isArray(value)&&value.length<=10000;
const validSnapshot=value=>value&&typeof value==='object'&&Array.isArray(value.res)&&value.res.length===3&&value.res.every(v=>finite(v,0,1e12))&&finite(value.workers,0,1e6)&&integer(value.forge,0,1e6)&&validArmies(value.units)&&value.units.every(validUnit)&&validArmies(value.buildings)&&value.buildings.every(validBuilding)&&value.buildings.some(v=>v.side===0&&v.type==='castle')&&value.buildings.some(v=>v.side===1&&v.type==='castle');
const valid=value=>value&&typeof value==='object'&&value.version===VERSION&&typeof value.playerName==='string'&&normalizedName(value.playerName)===value.playerName&&integer(value.round,1,20)&&finite(value.total,0,1e12)&&Array.isArray(value.res)&&value.res.length===3&&value.res.every(v=>finite(v,0,1e12))&&finite(value.workers,0,1e6)&&integer(value.forge,0,1e6)&&validArmies(value.units)&&value.units.every(validUnit)&&validArmies(value.buildings)&&value.buildings.every(validBuilding)&&value.buildings.some(v=>v.side===0&&v.type==='castle')&&value.buildings.some(v=>v.side===1&&v.type==='castle')&&finite(value.t,0,1e12)&&integer(value.wave,0,1e6)&&finite(value.raid,0,1e12)&&value.order&&finite(value.order.x,-10000,10000)&&finite(value.order.y,-10000,10000)&&typeof value.done==='boolean'&&typeof value.started==='boolean'&&typeof value.paused==='boolean'&&[1,2,3,5].includes(value.speed)&&[1,5,10,25].includes(value.batch)&&typeof value.message==='string'&&value.message.length<=300&&(value.result===null||typeof value.result==='boolean')&&value.done===(value.result!==null)&&validSnapshot(value.snapshot);
const read=(storage,name)=>{try{const value=JSON.parse(storage.getItem(profileKey(name)));return valid(value)&&value.playerName.toLocaleLowerCase()===normalizedName(name).toLocaleLowerCase()?value:null}catch{return null}};
const write=(storage,name,value)=>{const save={...value,version:VERSION,playerName:normalizedName(name)};if(!valid(save))return false;try{const key=profileKey(name);const previous=storage.getItem(key);if(previous){try{const old=JSON.parse(previous);if(valid(old)&&old.round===save.round&&old.units.filter(u=>!u.side&&u.hp>0).length>save.units.filter(u=>!u.side&&u.hp>0).length)storage.setItem(key+':previous-army',previous)}catch{}}storage.setItem(key,JSON.stringify(save));return true}catch{return false}};
const clear=(storage,name)=>{try{storage.removeItem(profileKey(name));return true}catch{return false}};
if(typeof module!=='undefined'&&module.exports)module.exports={VERSION,normalizedName,profileKey,valid,read,write,clear};
if(typeof window!=='undefined')window.MiniEmpiresSave={VERSION,normalizedName,profileKey,valid,read,write,clear};
})();
