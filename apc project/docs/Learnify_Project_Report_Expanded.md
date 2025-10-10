# ADVANCED PROGRAMMING CONCEPTS PROJECT REPORT

## On

# Learnify - Online Learning Platform

Submitted in partial fulfilment of the requirement for the Course  
Advanced Programming Concepts (23CS007)

of  
COMPUTER SCIENCE AND ENGINEERING  
B.E. Batch-2023

in  
OCTOBER-2025

Under the Guidance of                           | Submitted By
----------------------------------------------- | -------------------------------------------
Dr. Diya Garg, Professor                         | Navjinder Singh, Roll No. 1996
                                                | Kavya Aggarawal, Roll No. 1952
                                                | Keshav Kinger, Roll No. 1953

DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING  
CHITKARA UNIVERSITY  
PUNJAB

\newpage

## Abstract

Learnify is a microservices-based online learning platform with separate Instructor and Student services backed by MySQL databases and a React frontend. The platform supports instructor authentication, course creation and materials management; and student authentication, course discovery, and enrollment. Services communicate over REST, secured with JWT. The architecture promotes scalability, separation of concerns, and independent deployability.

Keywords: Microservices, Spring Boot, React, JWT, MySQL, REST API.

### Detailed Explanation
This project targets a clean separation of responsibilities between roles and services. Instructors manage courses and materials; students discover courses and enroll. Security is enforced at the API layer using JWT, enabling stateless horizontal scaling without session affinity. Each service has its own database schema, avoiding shared databases and enabling safe, independent evolution.

\newpage

# CHAPTER 1: EXECUTIVE SUMMARY

Learnify applies a pragmatic microservices architecture:
- Independent Spring Boot services with dedicated databases.
- JWT-secured APIs.
- Student service fetches courses from Instructor service to avoid data duplication.
- Material upload/download managed by the Instructor service.
- Modern React frontend.

### Detailed Explanation
- Bounded Contexts: Instructor and Student services encapsulate their own models and logic. This reduces coupling, limits blast radius, and simplifies deployments.
- Stateless Security: JWT-based auth lets instances scale without sticky sessions. Tokens encode identity and roles, verified with a shared secret (dev) or asymmetric keys (prod).
- Data Ownership: Instructor service owns courses/materials. Student service owns enrollments. Cross-service data is referenced by ID and validated via REST calls to avoid distributed transactions.

\newpage

# CHAPTER 2: INTRODUCTION

## 2.1 Background
E-learning platforms need reliable authentication, content delivery, and enrollment workflows. Monoliths can slow teams due to tight coupling. Microservices enable independent scaling and faster feature delivery.

## 2.2 Problem Statement
Design a secure, scalable, maintainable LMS where instructors create/manage courses and materials, and students browse and enroll. Ensure proper authentication, authorization, and persistent storage with clear service boundaries.

### Detailed Explanation
The main challenges are security, scalability, and maintainability. We address these with Spring Security + JWT, JPA over MySQL, and service boundaries aligned with domain ownership. Clear API contracts (DTOs) stabilize integration and support team autonomy.

\newpage

# CHAPTER 3: SOFTWARE AND HARDWARE REQUIREMENT SPECIFICATION

## 3.1 Methods
- Domain-driven decomposition (Instructor/Student).
- RESTful APIs secured by JWT.
- JPA/Hibernate with MySQL.
- AOP logging (Student service), inter-service REST communication.

## 3.2 Programming/Working Environment
- Spring Boot 3.x, Java 17
- Spring Security, JWT
- Spring Data JPA, Hibernate, MySQL 8+
- React 18 + Vite, Tailwind CSS
- Maven, Postman

## 3.3 Requirements to run
- JDK 17, Node 18+
- MySQL 8+ with DBs: learnify_instructor, learnify_student
- Ports: 8081 (Instructor), 8083 (Student)

### Tables
Table 3.1 – Software Requirements

| Component | Technology | Version | Purpose |
|---|---|---|---|
| JDK | OpenJDK/Oracle | 17 | Runtime for services |
| Spring Boot | spring-boot-starter | 3.x | Web/Security/Data |
| MySQL | Community | 8+ | Database |
| React + Vite | Frontend | 18.x | UI |
| Tailwind CSS | Styling | Latest | Responsive UI |
| Postman | Tooling | Latest | API testing |

Table 3.2 – Hardware Requirements

| Environment | CPU | RAM | Disk |
|---|---|---|---|
| Dev machine | 2+ cores | 8 GB | 5 GB free |
| Test server | 4 cores | 8–16 GB | 20 GB free |

\newpage

# CHAPTER 4: DATABASE ANALYSIS, DESIGN, IMPLEMENTATION

Two schemas:
- learnify_instructor: Instructor, Course, Material
- learnify_student: Student, Enrollment

```mermaid
erDiagram
    INSTRUCTOR ||--o{ COURSE : creates
    COURSE ||--o{ MATERIAL : has
    STUDENT ||--o{ ENROLLMENT : has
    COURSE ||--o{ ENROLLMENT : contains
```

Implementation evidence:
- `MaterialRepository` confirms Material→Course link.
- `EnrollmentRepository` confirms Enrollment links Student and Course.

### Detailed Explanation
Each service enforces integrity within its own DB. Cross-service relationships are validated via inter-service calls, avoiding two-phase commit. Add indexes on `material.course_id` and a unique composite `(enrollment.student_id, enrollment.course_id)` for idempotent enrollments and fast lookups.

\newpage

# CHAPTER 5: PROGRAM STRUCTURE & GUI (Snapshots)

Backend structure:
- `instructor-service/` – Auth, Course, Material
- `student-service/` – Auth, Course listing, Enrollment

Frontend pages:
- `Home.jsx`, `Login.jsx`, `Signup.jsx`
- `InstructorDashboard.jsx`, `StudentDashboard.jsx`

### Detailed Explanation
- Home: Entry and routing.
- Login/Signup: Exchanges credentials via `/api/auth/*`, stores JWT.
- Instructor Dashboard: `GET /api/courses/mine`, manage courses/materials.
- Student Dashboard: `GET /api/courses/all`, enroll/unenroll.

\newpage

# CHAPTER 6: CODE-IMPLEMENTATION & DATABASE CONNECTIONS

## 6.1 Configuration
- Instructor: `server.port=8081`, MySQL `learnify_instructor`, JWT secret.
- Student: `server.port=8083`, MySQL `learnify_student`, `learnify.instructor.base-url=http://localhost:8081`.

## 6.2 API Endpoints
Instructor service (examples):
- POST `/api/auth/signup`, POST `/api/auth/login`
- GET `/api/courses/public/all`, GET `/api/courses/mine`
- POST `/api/courses`, PUT `/api/courses/{id}`, DELETE `/api/courses/{id}`
- Materials: GET/POST `/api/courses/{courseId}/materials`, GET `/download`, DELETE `{materialId}`

Student service (examples):
- POST `/api/auth/signup`, POST `/api/auth/login`
- GET `/api/courses/all`
- POST `/api/courses/enroll/{courseId}`
- GET `/api/courses/mine`, POST `/api/courses/unenroll/{courseId}`

## 6.3 Enrollment Sequence
```mermaid
sequenceDiagram
    actor S as Student
    participant ST as Student (8083)
    participant IN as Instructor (8081)
    S->>ST: POST /api/auth/login (get JWT)
    S->>ST: GET /api/courses/all
    ST->>IN: GET /api/courses/public/all
    IN-->>ST: 200 OK (courses)
    S->>ST: POST /api/courses/enroll/{id} (Bearer token)
    ST-->>S: 200 OK (enrollment id)
```

### Detailed Explanation
Endpoints are designed with clear resource paths and HTTP semantics. Auth routes are separate, and course/material management requires instructor identity. Enrollment routes require student identity and are idempotent per `(student, course)`.

\newpage

# CHAPTER 7: SYSTEM TESTING

- Unit: Services, repositories (happy paths + edge cases)
- Integration: Auth, course list, enrollment flows
- API validation with Postman collections and environment variables

Table 7.1 – Sample Test Cases

| Area | Test | Expected |
|---|---|---|
| Auth | Login valid | 200 + JWT |
| Auth | Login invalid | 401 |
| Courses | Create (auth) | 200 + course id |
| Courses | Create (no auth) | 401/403 |
| Enroll | Enroll once | 200 + id |
| Enroll | Enroll twice | Conflict or same id |

### Detailed Explanation
Security tests validate token issuance, expiry, signature. Authorization ensures protected routes require `Authorization: Bearer`. Integration tests verify the full student flow and negative scenarios (duplicate enroll, missing token, foreign resource edits).

\newpage

# CHAPTER 8: LIMITATIONS

- Shared JWT secret in dev (separate in prod or use JWKS/OAuth2 provider)
- No API gateway/rate limiting
- Local file storage for materials

### Detailed Explanation
- Security: Separate secrets/keys per service in prod; rotate and store in a secrets manager.
- Observability: Add centralized logging, metrics, and distributed tracing (OpenTelemetry).
- Reliability: Migrate materials to object storage with signed URLs and encryption at rest.

\newpage

# CHAPTER 9: CONCLUSION

The architecture separates concerns, supports secure auth, and provides core LMS features. With gateway, observability, and cloud storage, it can evolve to enterprise scale.

### Detailed Explanation
Stateless auth and clear boundaries reduce coupling and accelerate development. The data model supports extendibility (quizzes, assignments) without service entanglement.

\newpage

# CHAPTER 10: FUTURE SCOPE

- API Gateway & service discovery
- Centralized config & secrets management
- Cloud storage for materials (S3/GCS) with signed URLs
- CI/CD pipelines; containerization & Kubernetes
- Analytics dashboards

### Detailed Explanation
- Gateway (Spring Cloud Gateway) for routing, rate limiting, unified auth.
- Config (Spring Cloud Config) and Vault/Secrets Manager for secure parameters.
- Containerization enables rolling deploys and auto-scaling.
- Telemetry (traces, metrics, logs) informs both operations and product decisions.

\newpage

# REFERENCES

- Spring Boot Reference Documentation  
- Spring Security & JWT Guides  
- React and Vite Documentation  
- MySQL 8.0 Reference Manual  
