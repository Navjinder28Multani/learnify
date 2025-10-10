from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_THEME_COLOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_AUTO_SIZE
import os
from glob import glob

# Theme settings
PRIMARY = RGBColor(79, 70, 229)   # Indigo 600
SECONDARY = RGBColor(59, 130, 246) # Blue 500
DARK = RGBColor(17, 24, 39)        # Gray-900
LIGHT = RGBColor(249, 250, 251)    # Gray-50
MUTED = RGBColor(107, 114, 128)    # Gray-500

TITLE_FONT = "Calibri"  # Fallback if custom fonts not available
BODY_FONT = "Calibri"

prs = Presentation()
prs.slide_width = Inches(13.33)  # 16:9
prs.slide_height = Inches(7.5)


# Try to detect a logo in docs/images
def find_logo():
    base = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs", "images"))
    for name in ("logo.png", "logo.jpg", "logo.jpeg", "logo.webp"):
        p = os.path.join(base, name)
        if os.path.exists(p):
            return p
    return None

LOGO_PATH = find_logo()

def set_title_style(shape):
    tf = shape.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    run = p.add_run()
    run.font.name = TITLE_FONT
    run.font.size = Pt(40)
    run.font.bold = True
    run.font.color.rgb = PRIMARY
    return run


def add_footer(slide, text):
    # footer bar
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), prs.slide_height - Inches(0.5), prs.slide_width, Inches(0.5))
    bar.fill.solid(); bar.fill.fore_color.rgb = RGBColor(243, 244, 246)
    bar.line.fill.background()
    # footer text
    tb = slide.shapes.add_textbox(Inches(0.4), prs.slide_height - Inches(0.45), prs.slide_width - Inches(0.8), Inches(0.4))
    tf = tb.text_frame; tf.clear()
    p = tf.paragraphs[0]
    p.text = text
    p.font.name = BODY_FONT
    p.font.size = Pt(12)
    p.font.color.rgb = MUTED
    p.alignment = PP_ALIGN.RIGHT


def add_title_slide(title, subtitle_lines):
    slide_layout = prs.slide_layouts[6]  # blank
    slide = prs.slides.add_slide(slide_layout)

    # Background panel
    bg = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.4), Inches(0.4), Inches(12.5), Inches(6.7))
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = LIGHT
    bg.line.color.rgb = RGBColor(229, 231, 235)

    # Accent bar
    accent = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.4), Inches(0.4), Inches(12.5), Inches(0.25))
    accent.fill.solid()
    accent.fill.fore_color.rgb = PRIMARY
    accent.line.fill.background()

    # Title
    title_box = slide.shapes.add_textbox(Inches(0.9), Inches(0.9), Inches(10.5), Inches(1.6))
    run = set_title_style(title_box)
    run.text = title

    # Subtitle
    sub_box = slide.shapes.add_textbox(Inches(0.9), Inches(2.1), Inches(10.8), Inches(2.5))
    tf = sub_box.text_frame
    tf.clear()
    for i, line in enumerate(subtitle_lines):
        p = tf.add_paragraph() if i > 0 else tf.paragraphs[0]
        p.text = line
        p.level = 0
        p.font.name = BODY_FONT
        p.font.size = Pt(18)
        p.font.color.rgb = MUTED
    # Logo (optional)
    if LOGO_PATH:
        slide.shapes.add_picture(LOGO_PATH, prs.slide_width - Inches(2.2), Inches(0.6), width=Inches(1.6))
    add_footer(slide, "Learnify · Advanced Programming Concepts (23CS007)")
    return slide


def add_section_header(title):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    # Background
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
    bg.fill.solid()
    bg.fill.fore_color.rgb = RGBColor(243, 244, 246)
    bg.line.fill.background()
    # Decorative overlay
    deco = slide.shapes.add_shape(MSO_SHAPE.OVAL, prs.slide_width - Inches(6.5), Inches(0.2), Inches(6.0), Inches(3.0))
    deco.fill.solid(); deco.fill.fore_color.rgb = RGBColor(237, 233, 254)  # violet-100
    deco.line.fill.background()

    # Title
    title_box = slide.shapes.add_textbox(Inches(0.9), Inches(2.6), Inches(11.5), Inches(1.8))
    tf = title_box.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    p.text = title
    p.font.name = TITLE_FONT
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.color.rgb = PRIMARY
    p.alignment = PP_ALIGN.LEFT

    # Underline bar
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.9), Inches(4.0), Inches(3.0), Inches(0.15))
    bar.fill.solid()
    bar.fill.fore_color.rgb = SECONDARY
    bar.line.fill.background()

    # Logo (optional)
    if LOGO_PATH:
        slide.shapes.add_picture(LOGO_PATH, prs.slide_width - Inches(2.2), Inches(0.6), width=Inches(1.6))

    add_footer(slide, "Learnify · Section")
    return slide


def add_bullets_slide(title, bullets):
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    # Title
    title_box = slide.shapes.add_textbox(Inches(0.9), Inches(0.7), Inches(11.5), Inches(1.2))
    run = set_title_style(title_box)
    run.text = title

    # Content panel
    panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(1.8), Inches(11.5), Inches(4.8))
    panel.fill.solid()
    panel.fill.fore_color.rgb = LIGHT
    panel.line.color.rgb = RGBColor(229, 231, 235)

    # Bullets
    tb = slide.shapes.add_textbox(Inches(1.2), Inches(2.1), Inches(10.8), Inches(4.2))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.clear()

    for i, item in enumerate(bullets):
        p = tf.add_paragraph() if i > 0 else tf.paragraphs[0]
        if isinstance(item, (list, tuple)):
            # nested bullets: first element is main, rest are sub
            main = item[0]
            subs = item[1:]
            p.text = str(main)
            p.level = 0
        else:
            p.text = str(item)
            p.level = 0
        p.font.name = BODY_FONT
        p.font.size = Pt(20)
        p.font.color.rgb = DARK

        if isinstance(item, (list, tuple)) and len(item) > 1:
            for sub in subs:
                sp = tf.add_paragraph()
                sp.text = str(sub)
                sp.level = 1
                sp.font.name = BODY_FONT
                sp.font.size = Pt(18)
                sp.font.color.rgb = MUTED

    add_footer(slide, "Learnify · Details")
    return slide


def add_two_column_slide(title, left_items, right_items):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    run = set_title_style(slide.shapes.add_textbox(Inches(0.9), Inches(0.7), Inches(11.5), Inches(1.2)))
    run.text = title

    # Left panel
    lp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(1.8), Inches(5.5), Inches(4.8))
    lp.fill.solid(); lp.fill.fore_color.rgb = LIGHT
    lp.line.color.rgb = RGBColor(229,231,235)

    # Right panel
    rp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.2), Inches(1.8), Inches(6.2), Inches(4.8))
    rp.fill.solid(); rp.fill.fore_color.rgb = LIGHT
    rp.line.color.rgb = RGBColor(229,231,235)

    # Left bullets
    ltb = slide.shapes.add_textbox(Inches(1.2), Inches(2.1), Inches(4.9), Inches(4.2))
    ltf = ltb.text_frame; ltf.clear()
    for i, item in enumerate(left_items):
        p = ltf.add_paragraph() if i > 0 else ltf.paragraphs[0]
        p.text = item
        p.font.name = BODY_FONT
        p.font.size = Pt(19)
        p.font.color.rgb = DARK

    # Right bullets
    rtb = slide.shapes.add_textbox(Inches(6.5), Inches(2.1), Inches(5.6), Inches(4.2))
    rtf = rtb.text_frame; rtf.clear()
    for i, item in enumerate(right_items):
        p = rtf.add_paragraph() if i > 0 else rtf.paragraphs[0]
        p.text = item
        p.font.name = BODY_FONT
        p.font.size = Pt(19)
        p.font.color.rgb = DARK

    add_footer(slide, "Learnify · Tech Stack")
    return slide


def add_table_slide(title, headers, rows):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    run = set_title_style(slide.shapes.add_textbox(Inches(0.9), Inches(0.7), Inches(11.5), Inches(1.2)))
    run.text = title

    rows_count = len(rows) + 1
    cols_count = len(headers)
    table = slide.shapes.add_table(rows_count, cols_count, Inches(0.9), Inches(1.8), Inches(11.5), Inches(4.8)).table

    # Header style
    for i, h in enumerate(headers):
        cell = table.cell(0, i)
        cell.text = h
        cell.fill.solid(); cell.fill.fore_color.rgb = PRIMARY
        for p in cell.text_frame.paragraphs:
            for r in p.runs:
                r.font.bold = True
        cell.text_frame.paragraphs[0].runs[0].font.bold = True if cell.text_frame.paragraphs[0].runs else None
        cell.text_frame.paragraphs[0].font.size = Pt(16)
        cell.text_frame.paragraphs[0].font.color.rgb = LIGHT

    # Rows
    for r_idx, row in enumerate(rows, start=1):
        for c_idx, val in enumerate(row):
            cell = table.cell(r_idx, c_idx)
            cell.text = str(val)
            cell.text_frame.paragraphs[0].font.name = BODY_FONT
            cell.text_frame.paragraphs[0].font.size = Pt(14)

    add_footer(slide, "Learnify · Testing")
    return slide


def add_image_slide(title, img_path, caption=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    run = set_title_style(slide.shapes.add_textbox(Inches(0.9), Inches(0.7), Inches(11.5), Inches(1.2)))
    run.text = title

    # Image panel
    panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(1.8), Inches(11.5), Inches(4.8))
    panel.fill.solid(); panel.fill.fore_color.rgb = LIGHT
    panel.line.color.rgb = RGBColor(229,231,235)

    # Add image centered within panel with some margins
    img_left = Inches(1.2)
    img_top = Inches(2.1)
    img_width = Inches(10.9)
    slide.shapes.add_picture(img_path, img_left, img_top, width=img_width)

    # Caption
    if caption:
        cap = slide.shapes.add_textbox(Inches(1.2), Inches(6.2), Inches(10.9), Inches(0.6))
        tf = cap.text_frame; tf.clear()
        p = tf.paragraphs[0]; p.text = caption
        p.font.name = BODY_FONT; p.font.size = Pt(14); p.font.color.rgb = MUTED
        p.alignment = PP_ALIGN.CENTER

    add_footer(slide, "Learnify · Screenshot")
    return slide


def chunk(seq, n):
    for i in range(0, len(seq), n):
        yield seq[i:i+n]


def add_gallery_slides(images):
    # 2x2 grid per slide
    for group in chunk(images, 4):
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        run = set_title_style(slide.shapes.add_textbox(Inches(0.9), Inches(0.7), Inches(11.5), Inches(1.2)))
        run.text = "Screenshots"

        # grid area
        panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(1.8), Inches(11.5), Inches(4.8))
        panel.fill.solid(); panel.fill.fore_color.rgb = LIGHT
        panel.line.color.rgb = RGBColor(229,231,235)

        positions = [
            (Inches(1.1), Inches(2.0), Inches(5.4)),
            (Inches(6.0), Inches(2.0), Inches(5.4)),
            (Inches(1.1), Inches(4.1), Inches(5.4)),
            (Inches(6.0), Inches(4.1), Inches(5.4)),
        ]
        for (img, pos) in zip(group, positions):
            left, top, width = pos
            try:
                slide.shapes.add_picture(img, left, top, width=width)
            except Exception:
                # fallback smaller width
                slide.shapes.add_picture(img, left, top, width=width - Inches(0.3))

        add_footer(slide, "Learnify · Gallery")

def add_thank_you_slide():
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    # Soft gradient look using two overlapped shapes
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
    bg.fill.solid(); bg.fill.fore_color.rgb = RGBColor(243,244,246)
    bg.line.fill.background()
    panel = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.0), Inches(11.3), Inches(5.5))
    panel.fill.solid(); panel.fill.fore_color.rgb = LIGHT
    panel.line.color.rgb = RGBColor(229,231,235)

    title_box = slide.shapes.add_textbox(Inches(1.5), Inches(2.1), Inches(10.3), Inches(1.6))
    tf = title_box.text_frame; tf.clear()
    p = tf.paragraphs[0]; p.text = "Thank You"
    p.font.name = TITLE_FONT; p.font.size = Pt(52); p.font.bold = True; p.font.color.rgb = PRIMARY
    p.alignment = PP_ALIGN.CENTER

    sub = slide.shapes.add_textbox(Inches(2.4), Inches(3.6), Inches(8.5), Inches(1.0))
    stf = sub.text_frame; stf.clear()
    sp = stf.paragraphs[0]; sp.text = "Questions? Happy to discuss design, code, and future scope."
    sp.font.name = BODY_FONT; sp.font.size = Pt(18); sp.font.color.rgb = DARK
    sp.alignment = PP_ALIGN.CENTER

    add_footer(slide, "Learnify · Thanks")
    return slide


def build_deck():
    # Cover
    add_title_slide(
        "Learnify – Online Learning Platform",
        [
            "Advanced Programming Concepts (23CS007)",
            "Chitkara University, October 2025",
            "Team: Navjinder Singh (1996), Kavya Aggarawal (1952), Keshav Kinger (1953)"
        ],
    )

    # Abstract
    add_bullets_slide("Abstract", [
        "Microservices-based LMS: Instructor and Student services with separate MySQL DBs.",
        "JWT-secured REST APIs; React 18 + Vite frontend; Tailwind for responsive UI.",
        "Focus on scalability, separation of concerns, independent deployability.",
        "Keywords: Microservices, Spring Boot, React, JWT, MySQL, REST API.",
    ])

    # Problem Statement
    add_bullets_slide("Problem Statement", [
        "Build a secure, scalable LMS for course creation, discovery, and enrollment.",
        "Ensure proper authentication/authorization and clear service boundaries.",
        "Avoid monolith coupling; enable independent scaling and faster delivery.",
    ])

    # Architecture Overview
    add_bullets_slide("Architecture Overview", [
        ["Services:", "Instructor (8081): courses/materials", "Student (8083): enrollment + course fetch"],
        ["Frontend:", "React 18 + Vite, Tailwind CSS"],
        ["Databases:", "learnify_instructor, learnify_student"],
        ["Security:", "JWT-based stateless auth"],
    ])

    # Instructor Service
    add_bullets_slide("Instructor Service (8081)", [
        "Owns courses and materials; manages creation, updates, deletion.",
        ["Key endpoints:", "/api/auth/*", "/api/courses/public/all", "/api/courses/mine", "/api/courses/{id}", "/api/courses/{courseId}/materials"],
        "MySQL schema: Instructor, Course, Material.",
    ])

    # Student Service
    add_bullets_slide("Student Service (8083)", [
        "Owns students and enrollments; fetches courses from Instructor service.",
        ["Key endpoints:", "/api/auth/*", "/api/courses/all", "/api/courses/enroll/{id}", "/api/courses/mine"],
        "Features AOP logging; idempotent enrollments.",
    ])

    # Security
    add_bullets_slide("Security (JWT)", [
        "Stateless tokens for horizontal scaling; roles encoded in JWT.",
        "Dev: shared secret; Prod: separate secrets or asymmetric keys (JWKS).",
        "Authorization enforced on protected routes.",
    ])

    # Tech Stack
    add_two_column_slide(
        "Technology Stack",
        ["Backend:", "• Spring Boot 3.x, Java 17", "• Spring Security, JWT", "• Spring Data JPA, Hibernate", "• MySQL 8+"],
        ["Frontend & Tooling:", "• React 18 + Vite", "• Tailwind CSS", "• Maven, Postman"],
    )

    # Database ERD (placeholder with key relationships)
    add_bullets_slide("Database ERD (Overview)", [
        "Two schemas: learnify_instructor and learnify_student.",
        "Relations: Instructor → Course → Material; Student ↔ Enrollment ↔ Course.",
        "Indexes: material.course_id; unique (student_id, course_id).",
        "[Diagram rendered conceptually in slide]",
    ])

    # API Endpoints
    add_bullets_slide("API Endpoints (Examples)", [
        ["Instructor:", "POST /api/auth/signup", "POST /api/auth/login", "GET /api/courses/public/all", "GET /api/courses/mine", "POST/PUT/DELETE /api/courses/{id}", "Materials CRUD"],
        ["Student:", "POST /api/auth/signup", "POST /api/auth/login", "GET /api/courses/all", "POST /api/courses/enroll/{id}", "GET /api/courses/mine"],
    ])

    # Enrollment Flow
    add_bullets_slide("Enrollment Flow (Sequence)", [
        "Student logs in (JWT) → fetch courses → enroll via Student service.",
        "Student service queries Instructor service for course list.",
        "Idempotent enrollment per (student, course).",
        "[Sequence diagram summarized on slide]",
    ])

    # Frontend UI
    add_bullets_slide("Frontend UI", [
        "Pages: Home, Login, Signup, Instructor Dashboard, Student Dashboard.",
        "Stores JWT in client; calls respective service APIs.",
        "Modern, responsive UI with Tailwind.",
    ])

    # Testing
    add_table_slide(
        "System Testing – Sample Cases",
        ["Area", "Test", "Expected"],
        [
            ["Auth", "Login valid", "200 + JWT"],
            ["Auth", "Login invalid", "401"],
            ["Courses", "Create (auth)", "200 + course id"],
            ["Courses", "Create (no auth)", "401/403"],
            ["Enroll", "Enroll once", "200 + id"],
            ["Enroll", "Enroll twice", "Conflict or same id"],
        ],
    )

    # Limitations
    add_bullets_slide("Limitations", [
        "Dev shares JWT secret (separate in prod/rotate via secrets manager).",
        "No API gateway/rate limiting; local file storage for materials.",
        "Observability improvements needed (centralized logging, tracing).",
    ])

    # Future Scope
    add_bullets_slide("Future Scope", [
        "API Gateway & service discovery.",
        "Centralized config & secrets management.",
        "Cloud object storage with signed URLs.",
        "CI/CD pipelines; containerization & Kubernetes.",
        "Analytics dashboards; full telemetry.",
    ])

    # Conclusion + Team
    add_bullets_slide("Conclusion & Team", [
        "Separation of concerns + stateless auth → scalable, maintainable LMS.",
        "Clear domain boundaries and data ownership.",
        "Team: Navjinder Singh (1996), Kavya Aggarawal (1952), Keshav Kinger (1953).",
    ])

    # Screenshots Section (auto-discover images)
    images_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs", "images"))
    imgs = []
    for ext in ("*.png", "*.jpg", "*.jpeg", "*.webp"):
        imgs.extend(glob(os.path.join(images_dir, ext)))
    if imgs:
        add_section_header("Screenshots")
        # Gallery grids
        add_gallery_slides(imgs)

    # Back Page
    add_thank_you_slide()


def main():
    build_deck()
    docs_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs"))
    os.makedirs(docs_dir, exist_ok=True)
    # ensure images dir exists (user can drop later)
    imgs_dir = os.path.join(docs_dir, "images")
    os.makedirs(imgs_dir, exist_ok=True)

    base = os.path.join(docs_dir, "Learnify")
    # versioned filename with timestamp to avoid lock issues
    from datetime import datetime
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    out_path = f"{base}_{ts}.pptx"
    prs.save(out_path)
    print(f"Generated: {out_path}")


if __name__ == "__main__":
    main()
