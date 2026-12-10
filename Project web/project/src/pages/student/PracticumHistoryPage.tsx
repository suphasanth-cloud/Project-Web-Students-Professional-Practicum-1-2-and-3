import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'

interface Term { id:string; semester_id:string; year:number; semester:number; academic_year_level:number; practicum_level:number; result:string }
interface Evidence { id:string; semester_id?:string|null; activity_date?:string; date?:string; title?:string; topic?:string; subject_name?:string; description?:string; reflection?:string|null; attachment_url?:string|null; plan_url?:string|null; plan_type?:string; status?:string; check_in_time?:string|null; check_out_time?:string|null; score?:number; comments?:string|null; evaluator_role?:string }
type EvidenceSet={activities:Evidence[]; attendance:Evidence[]; plans:Evidence[]; evaluations:Evidence[]}
const empty:EvidenceSet={activities:[],attendance:[],plans:[],evaluations:[]}

export default function PracticumHistoryPage(){
 const [terms,setTerms]=useState<Term[]>([]); const [selected,setSelected]=useState(''); const [items,setItems]=useState<EvidenceSet>(empty); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
 useEffect(()=>{api.get<{data:Term[]}>('/practicum_terms.php').then(r=>{const data=r.data||[];setTerms(data);setSelected(data[0]?.id||'')}).catch(e=>setError((e as Error).message)).finally(()=>setLoading(false))},[])
 useEffect(()=>{const term=terms.find(t=>t.id===selected);if(!term){setItems(empty);return}setLoading(true);setError('');Promise.all([
  api.get<{data:Evidence[]}>('/activities.php'),api.get<{data:Evidence[]}>('/attendance.php'),api.get<{data:Evidence[]}>('/lesson_plans.php'),api.get<{data:Evidence[]}>('/evaluations.php')
 ]).then(([a,b,c,d])=>setItems({activities:(a.data||[]).filter(x=>x.semester_id===term.semester_id),attendance:(b.data||[]).filter(x=>x.semester_id===term.semester_id),plans:(c.data||[]).filter(x=>x.semester_id===term.semester_id),evaluations:(d.data||[]).filter(x=>x.semester_id===term.semester_id)})).catch(e=>setError((e as Error).message)).finally(()=>setLoading(false))},[selected,terms])
 const current=useMemo(()=>terms.find(t=>t.id===selected),[terms,selected])
 return <div className="space-y-5"><div><h1 className="text-2xl font-bold text-gray-800">ประวัติการฝึกปฏิบัติวิชาชีพระหว่างเรียน</h1><p className="text-sm text-gray-500">เลือกภาคเรียนเพื่อดูหลักฐานที่บันทึกไว้</p></div>
 {error&&<p className="rounded-lg bg-error-50 p-3 text-sm text-error-700">{error}</p>}
 {terms.length>0&&<div className="card"><label className="mb-2 block text-sm font-medium">รอบฝึก</label><select className="input-field" value={selected} onChange={e=>setSelected(e.target.value)}>{terms.map(t=><option key={t.id} value={t.id}>ปีการศึกษา {t.year} ภาคเรียนที่ {t.semester} · ชั้นปี {t.academic_year_level} · ฝึก {t.practicum_level}</option>)}</select><p className="mt-2 text-sm text-gray-500">สถานะ: {current?.result==='pass'?'ผ่าน':current?.result==='fail'?'ไม่ผ่าน':'กำลังฝึก'}</p></div>}
 {loading?<p className="py-8 text-center text-gray-500">กำลังโหลดประวัติ...</p>:!terms.length?<div className="card text-gray-500">ยังไม่มีประวัติรอบฝึก</div>:<div className="grid gap-4 lg:grid-cols-2">
  <EvidenceCard title="กิจกรรมและหลักฐาน" rows={items.activities} dateKey="activity_date" emptyText="ยังไม่มีบันทึกกิจกรรม" />
  <EvidenceCard title="บันทึกเวลา" rows={items.attendance} dateKey="date" emptyText="ยังไม่มีบันทึกเวลา" />
  <EvidenceCard title="แผนการสอน" rows={items.plans} emptyText="ยังไม่มีแผนการสอน" />
  <EvidenceCard title="ผลการประเมิน" rows={items.evaluations} emptyText="ยังไม่มีผลการประเมิน" />
 </div>}
 </div>
}
function EvidenceCard({title,rows,dateKey,emptyText}:{title:string;rows:Evidence[];dateKey?:'date'|'activity_date';emptyText:string}){return <section className="card"><h2 className="mb-3 font-bold">{title} <span className="text-sm font-normal text-gray-400">({rows.length})</span></h2>{!rows.length?<p className="text-sm text-gray-500">{emptyText}</p>:<ul className="space-y-3">{rows.map((r,i)=><li key={r.id} className="border-t pt-3 text-sm"><p className="font-medium">{r.title||r.topic||r.subject_name||`รายการที่ ${i+1}`}{dateKey&&<span className="ml-2 text-xs text-gray-500">{r[dateKey]}</span>}</p>{r.description&&<p className="mt-1 whitespace-pre-wrap text-gray-600">{r.description}</p>}{r.reflection&&<p className="mt-1 text-gray-500">สะท้อนคิด: {r.reflection}</p>}{r.check_in_time&&<p className="text-gray-600">เข้า {r.check_in_time} · ออก {r.check_out_time||'—'}</p>}{typeof r.score==='number'&&<p>คะแนน {r.score} · {r.comments||'ไม่มีความคิดเห็น'}</p>}{(r.attachment_url||r.plan_url)&&<a className="mt-1 inline-block text-primary-600 underline" href={r.attachment_url||r.plan_url||'#'} target="_blank" rel="noreferrer">เปิดไฟล์/หลักฐาน</a>}</li>)}</ul>}</section>}
