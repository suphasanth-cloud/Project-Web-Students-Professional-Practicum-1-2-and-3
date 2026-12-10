import { useEffect } from 'react'
import type { PointerEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck, CalendarCheck2, ClipboardCheck, GraduationCap, HeartHandshake, MapPin, School, Sparkles, UsersRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const stages = [
  { number: '01', title: 'เรียนรู้งานครู', text: 'ทำความเข้าใจบทบาท หน้าที่ และจรรยาบรรณของครูจากสถานการณ์จริง', icon: BookOpenCheck },
  { number: '02', title: 'สังเกตการสอน', text: 'เรียนรู้การจัดชั้นเรียนและทำความเข้าใจผู้เรียนในบริบทจริง', icon: ClipboardCheck },
  { number: '03', title: 'เป็นผู้ช่วยสอน', text: 'ทดลองออกแบบการสอนและพัฒนาผู้เรียนร่วมกับครูพี่เลี้ยง', icon: GraduationCap },
]

const featureCards = [
  { title: 'เก็บเรื่องราวการฝึก', description: 'บันทึกกิจกรรม เวลา และสิ่งที่ได้เรียนรู้ไว้ในพื้นที่เดียว', icon: CalendarCheck2 },
  { title: 'รวบรวมหลักฐาน', description: 'แนบภาพและผลงานให้ค้นหาได้ง่าย พร้อมใช้ประกอบการสะท้อนผล', icon: ClipboardCheck },
  { title: 'เรียนรู้ไปด้วยกัน', description: 'รับคำแนะนำจากครูพี่เลี้ยงและอาจารย์ในแต่ละช่วงของการฝึก', icon: HeartHandshake },
]

export default function LandingPage() {
  const { session, profile } = useAuth()

  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.14 })

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  const handleHeroPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--hero-shift-x', `${horizontal * -18}px`)
    event.currentTarget.style.setProperty('--hero-shift-y', `${vertical * -14}px`)
    event.currentTarget.style.setProperty('--card-shift-x', `${horizontal * 12}px`)
    event.currentTarget.style.setProperty('--card-shift-y', `${vertical * 9}px`)
  }

  const resetHeroPointer = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--hero-shift-x', '0px')
    event.currentTarget.style.setProperty('--hero-shift-y', '0px')
    event.currentTarget.style.setProperty('--card-shift-x', '0px')
    event.currentTarget.style.setProperty('--card-shift-y', '0px')
  }

  if (session) return <Navigate to={profile?.status === 'pending' ? '/pending-approval' : '/dashboard'} replace />

  return (
    <div className="landing-page min-h-screen text-slate-800">
      <header className="landing-header">
        <div className="landing-header__inner">
          <a href="/" className="landing-brand" aria-label="หน้าแรก ฝึกปฏิบัติวิชาชีพระหว่างเรียน">
            <img src="/Logo_rmuti-removebg-preview.png" alt="ตรามหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน" />
            <span className="landing-brand__title">ฝึกปฏิบัติวิชาชีพระหว่างเรียน <span className="landing-brand__sub">คณะครุศาสตร์อุตสาหกรรม · ขอนแก่น</span></span>
          </a>
          <nav className="landing-nav" aria-label="เมนูหลัก">
            <a href="#journey">เส้นทางการฝึก</a>
            <a href="#experience">พื้นที่ของเรา</a>
            <a href="#guide">คู่มือเริ่มต้น</a>
          </nav>
          <div className="landing-header__actions">
            <a href="/register" className="landing-register">สมัครสมาชิก</a>
            <a href="/login" className="landing-login">เข้าสู่ระบบ <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero" onPointerMove={handleHeroPointerMove} onPointerLeave={resetHeroPointer}>
          <img className="landing-hero__image" src="https://sst.eng.rmuti.ac.th/wp-content/uploads/2022/03/9-6-1.jpg" alt="อาคารคณะวิศวกรรมศาสตร์ มทร.อีสาน วิทยาเขตขอนแก่น" loading="eager" />
          <div className="landing-hero__shade" />
          <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
          <div className="landing-hero__inner">
            <div className="hero-copy">
              <div className="hero-kicker"><MapPin aria-hidden="true" /><span>มทร.อีสาน วิทยาเขตขอนแก่น</span><i /></div>
              <p className="hero-eyebrow"><Sparkles aria-hidden="true" /> เรียนรู้จากการลงมือทำ</p>
              <h1>ทุกประสบการณ์<br /><span>พาเราไปไกลกว่าเดิม</span></h1>
              <p className="hero-description">พื้นที่บันทึกการฝึกและการเติบโตบนเส้นทางวิชาชีพครู ตั้งแต่วันแรกที่ได้เรียนรู้ จนถึงวันที่พร้อมลงมือสอนจริง</p>
              <div className="hero-actions">
                <a href="/login" className="landing-cta">เริ่มต้นใช้งาน <ArrowRight aria-hidden="true" /></a>
                <a href="#guide" className="landing-secondary">ดูคู่มือฉบับย่อ</a>
              </div>
              <div className="hero-note"><UsersRound aria-hidden="true" /><span>สำหรับนักศึกษา ครูพี่เลี้ยง และอาจารย์ผู้ดูแล</span></div>
            </div>

            <div className="hero-visual" role="group" aria-label="ตัวอย่างเส้นทางการฝึก">
              <div className="hero-float-card hero-float-card--top"><span className="hero-float-icon"><Sparkles aria-hidden="true" /></span><span><b>เติบโตทุกวัน</b><small>บันทึกเรื่องราวของคุณ</small></span></div>
              <div className="hero-panel">
                <div className="hero-panel__top"><span className="hero-panel__mark"><School aria-hidden="true" /></span><span className="hero-panel__tag">PRACTICUM JOURNEY</span></div>
                <h2>ก้าวเล็ก ๆ สู่ครูมืออาชีพ</h2>
                <p>เรียนรู้ สังเกต ลงมือทำ และสะท้อนสิ่งที่ได้พบเจอ</p>
                <div className="hero-progress"><span /><span /><span /></div>
                <div className="hero-panel__foot"><span>เส้นทางการเรียนรู้</span><b>3 ช่วงสำคัญ</b></div>
              </div>
              <div className="hero-float-card hero-float-card--bottom"><span className="hero-float-icon hero-float-icon--light"><BookOpenCheck aria-hidden="true" /></span><span><b>พื้นที่เรียนรู้ของคุณ</b><small>บันทึกได้ทุกช่วงเวลา</small></span></div>
            </div>
          </div>
          <a href="#journey" className="hero-scroll" aria-label="เลื่อนลงไปดูเส้นทางการฝึก"><span>เลื่อนเพื่อสำรวจ</span><ArrowDown aria-hidden="true" /></a>
        </section>

        <section id="journey" className="landing-section landing-journey">
          <div className="section-heading" data-reveal>
            <p className="section-kicker">YOUR JOURNEY</p>
            <h2>เรียนรู้ทีละก้าว<br /><span>เติบโตในแบบของเรา</span></h2>
            <p>ประสบการณ์วิชาชีพครูค่อย ๆ สร้างจากการเข้าใจงานจริงและการลงมือทำในแต่ละช่วง</p>
          </div>
          <div className="journey-grid">
            {stages.map(({ number, title, text, icon: StageIcon }) => (
              <article className="journey-card" data-reveal key={number}>
                <div className="journey-card__top"><span className="journey-card__number">{number}</span><span className="journey-card__icon"><StageIcon aria-hidden="true" /></span></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="journey-card__line" />
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="landing-experience">
          <div className="experience-inner">
            <div className="experience-copy" data-reveal>
              <p className="section-kicker">MADE FOR REAL EXPERIENCE</p>
              <h2>ทุกเรื่องราวของการฝึก<br /><span>มีพื้นที่ให้เติบโต</span></h2>
              <p>เก็บบันทึกและหลักฐานไว้เป็นระเบียบ มองเห็นพัฒนาการของตัวเอง พร้อมเชื่อมการเรียนรู้กับผู้ที่คอยให้คำแนะนำ</p>
              <div className="feature-list">
                {featureCards.map(({ title, description, icon: FeatureIcon }) => (
                  <article className="feature-item" key={title}>
                    <span className="feature-item__icon"><FeatureIcon aria-hidden="true" /></span>
                    <span><b>{title}</b><small>{description}</small></span>
                  </article>
                ))}
              </div>
              <a href="/login" className="text-link">เข้าสู่พื้นที่ฝึกของคุณ <ArrowRight aria-hidden="true" /></a>
            </div>
            <div className="campus-gallery" data-reveal>
              <figure className="campus-photo campus-photo--main">
                <img src="https://www.fte.rmuti.ac.th/main/sites/default/files/8-v3-Gray.jpg" alt="อาคารคณะครุศาสตร์อุตสาหกรรม มทร.อีสาน วิทยาเขตขอนแก่น" loading="lazy" />
                <figcaption><MapPin aria-hidden="true" /><span>คณะครุศาสตร์อุตสาหกรรม<br /><b>วิทยาเขตขอนแก่น</b></span></figcaption>
              </figure>
              <figure className="campus-photo campus-photo--small">
                <img src="https://rmuti.ac.th/one/ess/image/kk.jpg" alt="ป้ายมหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน วิทยาเขตขอนแก่น" loading="lazy" />
                <figcaption>บ้านของการเรียนรู้และการลงมือทำ</figcaption>
              </figure>
              <div className="campus-sticker"><Sparkles aria-hidden="true" /><span>เรียนรู้<br /><b>จากของจริง</b></span></div>
              <p className="campus-credit">ภาพบรรยากาศจากเว็บไซต์ มทร.อีสาน</p>
            </div>
          </div>
        </section>

        <section id="guide" className="landing-guide">
          <div className="guide-card" data-reveal>
            <div className="guide-intro">
              <span className="guide-icon"><BookOpenCheck aria-hidden="true" /></span>
              <p className="section-kicker">QUICK GUIDE</p>
              <h2>เริ่มต้นใช้งาน<br />ได้ไม่ยากเลย</h2>
              <p>ทำความรู้จักระบบและขั้นตอนหลักก่อนเริ่มบันทึกประสบการณ์ของคุณ</p>
              <a href="/login" className="guide-button">เข้าสู่ระบบเพื่อเริ่มต้น <ArrowRight aria-hidden="true" /></a>
            </div>
            <div className="guide-steps">
              <article><span>01</span><div><b>เข้าสู่ระบบ</b><p>ใช้บัญชีมหาวิทยาลัยของคุณเพื่อเข้าใช้งาน</p></div><ArrowUpRight aria-hidden="true" /></article>
              <article><span>02</span><div><b>เลือกเมนูตามบทบาท</b><p>เข้าถึงเครื่องมือที่เหมาะกับนักศึกษาและผู้ดูแลการฝึก</p></div><ArrowUpRight aria-hidden="true" /></article>
              <article><span>03</span><div><b>บันทึกและส่งต่อการเรียนรู้</b><p>เพิ่มกิจกรรม หลักฐาน และรับข้อเสนอแนะได้ในที่เดียว</p></div><ArrowUpRight aria-hidden="true" /></article>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner"><a href="/" className="landing-brand landing-brand--footer"><img src="/Logo_rmuti-removebg-preview.png" alt="" /><span className="landing-brand__title">ฝึกปฏิบัติวิชาชีพ<br />ระหว่างเรียน<span className="landing-brand__sub">คณะครุศาสตร์อุตสาหกรรม · ขอนแก่น</span></span></a><p>มหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน วิทยาเขตขอนแก่น</p><a href="/login" className="footer-link">เข้าสู่ระบบ <ArrowUpRight aria-hidden="true" /></a></div>
      </footer>
    </div>
  )
}
