import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const NAV = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects-section' },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact', id: 'contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const go = (id: string) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      style={{
        position: 'fixed', top: 14, left: '50%', transform: 'translateX(-50%)',
        zIndex: 1000, width: 'calc(100% - 4rem)', maxWidth: 860,
        height: 52, padding: '0 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? 'rgba(6,6,16,0.9)' : 'rgba(6,6,16,0.6)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(124,58,237,0.15)',
        borderRadius: 14,
        boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.1)' : 'none',
        transition: 'all 0.3s',
      }}
    >
      {/* Logo */}
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
      >
        <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#a3e635)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13, color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>S</div>
        <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, fontSize: 13, color: '#f1f5f9' }}>Shriyanshu</span>
      </motion.div>

      {/* Desktop links */}
      <div className="nav-desktop" style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        {NAV.map((n) => (
          <motion.button key={n.id} onClick={() => go(n.id)}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            style={{ background: 'transparent', border: '1px solid transparent', color: '#475569', padding: '5px 11px', borderRadius: 8, cursor: 'pointer', fontSize: 12.5, fontFamily: 'Inter, sans-serif', fontWeight: 500, transition: 'all 0.2s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#a78bfa'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(124,58,237,0.25)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#475569'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'transparent' }}
          >{n.label}</motion.button>
        ))}
        <motion.a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
          whileHover={{ scale: 1.05, boxShadow: '0 0 16px rgba(124,58,237,0.4)' }} whileTap={{ scale: 0.95 }}
          style={{ marginLeft: 6, padding: '6px 14px', borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'inline-block' }}
        >Resume ↗</motion.a>
      </div>

      {/* Mobile */}
      <button onClick={() => setOpen(!open)} className="nav-mob"
        style={{ display: 'none', background: 'transparent', border: 'none', cursor: 'pointer', color: '#f1f5f9', fontSize: 20 }}
      >{open ? '✕' : '☰'}</button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            style={{ position: 'absolute', top: 58, left: 0, right: 0, background: 'rgba(6,6,16,0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: 12, padding: '12px', display: 'flex', flexDirection: 'column', gap: 4 }}
          >
            {NAV.map(n => (
              <button key={n.id} onClick={() => go(n.id)} style={{ background: 'transparent', border: 'none', color: '#e2e8f0', padding: '10px 12px', textAlign: 'left', cursor: 'pointer', fontSize: 14, borderRadius: 8 }}>{n.label}</button>
            ))}
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" style={{ padding: '10px 12px', borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#fff', textAlign: 'center', fontWeight: 700, marginTop: 4, display: 'block', fontSize: 13 }}>Download Resume ↗</a>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 640px) {
          .nav-desktop { display: none !important; }
          .nav-mob { display: block !important; }
        }
      `}</style>
    </motion.nav>
  )
}
