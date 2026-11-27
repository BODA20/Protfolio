import { motion } from 'framer-motion'
import { Download } from 'lucide-react'
import Magnetic from './Magnetic'

/**
 * Magnetic terminal-styled CV download action button.
 */
const DownloadCVButton = () => {
  return (
    <Magnetic strength={0.22}>
      <motion.a
        href="/Abdurrahman_Saber_CV.pdf"
        download="Abdurrahman_Saber_CV.pdf"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="group relative flex w-fit items-center gap-3 rounded-lg border border-cyan-400/35 bg-[#0b1222]/85 px-6 py-4 font-mono text-sm text-cyan-300 backdrop-blur-md shadow-[0_0_20px_rgba(0,212,255,0.08)] transition-all duration-300 hover:border-cyan-400 hover:bg-cyan-400/10 hover:shadow-[0_0_28px_rgba(0,212,255,0.35)]"
      >
        {/* Subtle terminal scanline overlay on hover */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="h-full w-full bg-[linear-gradient(transparent_50%,rgba(0,212,255,0.12)_50%)] bg-[length:100%_4px]" />
        </div>

        <Download
          size={18}
          className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5"
        />

        <span className="relative z-10">{'> ./download_cv.sh'}</span>

        {/* Blinking terminal cursor */}
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="relative z-10 ml-1 h-4 w-2 bg-cyan-400"
        />
      </motion.a>
    </Magnetic>
  )
}

export default DownloadCVButton
