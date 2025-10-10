import { useState } from 'react'
import { instructorApi, studentApi } from '../api/http.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const api = role === 'INSTRUCTOR' ? instructorApi : studentApi
      const res = await api.post('/api/auth/signup', { name, email, password })
      login(res.data.token, role, email, name)
      navigate(role === 'INSTRUCTOR' ? '/instructor' : '/student')
    } catch (err) {
      setError(err?.response?.data?.error || 'Signup failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 via-blue-400 to-purple-400 animate-gradient-x">
      <form
        onSubmit={onSubmit}
        className="backdrop-blur-md bg-white/30 shadow-2xl rounded-2xl p-10 flex flex-col items-center space-y-6 w-full max-w-md animate-fade-in"
      >
        <h3 className="text-3xl font-bold text-gray-900 drop-shadow animate-slide-down">Signup</h3>
        {error && <div className="text-red-600 font-semibold animate-shake">{error}</div>}
        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 transition-all duration-200 bg-white/80"
        >
          <option value="STUDENT">Student</option>
          <option value="INSTRUCTOR">Instructor</option>
        </select>
        <input
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 transition-all duration-200 bg-white/80"
        />
        <input
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 transition-all duration-200 bg-white/80"
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 transition-all duration-200 bg-white/80"
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-green-500 text-white font-semibold shadow-lg hover:scale-105 hover:bg-green-600 transition-all duration-300 ease-in-out focus:ring-4 focus:ring-green-300 animate-pop"
        >
          Create account
        </button>
      </form>
    </div>
  )
}


