import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import BentoGrid from './components/BentoGrid'

function App() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(t)
  }, [])

  if (loading) return <Loader />

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
      <Navbar />
      <BentoGrid />
    </motion.div>
  )
}

export default App
