export const uid=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const sets=(weight,reps,done=false)=>reps.map(r=>({id:uid(),weight,reps:r,done}));
const ex=(name,weight,reps,done=false)=>({id:uid(),name,sets:sets(weight,reps,done)});
export function initialState(){return {version:1,unit:'lb',active:null,restEnd:null,history:[],templates:{
 'Pull day':['Deadlift','Lat pulldown','High row','MTS row','Back extension','Bicep curl'].map(name=>ex(name,0,[10,10,10])),
 'Lower body':['Bulgarian split squat','Glute drive','Calf raise','Hip adduction','Leg extension','Seated leg curl','Hip abduction'].map(name=>ex(name,0,[10,10,10]))
},restSeconds:90};}
export function volume(w){return w.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.done).reduce((a,s)=>a+s.weight*s.reps,0),0);}
export function completed(w){return w.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.done).length,0);}
export function generatePlan(state,type,mode='repeat',count=3){
 const history=[...state.history].sort((a,b)=>b.date.localeCompare(a.date));
 let source=state.templates[type]||(type==='Pull day'?history.find(w=>w.name==='Pull day')?.exercises:[]);
 if(type==='Full body')source=['Deadlift','Lat pulldown','Glute drive','Bicep curl'].map(name=>Object.values(state.templates).flat().find(e=>e.name===name)||history.flatMap(w=>w.exercises).find(e=>e.name===name)).filter(Boolean);
 source=source||[];
 return source.map(e=>{const previous=history.flatMap(w=>w.exercises).find(x=>x.name===e.name)?.sets.filter(s=>s.done)||e.sets;return {id:uid(),name:e.name,sets:Array.from({length:count},(_,i)=>{const p=previous[i]||previous.at(-1)||{weight:0,reps:10};return {id:uid(),weight:p.weight,reps:Math.min(1000,p.reps+(mode==='plus'?1:0)),done:false};})};});
}
export function finishSession(active){return {...structuredClone(active),duration:Math.max(0,Math.round((Date.now()-active.started)/60000)),exercises:active.exercises.map(e=>({...e,sets:e.sets.filter(s=>s.done)})).filter(e=>e.sets.length)};}
export function validateState(s){
 const num=(n,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
 const id=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(v);
 const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
 const validEx=e=>e&&typeof e.name==='string'&&e.name.length<=200&&id(e.id)&&Array.isArray(e.sets)&&e.sets.length<=100&&e.sets.every(x=>x&&id(x.id)&&num(x.weight,10000)&&Number.isInteger(x.reps)&&num(x.reps,1000)&&x.reps>=1&&typeof x.done==='boolean');
 const validWorkout=w=>w&&(!w.kind||['run','strength'].includes(w.kind))&&(w.kind!=='run'||w.cardio&&Array.isArray(w.exercises)&&w.exercises.length===0)&&id(w.id)&&typeof w.name==='string'&&validDate(w.date)&&Array.isArray(w.exercises)&&w.exercises.length<=100&&w.exercises.every(validEx)&&(!w.cardio||(num(w.cardio.distance,1000)&&w.cardio.distance>0&&num(w.cardio.seconds,604800)&&w.cardio.seconds>0))&&(!w.notes||typeof w.notes==='string')&&(!w.source||typeof w.source==='string');
 return s&&s.version===1&&['lb','kg'].includes(s.unit)&&Array.isArray(s.history)&&s.history.every(validWorkout)&&s.templates&&typeof s.templates==='object'&&Object.values(s.templates).every(a=>Array.isArray(a)&&a.every(validEx))&&(!s.active||(validWorkout(s.active)&&num(s.active.started,1e15)))&&num(s.restSeconds,600)&&(!s.restEnd||num(s.restEnd,1e15));
}
export function convertUnits(s,unit){if(unit===s.unit)return;const factor=unit==='kg'?1/2.2046226218:2.2046226218;for(const w of [...s.history,...(s.active?[s.active]:[]),...Object.values(s.templates).map(exercises=>({exercises}))])for(const e of w.exercises)for(const set of e.sets)set.weight=Math.round(set.weight*factor*10)/10;s.unit=unit;}

// Validate both saved copies before using or replacing them. Backup rotates on use,
// at most weekly, and keeps the previous valid primary rather than a new blank state.
export function readBackup(storage,key){try{const b=JSON.parse(storage.getItem(key+'-weekly'));return b&&Number.isFinite(b.savedAt)&&validateState(b.state)?b:null;}catch{return null;}}
export function loadLocal(storage,key){
 try{const raw=storage.getItem(key);if(raw){try{const state=JSON.parse(raw);if(validateState(state))return {state};}catch{}}
 const backup=readBackup(storage,key);if(backup)return {state:backup.state,recovered:true,savedAt:backup.savedAt};
 return {state:initialState(),error:Boolean(raw)};
 }catch{return {state:initialState(),error:true};}
}
export function saveLocal(storage,key,state,now=Date.now()){
 if(!validateState(state))throw Error('Invalid state');
 const old=storage.getItem(key);let previous=null;
 if(old){try{const parsed=JSON.parse(old);if(validateState(parsed))previous=parsed;}catch{}
 if(!previous)storage.setItem(key+'-recovery',old);}
 const backup=readBackup(storage,key);
 // Write the primary atomically first. A quota failure must not destroy either copy.
 storage.setItem(key,JSON.stringify(state));
 let backupFailed=false;
 if(!backup||now-backup.savedAt>=7*86400000){try{storage.setItem(key+'-weekly',JSON.stringify({savedAt:now,state:previous||state}));}catch{backupFailed=true;}}
 return {backupFailed};
}
