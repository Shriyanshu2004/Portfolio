import { useRef, useState, Suspense, lazy, useEffect } from 'react'
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'

const Scene3D = lazy(() => import('./Scene3D'))

// ── Tilt wrapper ─────────────────────────────────────────────────────────────
function Tilt({ children, style, intensity = 8 }: {
  children: React.ReactNode; style?: React.CSSProperties; intensity?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0); const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [intensity, -intensity]), { stiffness: 200, damping: 22 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-intensity, intensity]), { stiffness: 200, damping: 22 })
  const shine = useTransform(mx, [-0.5, 0.5], ['rgba(255,255,255,0)', 'rgba(255,255,255,0.04)'])
  const move = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d', perspective: 800, position: 'relative', ...style }}
    >
      <motion.div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', background: shine, pointerEvents: 'none', zIndex: 10 }} />
      {children}
    </motion.div>
  )
}

// ── Animated border card ─────────────────────────────────────────────────────
function Card({ children, style, glowColor = '#7c3aed', className = '', onClick }: {
  children: React.ReactNode; style?: React.CSSProperties; glowColor?: string; className?: string; onClick?: () => void
}) {
  return (
    <div className={className} onClick={onClick} style={{
      borderRadius: 20, position: 'relative', overflow: 'hidden',
      background: 'rgba(10,10,20,0.85)',
      backdropFilter: 'blur(16px)',
      border: `1px solid ${glowColor}22`,
      boxShadow: `0 0 0 1px ${glowColor}10, inset 0 1px 0 rgba(255,255,255,0.04)`,
      transition: 'box-shadow 0.4s, border-color 0.4s',
      ...style,
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = `0 0 40px ${glowColor}25, 0 0 0 1px ${glowColor}30, inset 0 1px 0 rgba(255,255,255,0.06)`
        el.style.borderColor = `${glowColor}40`
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = `0 0 0 1px ${glowColor}10, inset 0 1px 0 rgba(255,255,255,0.04)`
        el.style.borderColor = `${glowColor}22`
      }}
    >
      {/* Top shimmer line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${glowColor}60,transparent)`, animation: 'borderGlow 3s ease-in-out infinite' }} />
      {children}
    </div>
  )
}

// ── Typewriter ───────────────────────────────────────────────────────────────
const ROLES = ['AI Engineer', 'Generative AI Developer', 'Agentic AI Developer', 'Python Developer']
function TypeWriter() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let wi = 0, ci = 0, del = false; let t: ReturnType<typeof setTimeout>
    const tick = () => {
      if (!ref.current) return
      const w = ROLES[wi]
      if (!del) { ref.current.textContent = w.slice(0, ci + 1); ci++; if (ci === w.length) { del = true; t = setTimeout(tick, 2000); return } }
      else { ref.current.textContent = w.slice(0, ci - 1); ci--; if (ci === 0) { del = false; wi = (wi + 1) % ROLES.length } }
      t = setTimeout(tick, del ? 50 : 80)
    }
    t = setTimeout(tick, 800); return () => clearTimeout(t)
  }, [])
  return <span ref={ref} style={{ color: '#a3e635', fontWeight: 700 }} />
}

// ── Skill bar ────────────────────────────────────────────────────────────────
function SkillBar({ name, level, color, inView }: { name: string; level: number; color: string; inView: boolean }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#94a3b8' }}>{name}</span>
        <span style={{ fontSize: 10, color, fontWeight: 700 }}>{level}%</span>
      </div>
      <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <motion.div initial={{ width: 0 }} animate={inView ? { width: `${level}%` } : {}}
          transition={{ duration: 1.1, ease: 'easeOut', delay: 0.2 }}
          style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg,${color},${color}88)` }}
        />
      </div>
    </div>
  )
}

// ── Tag ──────────────────────────────────────────────────────────────────────
function Tag({ text, color }: { text: string; color: string }) {
  return (
    <motion.span whileHover={{ scale: 1.1, y: -2 }} style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 100,
      background: `${color}10`, border: `1px solid ${color}28`,
      fontSize: 11, color, fontWeight: 600, cursor: 'default', margin: '3px 3px 0 0',
    }}>{text}</motion.span>
  )
}

// ── Counter ──────────────────────────────────────────────────────────────────
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    let start = 0; const step = to / 40
    const t = setInterval(() => {
      start += step; if (start >= to) { start = to; clearInterval(t) }
      if (ref.current) ref.current.textContent = Math.floor(start) + suffix
    }, 30)
    return () => clearInterval(t)
  }, [inView, to, suffix])
  return <span ref={ref}>0{suffix}</span>
}

// ── MAIN EXPORT ──────────────────────────────────────────────────────────────
export default function BentoGrid() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [activeProject, setActiveProject] = useState(0)

  const PROJECTS = [
    { title: 'SwasthyaVanni', emoji: '🩺', color: '#a3e635', status: 'TOP 8', link: null, tech: ['Python','CustomTkinter','Dwani.ai','gTTS','PIL'], desc: 'A bilingual English/Kannada voice-first healthcare assistant with appointment booking, rescheduling, cancellation, SOS support, and symptom-based doctor discovery.' },
    { title: 'Multi-Agent Workflow Application', emoji: '🤖', color: '#7c3aed', status: 'LIVE', link: 'https://multi-agent-workflow-mu.vercel.app', tech: ['AI Agents','Backend Integration','Vercel'], desc: 'A live, publicly deployed multi-agent workflow application with integrated AI components and a production backend.' },
    { title: 'AI/ML Practical Implementations', emoji: '🧠', color: '#f472b6', status: 'BUILT', link: null, tech: ['Python','Transformers','Detoxify','Jupyter'], desc: 'Pretrained-model image classification with confidence evaluation and human-verification experiments, plus toxicity detection using Detoxify.' },
  ]

  const p = PROJECTS[activeProject]

  return (
    <div ref={ref} style={{ padding: '90px 3rem 4rem', maxWidth: 1280, margin: '0 auto' }}>

      {/* ═══════════════════════════════ HERO ROW ═══════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 14, marginBottom: 14 }}>

        {/* Hero name card */}
        <Tilt intensity={6}>
          <Card glowColor="#7c3aed" style={{ padding: '44px 40px', minHeight: 360 }}>
            <div style={{ position: 'absolute', top: -80, right: -80, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.18) 0%,transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' }} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 100, border: '1px solid rgba(163,230,53,0.3)', background: 'rgba(163,230,53,0.06)', fontSize: 10.5, color: '#a3e635', fontWeight: 700, letterSpacing: 1.5, marginBottom: 24 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#a3e635', display: 'inline-block', animation: 'pulse-dot 2s infinite' }} />
                OPEN TO INTERNSHIPS
              </div>
              <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>Hello, I'm</div>
              <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 'clamp(2rem,3.5vw,3.6rem)', fontWeight: 900, lineHeight: 1.05, letterSpacing: -2, marginBottom: 14 }}>
                Shriyanshu<br />
                <span style={{ background: 'linear-gradient(135deg,#7c3aed,#a78bfa 40%,#a3e635)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Rout Ray</span>
              </h1>
              <div style={{ fontSize: 15, color: '#334155', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, height: 32 }}>
                <span style={{ color: '#7c3aed', fontWeight: 700 }}>→</span>
                <TypeWriter />
                <motion.span animate={{ opacity: [1,0] }} transition={{ duration: 0.5, repeat: Infinity }} style={{ color: '#a3e635' }}>_</motion.span>
              </div>
              <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.8, marginBottom: 28, maxWidth: 420 }}>
                Computer Science and AI undergraduate building <strong style={{ color: '#a78bfa' }}>LLM-powered applications</strong>,
                voice-first AI, retrieval systems, and reliable Python backends.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <motion.button whileHover={{ scale: 1.05, boxShadow: '0 0 28px rgba(124,58,237,0.5)' }} whileTap={{ scale: 0.96 }}
                  onClick={() => document.getElementById('projects-section')?.scrollIntoView({ behavior: 'smooth' })}
                  style={{ padding: '11px 24px', borderRadius: 10, background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: 'none', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >See My Work →</motion.button>
                <motion.a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
                  style={{ padding: '11px 24px', borderRadius: 10, background: 'transparent', border: '1px solid rgba(163,230,53,0.25)', color: '#a3e635', fontSize: 13, fontWeight: 600, display: 'inline-block' }}
                >Resume ↗</motion.a>
              </div>
            </motion.div>
          </Card>
        </Tilt>

        {/* 3D Scene card */}
        <Tilt intensity={4}>
          <Card glowColor="#a3e635" style={{ minHeight: 360, overflow: 'hidden', padding: 0 }}>
            <Suspense fallback={
              <div style={{ width: '100%', height: '100%', minHeight: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  style={{ width: 48, height: 48, borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#7c3aed', borderRightColor: '#a3e635' }}
                />
              </div>
            }>
              <Scene3D />
            </Suspense>
            {/* Labels over 3D */}
            {[
              { t: 'Agentic AI', s: { top: 14, right: 14 }, c: '#7c3aed' },
              { t: 'Python', s: { bottom: 60, left: 14 }, c: '#a3e635' },
              { t: 'Transformers', s: { bottom: 14, right: 14 }, c: '#f472b6' },
            ].map(l => (
              <motion.div key={l.t} animate={{ y: [0,-5,0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: Math.random() * 2 }}
                style={{ position: 'absolute', ...l.s, padding: '4px 10px', borderRadius: 8, background: `${l.c}18`, border: `1px solid ${l.c}35`, fontSize: 11, color: l.c, fontWeight: 600, backdropFilter: 'blur(8px)', zIndex: 5 }}
              >{l.t}</motion.div>
            ))}
          </Card>
        </Tilt>
      </div>

      {/* ═══════════════════════════════ STATS ROW ══════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 14 }}>
        {[
          { n: 3, suf: '+', l: 'Projects Built', c: '#7c3aed', icon: '🚀' },
          { n: 8, suf: '', l: 'Hackathon Top 8', c: '#f472b6', icon: '🏆' },
          { n: 5, suf: 'th', l: 'Semester', c: '#22d3ee', icon: '📚' },
          { n: 2028, suf: '', l: 'Graduation Year', c: '#a3e635', icon: '🎓' },
        ].map((s) => (
          <Tilt key={s.l} intensity={10}>
            <Card glowColor={s.c} style={{ padding: '24px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 28, fontWeight: 900, color: s.c, lineHeight: 1, marginBottom: 4 }}>
                <Counter to={s.n} suffix={s.suf} />
              </div>
              <div style={{ fontSize: 11, color: '#334155', letterSpacing: 0.5 }}>{s.l}</div>
            </Card>
          </Tilt>
        ))}
      </div>

      {/* ═══════════════════════ ABOUT + SKILLS ROW ═════════════════════════════ */}
      <div id="about" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>

        {/* Bio card - spans 2 cols */}
        <Tilt intensity={5} style={{ gridColumn: '1 / 3' }}>
          <Card glowColor="#7c3aed" style={{ padding: '32px', minHeight: 280 }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg,#7c3aed,#a3e635)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900, color: '#fff', fontFamily: 'Space Grotesk, sans-serif', flexShrink: 0, boxShadow: '0 0 20px rgba(124,58,237,0.4)' }}>S</div>
              <div>
                <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 }}>About Me</div>
                <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 20, fontWeight: 800, marginBottom: 12, letterSpacing: -0.5 }}>The person behind the code</h2>
                <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.85, marginBottom: 16 }}>
                  I'm a <strong style={{ color: '#a78bfa' }}>3rd-year B.Tech Computer Science and Artificial Intelligence</strong> student at Chanakya University, currently in the 5th semester. I ship working Python AI applications with pretrained transformers, speech APIs, backend integration, and production deployment. I'm seeking <strong style={{ color: '#a3e635' }}>AI/ML, Generative AI, and software engineering internships</strong>.
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['📍 Bangalore','🎓 5th Sem','⚡ Python-first','🤖 Generative AI','🔗 Agentic AI'].map(t => (
                    <span key={t} style={{ padding: '4px 10px', borderRadius: 100, background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.18)', fontSize: 11, color: '#a78bfa', fontWeight: 600 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </Tilt>

        {/* Education card */}
        <Tilt intensity={10}>
          <Card glowColor="#a3e635" style={{ padding: '28px', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 36, marginBottom: 12, animation: 'float 3s ease-in-out infinite' }}>🎓</div>
              <div style={{ fontSize: 11, color: '#a3e635', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Education</div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 16, fontWeight: 800, color: '#f1f5f9', marginBottom: 6 }}>B.Tech CSAI</div>
              <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.7 }}>Chanakya University<br />Bangalore · 2028</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a3e635', animation: 'pulse-dot 2s infinite' }} />
              <span style={{ fontSize: 11, color: '#a3e635', fontWeight: 600 }}>Currently 5th Semester</span>
            </div>
          </Card>
        </Tilt>
      </div>

      {/* ═══════════════════════════════ SKILLS ROW ═════════════════════════════ */}
      <div id="skills" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
        {[
          { cat: 'Languages', icon: '{ }', color: '#7c3aed', skills: [{ n: 'Python', l: 92 }, { n: 'SQL', l: 78 }, { n: 'JavaScript', l: 76 }, { n: 'C', l: 65 }] },
          { cat: 'AI / ML', icon: '🧠', color: '#a3e635', skills: [{ n: 'Transformers', l: 88 }, { n: 'NLP', l: 86 }, { n: 'Computer Vision', l: 82 }, { n: 'Model Evaluation', l: 84 }] },
          { cat: 'Agentic AI', icon: '⚙️', color: '#f472b6', skills: [{ n: 'AI Agents', l: 88 }, { n: 'Multi-Agent', l: 87 }, { n: 'Tool Calling', l: 82 }, { n: 'Workflows', l: 85 }] },
          { cat: 'Tools', icon: '🛠️', color: '#22d3ee', skills: [{ n: 'REST APIs', l: 86 }, { n: 'NumPy/Pandas', l: 82 }, { n: 'Git/GitHub', l: 85 }, { n: 'Vercel', l: 82 }] },
        ].map((g) => (
          <Tilt key={g.cat} intensity={10}>
            <Card glowColor={g.color} style={{ padding: '22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: `${g.color}15`, border: `1px solid ${g.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.icon === '{ }' ? 12 : 16, fontWeight: 900, color: g.color }}>
                  {g.icon}
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{g.cat}</span>
              </div>
              {g.skills.map(s => <SkillBar key={s.n} name={s.n} level={s.l} color={g.color} inView={inView} />)}
            </Card>
          </Tilt>
        ))}
      </div>

      {/* ═══════════════════════════════ TECH TAGS ══════════════════════════════ */}
      <div style={{ marginBottom: 14 }}>
        <Card glowColor="#7c3aed" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: 10, color: '#334155', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Full Tech Stack</div>
          <div>
            {['Python','MERN Stack','React','Node.js','MongoDB','FastAPI','Hugging Face','Transformers','Detoxify','NumPy','Pandas','Pillow','REST APIs','Dwani.ai','gTTS','LangChain','LangGraph','MCP','RAG','Embeddings','Semantic Search','FAISS','ChromaDB','Docker','PostgreSQL','Vercel','Git','GitHub'].map((t, i) => (
              <Tag key={t} text={t} color={['#7c3aed','#a3e635','#f472b6','#22d3ee','#fb923c'][i % 5]} />
            ))}
          </div>
        </Card>
      </div>

      {/* ═══════════════════════════ PROJECTS ROW ═══════════════════════════════ */}
      <div id="projects-section" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 14, marginBottom: 14 }}>

        {/* Main project display */}
        <Tilt intensity={4}>
          <Card glowColor={p.color} style={{ padding: '36px', minHeight: 340 }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${p.color},transparent)` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: 40 }}>{p.emoji}</span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 15, fontWeight: 800, color: '#f1f5f9' }}>{p.title}</span>
                  <span style={{ padding: '2px 8px', borderRadius: 100, background: p.status === 'LIVE' ? 'rgba(163,230,53,0.12)' : `${p.color}12`, border: `1px solid ${p.status === 'LIVE' ? 'rgba(163,230,53,0.3)' : p.color + '25'}`, fontSize: 9, color: p.status === 'LIVE' ? '#a3e635' : p.color, fontWeight: 700, letterSpacing: 1 }}>● {p.status}</span>
                </div>
              </div>
            </div>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.8, marginBottom: 20 }}>{p.desc}</p>
            <div style={{ marginBottom: 20 }}>
              {p.tech.map(t => <Tag key={t} text={t} color={p.color} />)}
            </div>
            {p.link && (
              <motion.a href={p.link} target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.05, boxShadow: `0 0 24px ${p.color}40` }} whileTap={{ scale: 0.96 }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 20px', borderRadius: 10, background: `linear-gradient(135deg,${p.color},${p.color}cc)`, color: '#fff', fontSize: 12, fontWeight: 700 }}
              >View Live ↗</motion.a>
            )}
          </Card>
        </Tilt>

        {/* Project switcher */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PROJECTS.map((proj, i) => (
            <Tilt key={i} intensity={8}>
              <Card glowColor={proj.color}
                style={{ padding: '18px 20px', cursor: 'pointer', background: activeProject === i ? `rgba(${proj.color === '#7c3aed' ? '124,58,237' : proj.color === '#a3e635' ? '163,230,53' : '244,114,182'},0.08)` : 'rgba(10,10,20,0.85)' }}
                onClick={() => setActiveProject(i)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 28, animation: activeProject === i ? 'float 2s ease-in-out infinite' : 'none' }}>{proj.emoji}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: activeProject === i ? proj.color : '#94a3b8', marginBottom: 3 }}>{proj.title}</div>
                    <div style={{ fontSize: 10, color: '#334155' }}>{proj.tech.slice(0,3).join(' · ')}</div>
                  </div>
                  {activeProject === i && <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: proj.color, boxShadow: `0 0 8px ${proj.color}` }} />}
                </div>
              </Card>
            </Tilt>
          ))}
        </div>
      </div>

      {/* ═══════════════════════ ACHIEVEMENT + CONTACT ROW ══════════════════════ */}
      <div id="achievements" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 14, marginBottom: 14 }}>

        {/* Achievement */}
        <Tilt intensity={5}>
          <Card glowColor="#fb923c" style={{ padding: '32px' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,#7c3aed,#f472b6,#fb923c,#a3e635)' }} />
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <motion.div animate={{ rotate: [0,-10,10,-10,0] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
                style={{ fontSize: 52, filter: 'drop-shadow(0 0 16px rgba(251,146,60,0.5))' }}
              >🏆</motion.div>
              <div>
                <div style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 100, background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.28)', fontSize: 10, color: '#fb923c', fontWeight: 700, letterSpacing: 1, marginBottom: 10 }}>
                  TOP 8 FINALIST · SRISHTI HACKATHON 2025
                </div>
                <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 18, fontWeight: 900, marginBottom: 8, letterSpacing: -0.5 }}>SwasthyaVanni</h3>
                <p style={{ fontSize: 13, color: '#f472b6', fontWeight: 600, marginBottom: 10 }}>Voice-Enabled Healthcare Platform</p>
                <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.8, marginBottom: 14 }}>
                  English/Kannada voice-first healthcare assistant built with Dwani.ai and gTTS, with appointment workflows, emergency SOS support, and doctor recommendations for the "Voice-First Innovation for Bharat" theme.
                </p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Voice AI','Healthcare','English/Kannada','Accessibility'].map(t => <Tag key={t} text={t} color="#fb923c" />)}
                </div>
                <p style={{ fontSize: 11, color: '#64748b', marginTop: 12 }}>
                  Also active in OJAS Tech Fest 2026 organizing, the Abhyana Adventure Club, and NCC Navy Wing.
                </p>
              </div>
            </div>
          </Card>
        </Tilt>

        {/* Contact */}
        <div id="contact" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Tilt intensity={8}>
            <Card glowColor="#7c3aed" style={{ padding: '24px' }}>
              <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>Get In Touch</div>
              <h3 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 17, fontWeight: 800, marginBottom: 8 }}>
                Open for <span style={{ background: 'linear-gradient(90deg,#7c3aed,#a3e635)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>opportunities</span>
              </h3>
              <p style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.7, marginBottom: 16 }}>
                3rd-year CS & AI undergraduate looking for internships in AI/ML, Generative AI, and software engineering.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <motion.a href="https://linkedin.com/in/shriyanshu-rout-ray-4a7a601ba"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03, boxShadow: '0 0 24px rgba(124,58,237,0.4)' }} whileTap={{ scale: 0.97 }}
                  style={{ padding: '10px 18px', borderRadius: 10, background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#fff', fontSize: 12, fontWeight: 700, textAlign: 'center', display: 'block' }}
                >Connect on LinkedIn ↗</motion.a>
              </div>
            </Card>
          </Tilt>

          {/* Social links */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { icon: '💼', label: 'LinkedIn', href: 'https://linkedin.com/in/shriyanshu-rout-ray-4a7a601ba', color: '#22d3ee' },
              { icon: '🐙', label: 'GitHub', href: 'https://github.com/Shriyanshu2004', color: '#a78bfa' },
              { icon: '🌐', label: 'Portfolio', href: 'https://portfolio-lemon-mu-xu0r5o9tyt.vercel.app', color: '#a3e635' },
              { icon: '📄', label: 'Resume', href: '/resume.pdf', color: '#fb923c' },
            ].map(s => (
              <Tilt key={s.label} intensity={12}>
                <Card glowColor={s.color} style={{ padding: '14px', cursor: 'pointer' }}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{s.icon}</span>
                    <span style={{ fontSize: 11, color: s.color, fontWeight: 600 }}>{s.label}</span>
                  </a>
                </Card>
              </Tilt>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════ FOOTER ROW ═════════════════════════════ */}
      <Card glowColor="#7c3aed" style={{ padding: '20px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg,#7c3aed,#a3e635)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13, color: '#fff' }}>S</div>
            <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, color: '#334155' }}>Shriyanshu Rout Ray</span>
          </div>
          <span style={{ fontSize: 11, color: '#1e293b' }}>Built with React · Three.js · Framer Motion</span>
          <div style={{ display: 'flex', gap: 16 }}>
            {[{ l: 'GitHub', h: 'https://github.com/Shriyanshu2004' }, { l: 'LinkedIn', h: 'https://linkedin.com/in/shriyanshu-rout-ray-4a7a601ba' }].map(x => (
              <motion.a key={x.l} href={x.h} target="_blank" rel="noopener noreferrer"
                whileHover={{ color: '#7c3aed' }} style={{ fontSize: 12, color: '#1e293b', transition: 'color 0.2s' }}
              >{x.l}</motion.a>
            ))}
          </div>
        </div>
      </Card>

      <style>{`
        @media (max-width: 1024px) {
          #hero > div, #about > div { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          div[style*="padding: '90px 3rem'"] { padding: 80px 1rem 2rem !important; }
        }
      `}</style>
    </div>
  )
}
