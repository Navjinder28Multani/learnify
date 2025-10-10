package com.learnify.student.service;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Aspect
@Component
public class EnrollmentAspect {
    private static final Logger log = LoggerFactory.getLogger(EnrollmentAspect.class);

    @AfterReturning(
            pointcut = "execution(* com.learnify.student.service.EnrollmentService.enroll(..)) && args(studentEmail, courseId)",
            returning = "enrollmentId",
            argNames = "jp,studentEmail,courseId,enrollmentId"
    )
    public void logEnrollment(JoinPoint jp, String studentEmail, Long courseId, Long enrollmentId) {
        log.info("Enrollment: studentEmail={}, courseId={}, enrollmentId={}, timestamp={}", studentEmail, courseId, enrollmentId, Instant.now());
    }
}


