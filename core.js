import {validatePlan,validateReports,plan,activeTasks} from './planning.js';
import {ALL_TASKS} from './curriculum.js';
export const STORAGE_KEY='labnote.study.v1';
export const SCHEMA=1;
export function freshState(){return {schemaVersion:SCHEMA,plan:null,reports:[],startDate:'2026-12-28',tasks:{},daily:{},notes:[],seminars:{},project:{},theme:'system',sidebar:false,updatedAt:null};}
export const record=(s,id)=>s.tasks[id]||{done:false,status:'new',evidence:[false,false,false,false],review:false,relearned:false};
export function dateAt(start,offset=0){const d=new Date(start+'T12:00:00');d.setDate(d.getDate()+offset);return d;}
export function isoLocal(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function weekIndex(s,now=new Date()){const a=dateAt(s.startDate);const b=dateAt(isoLocal(now));return Math.floor((b-a)/604800000);}
export function stats(s,tasks=activeTasks(s)){const done=tasks.filter(t=>record(s,t.id).done).length;return {done,total:tasks.length,percent:Math.round(done/tasks.length*100)||0};}
export function seminar(s,w){return s.seminars[w]||{day:4,time:'14:00',checks:[false,false,false,false],summary:'',code:'',results:'',slides:'',feedback:'',held:false};}
export function nextSeminar(s,now=new Date()){return Array.from({length:9},(_,w)=>{const a=seminar(s,w),d=dateAt(s.startDate,w*7+a.day);const [h,m]=a.time.split(':').map(Number);d.setHours(h,m,0,0);return {w,date:d,...a};}).find(a=>a.date>=now&&!a.held);}
export function reviewTasks(s){return activeTasks(s).filter(t=>{const r=record(s,t.id);return !r.relearned&&(r.review||r.status==='learning');});}
export function validateState(s){
 const fail=()=>{throw new Error('백업 형식이 올바르지 않습니다. 현재 기록은 변경되지 않았습니다.');};
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const str=(x,n=30000)=>typeof x==='string'&&x.length<=n;
 const bools=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(y=>typeof y==='boolean');
 if(!obj(s)||s.schemaVersion!==1||!/^\d{4}-\d{2}-\d{2}$/.test(s.startDate)||isoLocal(dateAt(s.startDate))!==s.startDate||dateAt(s.startDate).getDay()!==1||!['light','dark','system'].includes(s.theme)||typeof s.sidebar!=='boolean')fail();
 for(const k of ['tasks','daily','seminars','project'])if(!obj(s[k]))fail();
 if(!Array.isArray(s.notes)||s.notes.length>2000)fail();
 if(s.plan!=null&&!validatePlan(s.plan))fail();
 if(s.reports!==undefined&&!validateReports(s.reports))fail();
 for(const [id,r]of Object.entries(s.tasks))if(!(s.plan?s.plan.items:ALL_TASKS).some(t=>t.id===id)||!obj(r)||typeof r.done!=='boolean'||!['new','learning','mastered'].includes(r.status)||!bools(r.evidence,4)||typeof r.review!=='boolean'||typeof r.relearned!=='boolean')fail();
 for(const [id,v]of Object.entries(s.daily))if(!/^[0-8]-[0-4]$/.test(id)||typeof v!=='boolean')fail();
 const noteIds=new Set();
 for(const n of s.notes){if(!obj(n)||!str(n.id,100)||noteIds.has(n.id)||!str(n.title,200)||!str(n.body)||!['부족한 개념','궁금한 점','오류와 해결','추가 학습'].includes(n.type)||!Number.isInteger(n.week)||n.week<0||n.week>8||typeof n.resolved!=='boolean'||!str(n.updatedAt,50))fail();noteIds.add(n.id);}
 for(const [w,a]of Object.entries(s.seminars)){if(!/^[0-8]$/.test(w)||!obj(a)||![3,4].includes(a.day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time)||!bools(a.checks,4)||typeof a.held!=='boolean')fail();for(const k of ['summary','code','results','slides','feedback'])if(!str(a[k]))fail();}
 for(const [id,p]of Object.entries(s.project))if(!/^[0-6]$/.test(id)||!obj(p)||typeof p.done!=='boolean'||!str(p.memo))fail();
 return {...JSON.parse(JSON.stringify(s)),plan:s.plan||null,reports:s.reports||[]};
}
export function parseBackup(text){if(text.length>4000000)throw new Error('4MB 이하의 JSON 백업을 선택하세요.');return validateState(JSON.parse(text));}
export function saveState(storage,s){const next={...s,updatedAt:new Date().toISOString()};storage.setItem(STORAGE_KEY,JSON.stringify(next));return next;}
