import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import Home from './pages/Home.jsx'
import InstructorDashboard from './pages/InstructorDashboard.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function Navigation() {
  const { token, role, email, name, logout } = useAuth()
  const location = useLocation()

  return (
    <nav className="glass sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
                <span className="text-white font-bold text-lg">L</span>
              </div>
              <span className="text-xl font-bold gradient-text">Learnify</span>
            </Link>
            
            <div className="hidden md:flex space-x-1">
              <Link 
                to="/" 
                className={`nav-link ${location.pathname === '/' ? 'text-blue-600 bg-blue-50' : ''}`}
              >
                Home
              </Link>
              {token && (
                <Link 
                  to={role === 'INSTRUCTOR' ? '/instructor' : '/student'} 
                  className={`nav-link ${location.pathname.includes(role === 'INSTRUCTOR' ? 'instructor' : 'student') ? 'text-blue-600 bg-blue-50' : ''}`}
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {token ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:block text-sm text-gray-600">
                  Welcome, <span className="font-semibold text-blue-600">{name || email}</span>
                </div>
                <button 
                  onClick={logout}
                  className="btn-danger text-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="nav-link">
                  Login
                </Link>
                <Link to="/signup" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

function AnimatedRoute({ children }) {
  return (
    <div className="fade-in-up">
      {children}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<AnimatedRoute><Home /></AnimatedRoute>} />
            <Route path="/instructor" element={<ProtectedRoute><AnimatedRoute><InstructorDashboard /></AnimatedRoute></ProtectedRoute>} />
            <Route path="/student" element={<ProtectedRoute><AnimatedRoute><StudentDashboard /></AnimatedRoute></ProtectedRoute>} />
            <Route path="/login" element={<AnimatedRoute><Login /></AnimatedRoute>} />
            <Route path="/signup" element={<AnimatedRoute><Signup /></AnimatedRoute>} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}


