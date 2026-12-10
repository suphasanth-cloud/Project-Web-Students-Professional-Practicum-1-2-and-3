import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { UserProfile } from '../../types'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showMentorForm, setShowMentorForm] = useState(false)
  const [mentorForm, setMentorForm] = useState({ role: '', prefix_name: '', first_name: '', last_name: '', nickname: '', email: '', password: '', major: '', academic_year_level: '', phone: '', address: '' })
  const [mentorError, setMentorError] = useState('')
  const [creatingMentor, setCreatingMentor] = useState(false)
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null)
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null)
  const [editError, setEditError] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'instructor' | 'mentor' | 'supervisor' | 'head' | 'student'>('all')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const res = await api.get<{ data: UserProfile[] }>('/users.php')
    setUsers(res.data || [])
    setLoading(false)
  }

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    try {
      await api.put(`/users.php?id=${id}`, { status })
    } catch (err) {
      alert('error: ' + (err as Error).message)
      return
    }
    fetchUsers()
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setMentorError('')
    setCreatingMentor(true)
    try {
      await api.post('/users.php', mentorForm)
      setMentorForm({ role: 'mentor', prefix_name: '', first_name: '', last_name: '', nickname: '', email: '', password: '', major: '', academic_year_level: '', phone: '', address: '' })
      setShowMentorForm(false)
      await fetchUsers()
    } catch (err) {
      setMentorError((err as Error).message)
    } finally {
      setCreatingMentor(false)
    }
  }

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingUser) return
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form.entries())
    setEditError('')
    setSavingEdit(true)
    try {
      await api.put(`/users.php?id=${editingUser.id}`, {
        ...data,
        academic_year_level: data.academic_year_level ? Number(data.academic_year_level) : null,
      })
      setEditingUser(null)
      await fetchUsers()
    } catch (err) {
      setEditError((err as Error).message)
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async (u: UserProfile) => {
    const name = `${u.prefix_name || ''} ${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email
    if (!window.confirm(`ยืนยันลบบัญชี ${name}?\n\nการลบถาวรอาจทำให้ข้อมูลที่เกี่ยวข้องกับบัญชีนี้ถูกลบตามไปด้วย`)) return
    try {
      await api.delete(`/users.php?id=${u.id}`)
      await fetchUsers()
    } catch (err) {
      alert((err as Error).message)
    }
  }

  const filtered = users.filter(u => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return u.email?.toLowerCase().includes(q) ||
        u.first_name?.toLowerCase().includes(q) ||
        u.last_name?.toLowerCase().includes(q) ||
        u.nickname?.toLowerCase().includes(q)
    }
    return true
  })

  const roleLabels: Record<string, string> = { admin: 'แอดมิน', instructor: 'อาจารย์ผู้สอน', mentor: 'อาจารย์พี่เลี้ยง', supervisor: 'อาจารย์นิเทศ', head: 'อาจารย์หัวหน้าสาขา', student: 'นักศึกษา' }

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div></div>
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">จัดการผู้ใช้</h1>
        <p className="text-sm text-gray-500 mt-1">ผู้ใช้ทั้งหมดในระบบ ({filtered.length} คน)</p>
      </div>

      <div>
        <button type="button" onClick={() => setShowMentorForm(!showMentorForm)} className="btn-primary">
          {showMentorForm ? 'ปิดแบบฟอร์ม' : 'เพิ่มบัญชีผู้ใช้'}
        </button>
        {showMentorForm && (
          <form onSubmit={handleCreateUser} className="card mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {mentorError && <p className="md:col-span-2 text-sm text-error-700 bg-error-50 rounded-lg p-3">{mentorError}</p>}
            <select required value={mentorForm.role} onChange={e => setMentorForm({ ...mentorForm, role: e.target.value })} className="input-field">
              <option value="" disabled>เลือกบทบาท...</option>
              <option value="student">นักศึกษา</option>
              <option value="mentor">อาจารย์พี่เลี้ยง</option>
              <option value="instructor">อาจารย์ผู้สอน</option>
              <option value="supervisor">อาจารย์นิเทศ</option>
              <option value="head">อาจารย์หัวหน้าสาขา</option>
              <option value="admin">แอดมิน</option>
            </select>
            <select required value={mentorForm.prefix_name} onChange={e => setMentorForm({ ...mentorForm, prefix_name: e.target.value })} className="input-field">
              <option value="">เลือกคำนำหน้า...</option>
              <option>อาจารย์</option>
              <option>ดร.</option>
              <option>นาย</option>
              <option>นาง</option>
              <option>นางสาว</option>
            </select>
            <input required value={mentorForm.first_name} onChange={e => setMentorForm({ ...mentorForm, first_name: e.target.value })} placeholder="ชื่อ" className="input-field" />
            <input required value={mentorForm.last_name} onChange={e => setMentorForm({ ...mentorForm, last_name: e.target.value })} placeholder="นามสกุล" className="input-field" />
            <input value={mentorForm.nickname} onChange={e => setMentorForm({ ...mentorForm, nickname: e.target.value })} placeholder="ชื่อเล่น (ถ้ามี)" className="input-field" />
            <input required type="email" value={mentorForm.email} onChange={e => setMentorForm({ ...mentorForm, email: e.target.value })} placeholder="อีเมล" className="input-field" />
            <input required type="password" minLength={8} value={mentorForm.password} onChange={e => setMentorForm({ ...mentorForm, password: e.target.value })} placeholder="รหัสผ่านชั่วคราว (อย่างน้อย 8 ตัวอักษร)" className="input-field" />
            <input value={mentorForm.major} onChange={e => setMentorForm({ ...mentorForm, major: e.target.value })} placeholder="สาขาวิชา (ถ้ามี)" className="input-field" />
            <input value={mentorForm.phone} onChange={e => setMentorForm({ ...mentorForm, phone: e.target.value })} placeholder="เบอร์โทรศัพท์ (ถ้ามี)" className="input-field" />
            <button disabled={creatingMentor} className="btn-primary md:col-span-2">{creatingMentor ? 'กำลังบันทึก...' : 'บันทึกบัญชีผู้ใช้'}</button>
            <p className="md:col-span-2 text-xs text-gray-500">บัญชีที่สร้างจะได้รับสถานะอนุมัติทันที</p>
          </form>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาชื่อหรืออีเมล..." className="input-field max-w-xs" />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value as 'all' | 'admin' | 'instructor' | 'mentor' | 'supervisor' | 'head' | 'student')} className="input-field max-w-xs">
          <option value="all">ทุกบทบาท</option>
          <option value="admin">แอดมิน</option>
          <option value="instructor">อาจารย์ผู้สอน</option>
          <option value="mentor">อาจารย์พี่เลี้ยง</option>
          <option value="supervisor">อาจารย์นิเทศ</option>
          <option value="head">อาจารย์หัวหน้าสาขา</option>
          <option value="student">นักศึกษา</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 text-left text-sm text-gray-500">
              <th className="py-3 px-2">ชื่อ</th>
              <th className="py-3 px-2">อีเมล</th>
              <th className="py-3 px-2">บทบาท</th>
              <th className="py-3 px-2">สถานะ</th>
              <th className="py-3 px-2">การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-gray-100 text-sm">
                <td className="py-3 px-2 text-gray-700 font-medium">
                  {u.prefix_name} {u.first_name} {u.last_name}
                  {u.role === 'student' && <span className="text-xs text-gray-400 block">ปี {u.academic_year_level} - {u.major}</span>}
                </td>
                <td className="py-3 px-2 text-gray-600">{u.email}</td>
                <td className="py-3 px-2"><span className="badge bg-primary-100 text-primary-700">{roleLabels[u.role]}</span></td>
                <td className="py-3 px-2">
                  <span className={`badge ${u.status === 'approved' ? 'badge-approved' : u.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
                    {u.status === 'approved' ? 'อนุมัติ' : u.status === 'pending' ? 'รอตรวจ' : 'ปฏิเสธ'}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={u.status}
                      onChange={e => handleStatusChange(u.id, e.target.value as 'approved' | 'rejected' | 'pending')}
                      className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-300"
                    >
                      <option value="approved">อนุมัติ</option><option value="pending">รอตรวจ</option><option value="rejected">ปฏิเสธ</option>
                    </select>
                    <button type="button" onClick={() => setViewingUser(u)} className="inline-flex items-center rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-sm font-medium text-primary-700 shadow-sm transition hover:bg-primary-50">ดู</button>
                    <button type="button" onClick={() => { setEditError(''); setEditingUser(u) }} className="inline-flex items-center rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700">แก้ไข</button>
                    <button type="button" onClick={() => handleDelete(u)} disabled={u.id === users.find(x => x.role === 'admin' && x.email === 'admin@rmuti.ac.th')?.id} className="inline-flex items-center rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-gray-300">ลบ</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(viewingUser || editingUser) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => { setViewingUser(null); setEditingUser(null) }}>
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {viewingUser && (
              <>
                <h2 className="text-xl font-bold text-gray-800 mb-4">รายละเอียดบัญชี</h2>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  {([['ชื่อ-นามสกุล', `${viewingUser.prefix_name || ''} ${viewingUser.first_name || ''} ${viewingUser.last_name || ''}`], ['อีเมล', viewingUser.email], ['บทบาท', roleLabels[viewingUser.role]], ['สถานะ', viewingUser.status], ['ชื่อเล่น', viewingUser.nickname], ['สาขาวิชา', viewingUser.major], ['ชั้นปี', viewingUser.academic_year_level], ['เบอร์โทรศัพท์', viewingUser.phone], ['ที่อยู่', viewingUser.address], ['หน่วยงานที่เลือก', viewingUser.selected_unit_id], ['อาจารย์พี่เลี้ยงที่เลือก', viewingUser.selected_mentor_id], ['สร้างเมื่อ', viewingUser.created_at]] as const).map(([label, value]) => <div key={label}><dt className="text-gray-500">{label}</dt><dd className="font-medium text-gray-800 break-words">{value || '-'}</dd></div>)}
                </dl>
                <button type="button" onClick={() => setViewingUser(null)} className="btn-secondary mt-6">ปิด</button>
              </>
            )}
            {editingUser && (
              <form onSubmit={handleSaveEdit}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">แก้ไขบัญชีผู้ใช้</h2>
                {editError && <p className="mb-4 text-sm text-error-700 bg-error-50 rounded-lg p-3">{editError}</p>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="email" type="email" defaultValue={editingUser.email} required placeholder="อีเมล" className="input-field" />
                  <select name="role" defaultValue={editingUser.role} className="input-field"><option value="student">นักศึกษา</option><option value="mentor">อาจารย์พี่เลี้ยง</option><option value="instructor">อาจารย์ผู้สอน</option><option value="supervisor">อาจารย์นิเทศ</option><option value="head">อาจารย์หัวหน้าสาขา</option><option value="admin">แอดมิน</option></select>
                  <select name="status" defaultValue={editingUser.status} className="input-field"><option value="pending">รอตรวจ</option><option value="approved">อนุมัติ</option><option value="rejected">ปฏิเสธ</option></select>
                  <select name="prefix_name" defaultValue={editingUser.prefix_name || ''} className="input-field"><option value="">ไม่ระบุคำนำหน้า</option><option>นาย</option><option>นาง</option><option>นางสาว</option><option>อาจารย์</option><option>ดร.</option></select>
                  <input name="first_name" defaultValue={editingUser.first_name || ''} placeholder="ชื่อ" className="input-field" />
                  <input name="last_name" defaultValue={editingUser.last_name || ''} placeholder="นามสกุล" className="input-field" />
                  <input name="nickname" defaultValue={editingUser.nickname || ''} placeholder="ชื่อเล่น" className="input-field" />
                  <input name="major" defaultValue={editingUser.major || ''} placeholder="สาขาวิชา" className="input-field" />
                  <select name="academic_year_level" defaultValue={editingUser.academic_year_level || ''} className="input-field"><option value="">ไม่ระบุชั้นปี</option><option value="1">ปี 1</option><option value="2">ปี 2</option><option value="3">ปี 3</option><option value="4">ปี 4</option></select>
                  <input name="phone" defaultValue={editingUser.phone || ''} placeholder="เบอร์โทรศัพท์" className="input-field" />
                  <textarea name="address" defaultValue={editingUser.address || ''} placeholder="ที่อยู่" className="input-field md:col-span-2" rows={3} />
                </div>
                <div className="flex justify-end gap-3 mt-6"><button type="button" onClick={() => setEditingUser(null)} className="btn-secondary">ยกเลิก</button><button disabled={savingEdit} className="btn-primary">{savingEdit ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</button></div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
