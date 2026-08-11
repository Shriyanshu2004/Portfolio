import { motion } from 'framer-motion'

export default function Loader() {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#050508',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }}>
      {/* Spinning gradient ring */}
      <div style={{ position: 'relative', width: 80, height: 80, marginBottom: 32 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '3px solid transparent',
            borderTopColor: '#7c3aed',
            borderRightColor: '#a3e635',
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 6, borderRadius: '50%',
            border: '2px solid transparent',
            borderTopColor: '#f472b6',
            borderLeftColor: '#22d3ee',
          }}
        />
        {/* Center letter */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: 24, fontWeight: 900, color: '#f1f5f9',
        }}>S</div>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          fontFamily: 'Space Grotesk, sans-serif', fontSize: 18, fontWeight: 800,
          background: 'linear-gradient(90deg, #7c3aed, #a3e635)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 4,
        }}
      >Shriyanshu Rout Ray</motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{ fontSize: 11, color: '#374151', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 28 }}
      >CS &amp; AI · 5th Semester</motion.p>

      {/* Progress bar */}
      <div style={{ width: 160, height: 2, background: 'rgba(124,58,237,0.15)', borderRadius: 2, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          style={{ height: '100%', background: 'linear-gradient(90deg,#7c3aed,#a3e635)', borderRadius: 2 }}
        />
      </div>
    </div>
  )
}
