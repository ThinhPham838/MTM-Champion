import { motion } from 'motion/react'

// Trượt lên và hiện dần khi cuộn tới.
export default function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.3, 1] }}
      {...props}
    >
      {children}
    </Tag>
  )
}
