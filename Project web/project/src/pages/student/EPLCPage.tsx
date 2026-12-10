import { ArrowUpRight, BookOpenCheck, Lightbulb, MessageCircle, UsersRound } from 'lucide-react'

const reasons = [
  {
    icon: UsersRound,
    title: 'เรียนรู้ร่วมกัน',
    description: 'แลกเปลี่ยนประสบการณ์กับเพื่อนและครูพี่เลี้ยง เพื่อมองเห็นแนวทางการทำงานในสถานศึกษาหลายมุม',
  },
  {
    icon: Lightbulb,
    title: 'สะท้อนและพัฒนาการสอน',
    description: 'นำสิ่งที่พบระหว่างการฝึกมาพูดคุย วิเคราะห์ และหาแนวทางปรับปรุงการจัดการเรียนรู้',
  },
  {
    icon: MessageCircle,
    title: 'เชื่อมทฤษฎีกับการปฏิบัติ',
    description: 'ใช้การพูดคุยและการสะท้อนผลช่วยเชื่อมความรู้ด้านครุศาสตร์กับประสบการณ์จริงในสาขาวิชาชีพ',
  },
]

const steps = [
  'เข้าสู่ระบบ คุรุสภาแพลตฟอร์ม',
  'ค้นหาหรือเข้าร่วมกิจกรรม/ชุมชน PLC ที่เกี่ยวข้อง',
  'แลกเปลี่ยนประสบการณ์จากการฝึกปฏิบัติ',
  'สรุปสิ่งที่เรียนรู้และนำไปปรับใช้ในการฝึกครั้งต่อไป',
]

export default function EPLCPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-in">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800 p-8 text-white shadow-lg md:p-12">
        <div className="w-full">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium">
            <img src="/eplc-platform-banner.png" alt="Khuru Platform แพลตฟอร์มเพื่อการพัฒนาวิถีชีวิตครูไทยในศตวรรษที่ 21"
  className="mb-6 block h-auto w-full rounded-xl bg-white p-2 shadow-sm"
/>
          </span>
          <h1 className="mt-5 text-4xl font-bold">E‑PLC</h1>
          <p className="mt-4 text-lg leading-8 text-primary-50">
            เรียนรู้ร่วมกัน แลกเปลี่ยนประสบการณ์ และพัฒนาการจัดการเรียนรู้
            จากสิ่งที่พบจริงระหว่างการฝึกปฏิบัติวิชาชีพ
          </p>
          <a
            href="https://khuruplatform.ksp.or.th/_"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-primary-700 shadow transition hover:-translate-y-0.5 hover:bg-primary-50"
          >
            เข้าสู่ คุรุสภาแพลตฟอร์ม
            <ArrowUpRight className="h-5 w-5" />
          </a>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-gray-800">ทำไม E‑PLC จึงเกี่ยวข้องกับการฝึกครู?</h2>
          <p className="mt-2 text-gray-600">
            การฝึกปฏิบัติทำให้ได้พบสถานการณ์จริง การเรียนรู้ร่วมกันช่วยให้นักศึกษาทบทวนสิ่งที่เกิดขึ้น
            และมองหาแนวทางพัฒนาการสอนอย่างเป็นระบบ
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {reasons.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-4 inline-flex rounded-xl bg-primary-50 p-3 text-primary-600">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-800">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-primary-100 bg-primary-50/70 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-800">เริ่มต้นใช้งานอย่างไร</h2>
        <ol className="mt-5 space-y-4">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-4 text-gray-700">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500 font-semibold text-white">
                {index + 1}
              </span>
              <span className="pt-1">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 border-t border-primary-200 pt-4 text-sm text-gray-600">
          โปรดตรวจสอบรายละเอียดกิจกรรมและเงื่อนไขการใช้งานจากแพลตฟอร์ม คุรุสภาโดยตรง
        </p>
      </section>
    </div>
  )
}
