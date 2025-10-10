 
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
}

const stagger = {
  show: { transition: { staggerChildren: 0.12 } }
}

export default function Home() {
  return (
    <div className="relative min-h-[calc(100vh-6rem)] flex items-center">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 h-80 w-80 bg-gradient-to-br from-blue-500/50 to-purple-500/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 bg-gradient-to-tr from-pink-500/40 to-amber-400/40 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(transparent_1px,rgba(255,255,255,0.6)_1px)] bg-[size:16px_16px]" />
      </div>

      <div className="relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <motion.section
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid lg:grid-cols-2 gap-10 items-center"
          >
            <div>
              <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                Learn without limits
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                  with Learnify
                </span>
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-5 text-lg text-gray-600 max-w-2xl">
                A modern platform where instructors build engaging courses and students enroll in seconds.
                Secure. Fast. Beautiful.
              </motion.p>

              <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/instructor"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  Go to Instructor
                </Link>
                <Link
                  to="/student"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-gray-900 font-semibold border border-gray-200 hover:bg-gray-50 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  Go to Student
                </Link>
              </motion.div>

              {/* Stats */}
            </div>

            {/* Showcase card */}
            <motion.div variants={fadeUp} className="relative">
              <div className="group rounded-3xl border border-white/50 bg-white/70 backdrop-blur-xl p-6 shadow-2xl">
                <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 grid place-items-center">
                  <motion.div
                    initial={{ scale: 0.9, rotate: -2, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="w-11/12 h-5/6 rounded-2xl bg-white border border-gray-100 shadow-xl grid grid-rows-3"
                  >
                    <div className="border-b border-gray-100 p-4 flex items-center justify-between">
                      <div className="font-semibold">Your Courses</div>
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                        <span className="size-2 rounded-full bg-green-500" /> live
                      </span>
                    </div>
                    <div className="row-span-2 grid grid-cols-3 gap-4 p-4">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          whileHover={{ y: -4, scale: 1.02 }}
                          className="rounded-xl border border-gray-100 bg-white p-4 shadow hover:shadow-lg"
                        >
                          <div className="h-24 rounded-lg bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100" />
                          <div className="mt-3 h-2 w-2/3 rounded bg-gray-200" />
                          <div className="mt-2 h-2 w-1/2 rounded bg-gray-200" />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.section>

          {/* Features Section */}
          <motion.section
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="mt-16 grid md:grid-cols-3 gap-6"
          >
            {[
              {
                title: 'Secure JWT Auth',
                desc: 'Robust authentication keeps your data safe across services.',
                icon: (
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 3l7 4v5c0 5-3.5 9-7 9s-7-4-7-9V7l7-4z" />
                  </svg>
                ),
              },
              {
                title: 'Microservices',
                desc: 'Instructor and Student services scaled independently.',
                icon: (
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 6h6v6H4zM14 6h6v6h-6zM9 12h6v6H9z" />
                  </svg>
                ),
              },
              {
                title: 'Beautiful UI',
                desc: 'Clean, responsive design with delightful motion.',
                icon: (
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 5h18M3 12h18M3 19h18" />
                  </svg>
                ),
              },
            ].map(({ title, desc, icon }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-white/60 bg-white/70 backdrop-blur p-6 shadow-lg"
              >
                <div className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md">
                  {icon}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm text-gray-600">{desc}</p>
              </motion.div>
            ))}
          </motion.section>
        </div>
      </div>
    </div>
  )
}


