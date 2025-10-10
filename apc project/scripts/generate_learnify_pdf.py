from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import os
from glob import glob
from datetime import datetime

# Register fallback fonts (use built-ins if custom not present)
try:
    pdfmetrics.registerFont(TTFont('Poppins', 'Poppins-Regular.ttf'))
    pdfmetrics.registerFont(TTFont('Poppins-Bold', 'Poppins-Bold.ttf'))
    HEADING_FONT = 'Poppins-Bold'
    BODY_FONT = 'Poppins'
except Exception:
    HEADING_FONT = 'Helvetica-Bold'
    BODY_FONT = 'Helvetica'

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CoverTitle', fontName=HEADING_FONT, fontSize=28, leading=32, alignment=TA_CENTER, textColor=colors.HexColor('#4F46E5')))
styles.add(ParagraphStyle(name='CoverSub', fontName=BODY_FONT, fontSize=14, leading=18, alignment=TA_CENTER, textColor=colors.HexColor('#6B7280')))
styles.add(ParagraphStyle(name='H1', fontName=HEADING_FONT, fontSize=20, leading=24, spaceAfter=10, textColor=colors.HexColor('#4F46E5')))
styles.add(ParagraphStyle(name='H2', fontName=HEADING_FONT, fontSize=16, leading=20, spaceAfter=8, textColor=colors.HexColor('#3B82F6')))
styles.add(ParagraphStyle(name='Body', fontName=BODY_FONT, fontSize=11.5, leading=16))
styles.add(ParagraphStyle(name='Caption', fontName=BODY_FONT, fontSize=9.5, leading=12, alignment=TA_CENTER, textColor=colors.HexColor('#6B7280')))


def build_pdf(output_path):
    doc = SimpleDocTemplate(output_path, pagesize=A4, rightMargin=36, leftMargin=36, topMargin=42, bottomMargin=42)
    story = []

    # Cover
    story.append(Spacer(1, 80))
    story.append(Paragraph('Learnify – Online Learning Platform', styles['CoverTitle']))
    story.append(Spacer(1, 12))
    story.append(Paragraph('Advanced Programming Concepts (23CS007)', styles['CoverSub']))
    story.append(Paragraph('Chitkara University, October 2025', styles['CoverSub']))
    story.append(Spacer(1, 12))
    story.append(Paragraph('Team: Navjinder Singh (1996), Kavya Aggarawal (1952), Keshav Kinger (1953)', styles['CoverSub']))
    story.append(PageBreak())

    # Abstract
    story.append(Paragraph('Abstract', styles['H1']))
    story.append(Paragraph('Microservices-based LMS with separate Instructor and Student services backed by MySQL. JWT-secured REST APIs, React 18 + Vite frontend, Tailwind CSS. Architecture enables scalability, separation of concerns, and independent deployability.', styles['Body']))
    story.append(Spacer(1, 12))
    story.append(Paragraph('Keywords: Microservices, Spring Boot, React, JWT, MySQL, REST API.', styles['Body']))
    story.append(PageBreak())

    # Architecture
    story.append(Paragraph('Architecture Overview', styles['H1']))
    story.append(Paragraph('• Services: Instructor (8081) for courses/materials; Student (8083) for enrollment and course fetch.\n• Frontend: React 18 + Vite with Tailwind CSS.\n• Databases: learnify_instructor, learnify_student.\n• Security: JWT-based stateless authentication.', styles['Body']))
    story.append(Spacer(1, 8))

    # Tech Stack table
    story.append(Paragraph('Technology Stack', styles['H2']))
    data = [
        ['Layer', 'Technology'],
        ['Backend', 'Spring Boot 3.x, Java 17, Spring Security/JWT, JPA/Hibernate, MySQL 8+'],
        ['Frontend/Tooling', 'React 18 + Vite, Tailwind CSS, Maven, Postman']
    ]
    tbl = Table(data, colWidths=[120, 380])
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#4F46E5')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), HEADING_FONT),
        ('FONTSIZE', (0,0), (-1,0), 11),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('FONTNAME', (0,1), (-1,-1), BODY_FONT),
        ('FONTSIZE', (0,1), (-1,-1), 10.5),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.whitesmoke, colors.HexColor('#F9FAFB')]),
        ('GRID', (0,0), (-1,-1), 0.25, colors.HexColor('#E5E7EB')),
    ]))
    story.append(tbl)
    story.append(PageBreak())

    # Endpoints
    story.append(Paragraph('API Endpoints (Examples)', styles['H1']))
    story.append(Paragraph('Instructor: POST /api/auth/signup, POST /api/auth/login, GET /api/courses/public/all, GET /api/courses/mine, POST/PUT/DELETE /api/courses/{id}, materials CRUD.', styles['Body']))
    story.append(Spacer(1, 6))
    story.append(Paragraph('Student: POST /api/auth/signup, POST /api/auth/login, GET /api/courses/all, POST /api/courses/enroll/{id}, GET /api/courses/mine.', styles['Body']))
    story.append(PageBreak())

    # Testing table
    story.append(Paragraph('System Testing – Sample Cases', styles['H1']))
    tdata = [
        ['Area', 'Test', 'Expected'],
        ['Auth', 'Login valid', '200 + JWT'],
        ['Auth', 'Login invalid', '401'],
        ['Courses', 'Create (auth)', '200 + course id'],
        ['Courses', 'Create (no auth)', '401/403'],
        ['Enroll', 'Enroll once', '200 + id'],
        ['Enroll', 'Enroll twice', 'Conflict or same id'],
    ]
    t = Table(tdata, colWidths=[80, 220, 200])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#4F46E5')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), HEADING_FONT),
        ('GRID', (0,0), (-1,-1), 0.25, colors.HexColor('#E5E7EB')),
        ('FONTNAME', (0,1), (-1,-1), BODY_FONT),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.whitesmoke, colors.HexColor('#F9FAFB')]),
    ]))
    story.append(t)
    story.append(PageBreak())

    # Screenshots gallery (auto)
    images_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'docs', 'images'))
    imgs = []
    for ext in ('*.png', '*.jpg', '*.jpeg', '*.webp'):
        imgs.extend(glob(os.path.join(images_dir, ext)))
    if imgs:
        story.append(Paragraph('Screenshots', styles['H1']))
        for img in imgs:
            try:
                story.append(Image(img, width=500, height=280))
                cap = os.path.splitext(os.path.basename(img))[0].replace('_', ' ')
                story.append(Paragraph(cap, styles['Caption']))
                story.append(Spacer(1, 12))
            except Exception:
                continue
        story.append(PageBreak())

    # Limitations and Future
    story.append(Paragraph('Limitations', styles['H1']))
    story.append(Paragraph('Dev shares JWT secret (separate in prod). Missing API gateway/rate limiting. Local file storage; observability to improve.', styles['Body']))
    story.append(Spacer(1, 8))
    story.append(Paragraph('Future Scope', styles['H1']))
    story.append(Paragraph('API Gateway & service discovery; centralized config & secrets; cloud object storage; CI/CD with containerization & Kubernetes; analytics and telemetry.', styles['Body']))
    story.append(PageBreak())

    # Conclusion
    story.append(Paragraph('Conclusion', styles['H1']))
    story.append(Paragraph('Separation of concerns and stateless auth enable a scalable, maintainable LMS with clear domain boundaries and data ownership.', styles['Body']))

    doc.build(story)


if __name__ == '__main__':
    docs_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'docs'))
    os.makedirs(docs_dir, exist_ok=True)
    ts = datetime.now().strftime('%Y%m%d_%H%M%S')
    out = os.path.join(docs_dir, f'Learnify_Report_{ts}.pdf')
    build_pdf(out)
    print(f'Generated: {out}')
