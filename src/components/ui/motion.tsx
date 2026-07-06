import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

/* eslint-disable react-refresh/only-export-components */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
  },
}

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
}

type MotionSectionProps = ComponentPropsWithoutRef<typeof motion.section> & {
  children: ReactNode
}

export function MotionSection({ children, ...props }: MotionSectionProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      initial={prefersReducedMotion ? false : 'hidden'}
      whileInView={prefersReducedMotion ? undefined : 'show'}
      viewport={{ once: true, amount: 0.18 }}
      variants={prefersReducedMotion ? undefined : fadeUp}
      {...props}
    >
      {children}
    </motion.section>
  )
}
