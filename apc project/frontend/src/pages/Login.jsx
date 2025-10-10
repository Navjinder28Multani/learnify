import { useState, useEffect } from 'react'
import { instructorApi } from '../api/http.js'
import { studentApi } from '../api/http.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      const api = role === 'INSTRUCTOR' ? instructorApi : studentApi
      const res = await api.post('/api/auth/login', { email, password })
      const displayName = email.includes('@') ? email.split('@')[0] : email
      login(res.data.token, role, email, displayName)
      navigate(role === 'INSTRUCTOR' ? '/instructor' : '/student')
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 bg-animate-pulse">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute top-5 left-5"
      >
        <h1 className="text-4xl font-bold text-white">APC</h1>
      </motion.div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <motion.form
          onSubmit={onSubmit}
          className="backdrop-blur-lg bg-white/20 shadow-2xl rounded-3xl p-10 flex flex-col items-center space-y-6 w-full border border-white/30"
          whileHover={{ boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
          transition={{ duration: 0.3 }}
        >
          <motion.h3 
            className="text-4xl font-bold text-white drop-shadow-lg"
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            Welcome Back
          </motion.h3>
          
          {error && (
            <motion.div 
              className="w-full p-3 rounded-lg bg-red-500/80 text-white font-medium text-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
            >
              {error}
            </motion.div>
          )}
          
          <div className="w-full space-y-2">
            <label className="text-white/90 font-medium ml-1">I am a:</label>
            <motion.select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="input-field"
              whileFocus={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <option value="STUDENT">Student</option>
              <option value="INSTRUCTOR">Instructor</option>
            </motion.select>
          </div>
          
          <motion.div 
            className="w-full space-y-2"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <label className="text-white/90 font-medium ml-1">Email</label>
            <motion.input
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="input-field"
              whileFocus={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            />
          </motion.div>
          
          <motion.div 
            className="w-full space-y-2"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <label className="text-white/90 font-medium ml-1">Password</label>
            <motion.input
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input-field"
              whileFocus={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            />
          </motion.div>
          
          <motion.button
            type="submit"
            className="btn-primary w-full"
            disabled={isLoading}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Logging in...
              </span>
            ) : "Login"}
          </motion.button>
          
          <div className="w-full flex justify-center pt-2">
            <motion.p 
              className="text-white/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Don't have an account? <Link to="/signup" className="text-white font-medium hover:underline">Sign up</Link>
            </motion.p>
          </div>
        </motion.form>
      </motion.div>
    </div>
  )
}


