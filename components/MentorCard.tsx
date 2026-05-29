import { motion } from "framer-motion"

type MentorCardProps = {
  title: string
  content: string
}

function MentorCard({
  title,
  content
}: MentorCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-6 rounded-2xl border border-slate-800 bg-white/5 p-5 backdrop-blur-lg"
    >
      <h2 className="text-lg font-semibold">
        {title}
      </h2>

      <p className="mt-3 leading-7 text-slate-300">
        {content}
      </p>
    </motion.div>
  )
}

export default MentorCard