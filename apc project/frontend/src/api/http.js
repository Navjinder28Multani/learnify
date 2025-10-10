import axios from 'axios'

export const instructorApi = axios.create({ baseURL: 'http://localhost:8081' })
export const studentApi = axios.create({ baseURL: 'http://localhost:8083' })

function attachToken(config) {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
}

instructorApi.interceptors.request.use(attachToken)
studentApi.interceptors.request.use(attachToken)


