# Learnify – Online Learning Platform (Microservices)

Two Spring Boot microservices (Instructor and Student) with JWT security, JPA, and a React frontend. Students can sign up, view courses from Instructor service, and enroll; Instructors can manage courses.

## Structure

- `instructor-service/` – Instructor auth and course management
- `student-service/` – Student auth, enrollment, AOP logging, fetch courses from Instructor service
- `frontend/` – React app (Vite) with basic flows

## Quick Start (Dev)

1. Java 17+, Node 18+, Maven, and a running database (or use H2 dev mode by default)
2. In separate terminals:
   - `cd instructor-service && mvn spring-boot:run`
   - `cd student-service && mvn spring-boot:run`
   - `cd frontend && npm install && npm run dev`

Default ports:
- Instructor: 8081
- Student: 8082
- Frontend: 5173

Set DB creds in each service `application.properties` to use MySQL/Postgres.

## API Summary

Instructor (8081):
- POST `/api/auth/signup` { name, email, password } → { token }
- POST `/api/auth/login` { email, password } → { token }
- GET `/api/courses/public/all` → list of courses
- GET `/api/courses/mine` (Bearer) → list of own courses
- POST `/api/courses` (Bearer) { title, description } → course
- PUT `/api/courses/{id}` (Bearer) { title, description } → course
- DELETE `/api/courses/{id}` (Bearer)

Student (8082):
- POST `/api/auth/signup` { name, email, password } → { token }
- POST `/api/auth/login` { email, password } → { token }
- GET `/api/courses/all` (Bearer) → list of courses (from Instructor)
- POST `/api/courses/enroll/{courseId}` (Bearer) → enrollmentId
- GET `/api/courses/mine` (Bearer) → list of enrollments

## Frontend

Vite + React (JSX). Start with `npm run dev` in `frontend/` and use the top nav:
- Signup/Login as Instructor to add/delete courses
- Signup/Login as Student to view courses and enroll



