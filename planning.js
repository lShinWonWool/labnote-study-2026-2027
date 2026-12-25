import {WEEKS,ALL_TASKS,tasksForWeek,DAYS} from './curriculum.js';
export const defaultDays=['전체 개념 파악 · 기초 수학','세부 개념 이해 · 손계산','교재 예제 코드 구현 · 해석','조건 변경 · 결과 비교 · 발표자료 제작','세미나 · 피드백 복습'];
export const basePlan=()=>({weeks:WEEKS.map(w=>({...w,goal:w.subtitle,days:[...defaultDays]})),items:ALL_TASKS.map(t=>({...t,archived:false}))});
export const plan=s=>s.plan||basePlan();
export const activeTasks=s=>plan(s).items.filter(t=>!t.archived);
export const weekTasks=(s,w)=>activeTasks(s).filter(t=>t.week===w);
export function editablePlan(s){if(!s.plan)s.plan=basePlan();return s.plan;}
export const newId=()=>globalThis.crypto?.randomUUID?.()||'u'+Date.now().toString(36)+Math.random().toString(36).slice(2);
export function resetPlan(s){
 const p=editablePlan(s),base=basePlan(),ids=new Set(base.items.map(t=>t.id));
 s.plan={weeks:base.weeks,items:[...base.items,...p.items.filter(t=>!ids.has(t.id)).map(t=>({...t,archived:true}))]};
}
export function validDate(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'))&&new Date(v+'T12:00:00').toLocaleDateString('sv-SE')===v;}
export function validatePlan(p){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),str=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!obj(p)||!Array.isArray(p.weeks)||p.weeks.length!==9||!Array.isArray(p.items)||p.items.length>2000)return false;
 if(!p.weeks.every((w,i)=>obj(w)&&w.id===i&&str(w.title,200)&&w.title.trim()&&str(w.subtitle,1000)&&str(w.output,2000)&&str(w.goal,2000)&&Array.isArray(w.days)&&w.days.length===5&&w.days.every(d=>str(d,1000))))return false;
 const ids=new Set();
 return p.items.every(t=>{if(!obj(t)||typeof t.id!=='string'||!/^[a-zA-Z0-9_.-]{1,100}$/.test(t.id)||ids.has(t.id)||!Number.isInteger(t.week)||t.week<0||t.week>8||!Number.isInteger(t.chapter)||t.chapter<0||t.chapter>8||!str(t.title,200)||!t.title.trim()||!str(t.detail,3000)||!str(t.kind,30)||typeof t.archived!=='boolean'||(t.page!==undefined&&(!Number.isInteger(t.page)||t.page<1)))return false;ids.add(t.id);return true;})&&ALL_TASKS.every(t=>ids.has(t.id));
}
export function validateReports(reports){
 if(!Array.isArray(reports)||reports.length>5000)return false;
 const dates=new Set();
 return reports.every(r=>{if(!r||!validDate(r.date)||dates.has(r.date)||!Number.isInteger(r.week)||r.week<0||r.week>8||!['달성','부분 달성','미달성'].includes(r.result))return false;dates.add(r.date);return ['goal','activity','reason','issues','tomorrow'].every(k=>typeof r[k]==='string'&&r[k].length<=30000)&&r.goal.trim()&&r.activity.trim()&&r.reason.trim();});
}
