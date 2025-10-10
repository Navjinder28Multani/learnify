import { useEffect, useState, useRef } from 'react'
import { instructorApi } from '../api/http'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingCourseId, setEditingCourseId] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [materials, setMaterials] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef(null)

  async function load() {
    setLoading(true)
    try {
      const response = await instructorApi.get('/api/courses/mine')
      setCourses(response.data)
    } catch (e) { 
      setError('Failed to load courses') 
    } finally {
      setLoading(false)
    }
  }

  async function loadCourseMaterials(courseId) {
    try {
      const response = await instructorApi.get(`/api/courses/${courseId}/materials`)
      setMaterials(response.data)
    } catch (e) {
      setError('Failed to load course materials')
    }
  }

  useEffect(() => { load() }, [])
  
  useEffect(() => {
    if (selectedCourse) {
      loadCourseMaterials(selectedCourse.id)
    }
  }, [selectedCourse])

  async function addCourse(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Course title is required')
      return
    }
    
    if (isEditing) {
      updateCourse()
      return
    }
    
    setIsAdding(true)
    setError('')
    try {
      await instructorApi.post('/api/courses', { title, description })
      setTitle(''); 
      setDescription('');
      load()
    } catch (e) { 
      setError('Failed to add course') 
    } finally {
      setIsAdding(false)
    }
  }
  
  function startEditing(course) {
    setTitle(course.title)
    setDescription(course.description || '')
    setEditingCourseId(course.id)
    setIsEditing(true)
  }
  
  async function updateCourse() {
    if (!title.trim()) {
      setError('Course title is required')
      return
    }
    
    setIsAdding(true)
    setError('')
    try {
      await instructorApi.put(`/api/courses/${editingCourseId}`, { title, description })
      setTitle('')
      setDescription('')
      setIsEditing(false)
      setEditingCourseId(null)
      load()
    } catch (e) {
      setError('Failed to update course')
    } finally {
      setIsAdding(false)
    }
  }
  
  function cancelEditing() {
    setTitle('')
    setDescription('')
    setIsEditing(false)
    setEditingCourseId(null)
  }

  async function deleteCourse(id) {
    try {
      await instructorApi.delete(`/api/courses/${id}`)
      load()
    } catch (e) { setError('Failed to delete') }
  }

  async function uploadMaterial(e) {
    e.preventDefault()
    if (!selectedCourse) {
      setError('Please select a course first')
      return
    }

    const files = fileInputRef.current.files
    if (!files || files.length === 0) {
      setError('Please select a file to upload')
      return
    }

    setIsUploading(true)
    setError('')
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', files[0])
      formData.append('courseId', selectedCourse.id)
      formData.append('materialType', files[0].type)
      formData.append('materialName', files[0].name)

      await instructorApi.post(`/api/courses/${selectedCourse.id}/materials`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(percentCompleted)
        }
      })

      // Reset file input
      fileInputRef.current.value = ''
      // Reload materials
      loadCourseMaterials(selectedCourse.id)
    } catch (e) {
      setError('Failed to upload material')
    } finally {
      setIsUploading(false)
    }
  }

  async function deleteMaterial(materialId) {
    if (!selectedCourse) return
    
    try {
      await instructorApi.delete(`/api/courses/${selectedCourse.id}/materials/${materialId}`)
      loadCourseMaterials(selectedCourse.id)
    } catch (e) {
      setError('Failed to delete material')
    }
  }

  async function handleViewMaterial(material) {
    if (!selectedCourse) return
    try {
      const url = `/api/courses/${selectedCourse.id}/materials/${material.id}/download`
      const response = await instructorApi.get(url, { responseType: 'blob' })
      const blob = new Blob([response.data], { type: material.materialType || response.headers['content-type'] || 'application/octet-stream' })
      const blobUrl = window.URL.createObjectURL(blob)
      // Try to open in new tab for preview; fallback to download if blocked
      const newWindow = window.open(blobUrl, '_blank')
      if (!newWindow) {
        const link = document.createElement('a')
        link.href = blobUrl
        link.download = material.materialName || 'file'
        document.body.appendChild(link)
        link.click()
        link.remove()
      }
      // Revoke object URL later
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
    } catch (e) {
      setError('Unable to view material. Please try again.')
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 } }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 animate-gradient-x p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          className="flex justify-between items-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-white">Instructor Dashboard</h1>
          <Link to="/" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all duration-300">
            Back to Home
          </Link>
        </motion.div>

        {error && (
          <motion.div 
            className="bg-red-500/80 text-white p-4 rounded-lg mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div 
            className="lg:col-span-1 card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                {isEditing ? 'Edit Course' : 'Create New Course'}
              </h2>
            
            <motion.form 
              onSubmit={addCourse}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label className="text-white/90 font-medium ml-1">Course Title</label>
                <motion.input
                  className="input-field"
                  placeholder="Introduction to Programming"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-white/90 font-medium ml-1">Course Description</label>
                <motion.textarea
                  className="input-field min-h-[100px] resize-none"
                  placeholder="A comprehensive introduction to programming concepts..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  whileFocus={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              
              <div className="flex gap-2">
                {isEditing && (
                  <motion.button
                    type="button"
                    className="btn-secondary w-full mt-4"
                    onClick={cancelEditing}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    Cancel
                  </motion.button>
                )}
                <motion.button
                  type="submit"
                  className="btn-primary w-full mt-4"
                  disabled={isAdding}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isAdding ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {isEditing ? 'Updating...' : 'Creating...'}
                    </span>
                  ) : isEditing ? "Update Course" : "Create Course"}
                </motion.button>
              </div>
            </motion.form>
          </motion.div>

          <motion.div 
            className="lg:col-span-2 card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Your Courses
            </h2>
            
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
              </div>
            ) : (
              <motion.ul 
                className="space-y-4"
                variants={container}
                initial="hidden"
                animate="show"
              >
                {courses.length === 0 ? (
                  <motion.li variants={item} className="text-white/80 text-center py-8">
                    You haven't created any courses yet
                  </motion.li>
                ) : (
                  courses.map(c => (
                    <motion.li 
                      key={c.id} 
                      variants={item}
                      className="bg-white/20 backdrop-blur-md rounded-xl p-5 border border-white/30 hover:bg-white/30 transition-all duration-300"
                      whileHover={{ scale: 1.02, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-lg text-white">{c.title}</div>
                          <div className="text-sm text-white/80">{c.description || "No description provided"}</div>
                        </div>
                        <div className="flex space-x-2">
                          <motion.button
                            className="bg-green-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                            onClick={() => setSelectedCourse(c)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Materials
                          </motion.button>
                          <motion.button
                            className="bg-blue-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                            onClick={() => startEditing(c)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                            Edit
                          </motion.button>
                          <motion.button
                            className="bg-red-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                            onClick={() => deleteCourse(c.id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </motion.button>
                        </div>
                      </div>
                    </motion.li>
                  ))
                )}
              </motion.ul>
            )}
          </motion.div>
        </div>
      </div>

      {/* Course Materials Section */}
      {selectedCourse && (
        <motion.div 
          className="mt-8 card bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Course Materials: {selectedCourse.title}
            </h2>
            <motion.button
              className="bg-indigo-500/80 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center"
              onClick={() => setSelectedCourse(null)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Courses
            </motion.button>
          </div>

          {/* Upload Form */}
          <motion.div 
            className="bg-white/20 backdrop-blur-md rounded-xl p-5 border border-white/30 mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="text-lg font-semibold text-white mb-4">Upload New Material</h3>
            <form onSubmit={uploadMaterial} className="space-y-4">
              <div className="space-y-2">
                <label className="text-white/90 font-medium ml-1">Select File</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="block w-full text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/70 file:text-white hover:file:bg-indigo-500/90 cursor-pointer"
                />
              </div>
              
              {isUploading && (
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-2">
                  <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: `${uploadProgress}%` }}></div>
                  <p className="text-white/80 text-sm mt-1">Uploading: {uploadProgress}%</p>
                </div>
              )}
              
              <motion.button
                type="submit"
                className="btn-primary w-full mt-4"
                disabled={isUploading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {isUploading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading...
                  </span>
                ) : "Upload Material"}
              </motion.button>
            </form>
          </motion.div>

          {/* Materials List */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Existing Materials</h3>
            
            {materials.length === 0 ? (
              <motion.div variants={item} className="text-white/80 text-center py-8 bg-white/10 rounded-xl">
                No materials uploaded for this course yet
              </motion.div>
            ) : (
              materials.map(material => (
                <motion.div 
                  key={material.id} 
                  variants={item}
                  className="bg-white/20 backdrop-blur-md rounded-xl p-5 border border-white/30 hover:bg-white/30 transition-all duration-300 flex justify-between items-center"
                  whileHover={{ scale: 1.01, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                >
                  <div>
                    <div className="font-semibold text-white">{material.materialName}</div>
                    <div className="text-sm text-white/80">
                      {new Date(material.uploadDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <motion.button
                      className="bg-indigo-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                      onClick={() => handleViewMaterial(material)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 6h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
                      </svg>
                      View
                    </motion.button>
                    <motion.button
                      className="bg-red-500/80 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center"
                      onClick={() => deleteMaterial(material.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}


