import { useEffect, useState } from 'react'
import { studentApi, instructorApi } from '../api/http'         // use both services
import { motion } from 'framer-motion'

export default function StudentDashboard() {
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(null)
  const [unenrolling, setUnenrolling] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [materials, setMaterials] = useState([])

  // Materials are fetched from the instructor service

  async function load() {
    setLoading(true)
    try {
      const [allRes, mineRes] = await Promise.all([
        studentApi.get('/api/courses/all'),
        studentApi.get('/api/courses/mine')
      ])
      setCourses(allRes.data)
      setEnrollments(mineRes.data)
    } catch (e) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function loadCourseMaterials(courseId) {
    try {
      // Students view materials from the instructor service (public to enrolled students via token)
      const response = await instructorApi.get(`/api/courses/${courseId}/materials`)
      setMaterials(response.data)
      setError('')
    } catch (e) {
      console.error('Error loading materials:', e)
      setError('Failed to load course materials')
      setMaterials([])
    }
  }

  async function handleViewMaterial(courseId, material) {
    try {
      const url = `/api/courses/${courseId}/materials/${material.id}/download`
      const response = await instructorApi.get(url, { responseType: 'blob' })
      const blob = new Blob([response.data], { type: material.materialType || response.headers['content-type'] || 'application/octet-stream' })
      const blobUrl = window.URL.createObjectURL(blob)
      const win = window.open(blobUrl, '_blank')
      if (!win) {
        const a = document.createElement('a')
        a.href = blobUrl
        a.download = material.materialName || 'file'
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
    } catch (e) {
      setError('Unable to view material')
    }
  }

  useEffect(() => {
    if (selectedCourse) loadCourseMaterials(selectedCourse.id)
  }, [selectedCourse])

  async function enroll(courseId) {
    setEnrolling(courseId)
    setError('')
    try {
      await studentApi.post(`/api/courses/enroll/${courseId}`)
      await load()
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to enroll')
    } finally {
      setEnrolling(null)
    }
  }

  async function unenroll(courseId) {
    setUnenrolling(courseId)
    setError('')
    try {
      await studentApi.post(`/api/courses/unenroll/${courseId}`)
      await load()
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to unenroll')
    } finally {
      setUnenrolling(null)
    }
  }

  const filteredCourses = courses.filter(course =>
    (course.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (course.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Defensive: support various enrollment shapes
  const enrolledIds = new Set(
    enrollments.map(e => e.courseId ?? e.course?.id ?? e.id)
  )

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 } }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 py-10 px-4">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <motion.h1 className="text-4xl font-bold text-white drop-shadow-lg"
            initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}>
            Student Dashboard
          </motion.h1>

          <div className="flex items-center space-x-2">
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search courses..."
              className="px-3 py-2 rounded-lg bg-white/10 text-white placeholder-white/60"
            />
            <motion.button
              onClick={() => load()}
              className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-white/30 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              <span>Refresh</span>
            </motion.button>
          </div>
        </div>

        {error && (
          <motion.div className="w-full p-4 mb-6 rounded-lg bg-red-500/80 text-white font-medium" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {selectedCourse ? (
            <motion.div className="card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {selectedCourse.title} - Materials
                </h2>
                <motion.button onClick={() => setSelectedCourse(null)} className="bg-white/20 text-white px-3 py-1 rounded-lg hover:bg-white/30 transition-all duration-300" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  Back to Courses
                </motion.button>
              </div>

              {materials.length > 0 ? (
                <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
                  {materials.map(material => (
                    <motion.div key={material.id} variants={item} className="bg-white/10 p-4 rounded-xl flex justify-between items-center border border-white/10">
                      <div>
                        <h3 className="text-white font-medium">{material.materialName}</h3>
                        <p className="text-white/70 text-sm">{material.uploadDate ? new Date(material.uploadDate).toLocaleDateString() : ''}</p>
                      </div>
                      <button 
                        onClick={() => handleViewMaterial(selectedCourse.id, material)}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors duration-300 flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 6h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
                        </svg>
                        View
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <p className="text-white/70 text-center py-8">No materials available for this course.</p>
              )}
            </motion.div>
          ) : (
            <motion.div className="card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Available Courses
              </h2>

              {loading ? (
                <div className="flex justify-center items-center h-40">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                </div>
              ) : (
                <motion.ul className="space-y-4" variants={container} initial="hidden" animate="show">
                  {filteredCourses.length === 0 ? (
                    <motion.li variants={item} className="text-white/80 text-center py-8">
                      No courses available at the moment
                    </motion.li>
                  ) : (
                    filteredCourses.map(c => (
                      <motion.li key={c.id} variants={item} className="bg-white/20 backdrop-blur-md rounded-xl p-5 border border-white/30 hover:bg-white/30 transition-all duration-300" whileHover={{ scale: 1.02, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-lg text-white">{c.title}</div>
                            <div className="text-sm text-white/80">{c.description} <span className="italic">(by {c.instructorName})</span></div>
                          </div>
                          {enrolledIds.has(c.id) ? (
                            <div className="flex items-center space-x-2">
                              <motion.span className="bg-green-500/80 text-white px-3 py-1 rounded-full text-sm font-medium" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
                                Enrolled
                              </motion.span>
                              <motion.button
                                onClick={() => { setSelectedCourse(c); }}
                                className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors duration-300 flex items-center"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Materials
                              </motion.button>
                            </div>
                          ) : (
                            <motion.button
                              className="btn-primary"
                              onClick={() => enroll(c.id)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              disabled={enrolling === c.id}
                            >
                              {enrolling === c.id ? 'Enrolling...' : 'Enroll'}
                            </motion.button>
                          )}
                        </div>
                      </motion.li>
                    ))
                  )}
                </motion.ul>
              )}
            </motion.div>
          )}

          <motion.div className="card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              My Enrollments
            </h2>

            {loading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
              </div>
            ) : (
              <motion.ul className="space-y-4" variants={container} initial="hidden" animate="show">
                {enrollments.length === 0 ? (
                  <motion.li variants={item} className="text-white/80 text-center py-8">
                    You haven't enrolled in any courses yet
                  </motion.li>
                ) : (
                  enrollments.map(e => {
                    const courseId = e.courseId ?? e.course?.id ?? e.id
                    const enrollmentKey = e.id ?? `enroll-${courseId}`
                    return (
                      <motion.li key={enrollmentKey} variants={item} className="bg-white/20 backdrop-blur-md rounded-xl p-5 border border-white/30 hover:bg-white/30 transition-all duration-300" whileHover={{ scale: 1.02, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}>
                        <div className="flex items-center justify-between">
                          <div className="text-white">
                            <div className="font-medium">Enrollment #{e.id ?? enrollmentKey}</div>
                            <div className="text-sm text-white/80">Course ID: {courseId}</div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <motion.span className="bg-blue-500/80 text-white px-3 py-1 rounded-full text-sm font-medium" whileHover={{ scale: 1.05 }}>
                              Active
                            </motion.span>
                            <motion.button
                              onClick={() => {
                                // Find the course in the courses array
                                const course = courses.find(c => c.id === courseId);
                                if (course) {
                                  setSelectedCourse(course);
                                }
                              }}
                              className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors duration-300 flex items-center"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              Materials
                            </motion.button>
                            <motion.button
                              onClick={() => unenroll(courseId)}
                              className="bg-red-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              disabled={unenrolling === courseId}
                            >
                              {unenrolling === courseId ? 'Unenrolling...' : 'Unenroll'}
                            </motion.button>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })
                )}
              </motion.ul>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
