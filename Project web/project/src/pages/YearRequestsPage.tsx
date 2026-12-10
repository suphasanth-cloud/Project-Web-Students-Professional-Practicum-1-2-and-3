import { useEffect, useState } from 'react'
import { api } from '../lib/api'

interface Term { id:string; first_name:string; last_name:string; email:string; year:number; semester:number; academic_year_level:number; practicum_level:number; result:'in_progress'|'pass'|'fail' }
export default function YearRequestsPage() {
  const [rows,setRows]=useState<Term[]>([]); const [error,setError]=useState('')
  const load=()=>api.get<{data:Term[]}>('/practicum_terms.php').then(r=>setRows(r.data||[])).catch(e=>setError((e as Error).message))
  useEffect(()=>{load()},[])
  const decide=async(id:string,result:'pass'|'fail')=>{try{await api.put(`/practicum_terms.php?id=${id}`,{result});await load()}catch(e){setError((e as Error).message)}}
  return <div className="space-y-5"><div><h1 className="text-2xl font-bold">พิจารณาผลรอบฝึก</h1><p className="text-sm text-gray-500">อนุมัติผลรอบปัจจุบันก่อนนักศึกษาจะขอเริ่มรอบถัดไป</p></div>{error&&<p className="rounded bg-error-50 p-3 text-error-700">{error}</p>}<div className="card space-y-3">{rows.length===0?<p className="text-gray-500">ไม่มีรอบฝึก</p>:rows.map(r=><div key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3"><div><p className="font-semibold">{r.first_name} {r.last_name} · {r.email}</p><p className="text-sm text-gray-500">ปี {r.year} เทอม {r.semester} · ชั้นปี {r.academic_year_level} · ฝึก {r.practicum_level} · {r.result==='in_progress'?'กำลังฝึก':r.result==='pass'?'ผ่าน':'ไม่ผ่าน'}</p></div>{r.result==='in_progress'&&<div className="flex gap-2"><button className="btn-primary" onClick={()=>decide(r.id,'pass')}>อนุมัติผ่าน</button><button className="btn-secondary" onClick={()=>decide(r.id,'fail')}>บันทึกไม่ผ่าน</button></div>}</div>)}</div></div>
}
