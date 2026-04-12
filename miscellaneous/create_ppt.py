from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
from pptx.chart.data import ChartData
from pptx.enum.chart import XL_CHART_TYPE
import copy

# ── Palette ──────────────────────────────────────────────────────────────────
VIOLET      = RGBColor(0x6D, 0x28, 0xD9)   # violet-700
VIOLET_DARK = RGBColor(0x4C, 0x1D, 0x95)   # violet-900
VIOLET_SOFT = RGBColor(0xED, 0xE9, 0xFE)   # violet-100
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
BLACK       = RGBColor(0x0F, 0x0A, 0x1A)
GRAY        = RGBColor(0x6B, 0x72, 0x80)
LIGHT_GRAY  = RGBColor(0xF3, 0xF4, 0xF6)
EMERALD     = RGBColor(0x05, 0x96, 0x69)
ROSE        = RGBColor(0xE1, 0x1D, 0x48)
AMBER       = RGBColor(0xD9, 0x77, 0x06)
SKY         = RGBColor(0x02, 0x84, 0xC7)

prs = Presentation()
prs.slide_width  = Inches(13.33)
prs.slide_height = Inches(7.5)

BLANK = prs.slide_layouts[6]  # completely blank

# ── Helpers ───────────────────────────────────────────────────────────────────
def add_rect(slide, l, t, w, h, fill=None, line=None, line_color=None, radius=False):
    shape = slide.shapes.add_shape(1, Inches(l), Inches(t), Inches(w), Inches(h))
    shape.line.fill.background()
    if fill:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    else:
        shape.fill.background()
    if line and line_color:
        shape.line.color.rgb = line_color
        shape.line.width = Pt(line)
    else:
        shape.line.fill.background()
    return shape

def add_text(slide, text, l, t, w, h, size=18, bold=False, color=BLACK,
             align=PP_ALIGN.LEFT, italic=False, wrap=True):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    txBox.word_wrap = wrap
    tf = txBox.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return txBox

def add_multiline(slide, lines, l, t, w, h, size=13, bold_first=False, color=BLACK,
                  line_spacing=None, align=PP_ALIGN.LEFT):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    txBox.word_wrap = True
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if line_spacing:
            p.line_spacing = Pt(line_spacing)
        run = p.add_run()
        run.text = line
        run.font.size = Pt(size)
        run.font.bold = bold_first and i == 0
        run.font.color.rgb = color
        run.font.name = "Calibri"
    return txBox

def slide_header(slide, title, subtitle=None, dark=True):
    """Adds a full-width violet header bar."""
    bg_color = VIOLET_DARK if dark else VIOLET
    add_rect(slide, 0, 0, 13.33, 1.5, fill=bg_color)
    # accent line
    add_rect(slide, 0, 1.45, 13.33, 0.08, fill=VIOLET_SOFT)
    add_text(slide, title, 0.5, 0.2, 11, 0.7, size=28, bold=True, color=WHITE)
    if subtitle:
        add_text(slide, subtitle, 0.5, 0.9, 11, 0.5, size=13, color=VIOLET_SOFT)

def dot_bullet(slide, items, l, t, w, size=13, color=BLACK, dot_color=VIOLET, gap=0.38):
    for i, item in enumerate(items):
        # dot
        dot = slide.shapes.add_shape(9, Inches(l), Inches(t + i*gap + 0.07), Inches(0.1), Inches(0.1))
        dot.fill.solid(); dot.fill.fore_color.rgb = dot_color
        dot.line.fill.background()
        add_text(slide, item, l + 0.18, t + i*gap, w - 0.18, gap, size=size, color=color)

def card(slide, l, t, w, h, fill=LIGHT_GRAY, accent=None):
    add_rect(slide, l, t, w, h, fill=fill)
    if accent:
        add_rect(slide, l, t, 0.06, h, fill=accent)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 1 — Cover
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
# Full violet background
add_rect(sl, 0, 0, 13.33, 7.5, fill=VIOLET_DARK)
# Decorative circles
c1 = sl.shapes.add_shape(9, Inches(9.5), Inches(-1), Inches(5), Inches(5))
c1.fill.solid(); c1.fill.fore_color.rgb = VIOLET; c1.line.fill.background()
c2 = sl.shapes.add_shape(9, Inches(-1.5), Inches(4.5), Inches(4), Inches(4))
c2.fill.solid(); c2.fill.fore_color.rgb = VIOLET; c2.line.fill.background()
# Accent bar
add_rect(sl, 0.5, 2.8, 0.08, 2.2, fill=VIOLET_SOFT)
# Text
add_text(sl, "WashIT", 0.8, 1.6, 10, 1.1, size=60, bold=True, color=WHITE)
add_text(sl, "Digitalizing Campus Laundry Management", 0.8, 2.8, 10, 0.7, size=22, color=VIOLET_SOFT)
add_text(sl, "EPD Assignment 4 — Design for Sustainability", 0.8, 3.55, 10, 0.5, size=14, color=VIOLET_SOFT, italic=True)
add_rect(sl, 0.8, 4.3, 3.5, 0.05, fill=VIOLET_SOFT)
add_text(sl, "AIT Campus  ·  Engineering Product Design", 0.8, 4.5, 10, 0.5, size=12, color=VIOLET_SOFT)
add_text(sl, "2026", 0.8, 5.0, 10, 0.5, size=12, color=VIOLET_SOFT)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 2 — Problem Statement
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Problem Statement", "The current laundry system is broken")

problems = [
    ("No Tracking",       "Students have zero visibility into where their clothes are or when they return.", ROSE),
    ("Lost Clothes",       "Items go missing with no record, dispute resolution, or accountability.",          AMBER),
    ("Paper-Based",        "Registers are error-prone, illegible, and lost easily — no backup exists.",       VIOLET),
    ("No Complaint Path",  "When clothes go missing, students have no formal way to report the issue.",       SKY),
]
for i, (title, desc, color) in enumerate(problems):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.5
    ty = 1.7 + row * 2.6
    card(sl, lx, ty, 6.1, 2.3, fill=LIGHT_GRAY, accent=color)
    add_text(sl, title, lx+0.3, ty+0.15, 5.5, 0.5, size=15, bold=True, color=BLACK)
    add_text(sl, desc,  lx+0.3, ty+0.65, 5.5, 1.4, size=12, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 3 — Proposed Solution
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Proposed Solution — WashIT", "A digital-first laundry management platform")

features = [
    ("QR Code Identity",      "Every student gets a unique QR code linked to their profile. Admin scans it to load records instantly.",                       VIOLET),
    ("Real-Time Tracking",    "Four-stage lifecycle: Pending → Washing → Ready → Collected. Students can check status anytime from the app.",                  SKY),
    ("Missing Clothes Query", "Students raise a formal query with description and linked laundry entry. Admin manages and resolves it digitally.",             ROSE),
    ("Admin Dashboard",       "Full control panel for admin: add entries, update status, view query desk — all in one place.",                                EMERALD),
    ("Secure Auth",           "JWT-based login with separate roles for student and admin. Each student sees only their own data.",                            AMBER),
    ("Zero Paper",            "All records stored in MongoDB. No registers, no handwritten tags, no data loss.",                                              GRAY),
]
for i, (title, desc, color) in enumerate(features):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.5
    ty = 1.65 + row * 1.85
    card(sl, lx, ty, 6.1, 1.7, fill=LIGHT_GRAY, accent=color)
    add_text(sl, title, lx+0.3, ty+0.1,  5.5, 0.45, size=13, bold=True, color=BLACK)
    add_text(sl, desc,  lx+0.3, ty+0.55, 5.5, 1.0,  size=11, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 4 — System Architecture
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "System Architecture", "Full-stack web application")

layers = [
    ("Frontend",  "React 19 + Vite 6 + Tailwind CSS v4",  "Student & Admin UI, QR scanner (html5-qrcode), real-time status views",  VIOLET),
    ("Backend",   "Node.js + Express 4",                   "REST API — /auth, /laundry, /queries endpoints with JWT middleware",      SKY),
    ("Database",  "MongoDB + Mongoose",                    "Collections: users, laundry, queries. Relationships via studentId refs",   EMERALD),
    ("Auth",      "JWT (jsonwebtoken)",                    "Role-based tokens (student / admin). Secure cookie-less authentication",   AMBER),
]
for i, (layer, stack, detail, color) in enumerate(layers):
    ty = 1.7 + i * 1.38
    add_rect(sl, 0.4, ty, 0.5, 1.1, fill=color)
    add_text(sl, layer, 1.1, ty+0.25, 2.2, 0.6, size=14, bold=True, color=BLACK)
    add_text(sl, stack, 3.5, ty+0.05, 4.0, 0.55, size=12, bold=True, color=color)
    add_text(sl, detail, 3.5, ty+0.55, 9.0, 0.55, size=11, color=GRAY)
    if i < 3:
        add_rect(sl, 0.6, ty+1.1, 0.1, 0.28, fill=LIGHT_GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 5 — Survey Methodology
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Survey Methodology", "Gathering real user feedback from hostel students")

add_text(sl, "Survey Design", 0.5, 1.65, 6, 0.45, size=15, bold=True, color=BLACK)
dot_bullet(sl, [
    "Platform: Google Forms",
    "10 questions across 3 categories",
    "Multiple choice, linear scale (1–5), open text",
    "Distributed to AIT hostel students",
    "Conducted: April 2026",
], 0.5, 2.15, 5.8, size=12, color=GRAY)

add_text(sl, "Respondents (n = 11)", 7.0, 1.65, 5.8, 0.45, size=15, bold=True, color=BLACK)
names = ["Atul Prathap", "Atul Krishania", "Anuj Yadav", "Ashutosh Singh",
         "Bhawesh Joshi", "Ayush Pratap", "Mohit Kumar", "Piyush Jaiswal",
         "Raj Srivastava", "Satyam", "Abin Das"]
dot_bullet(sl, names, 7.0, 2.15, 5.8, size=11, color=GRAY, gap=0.35)

add_rect(sl, 0.4, 6.1, 12.5, 0.05, fill=VIOLET_SOFT)
add_text(sl, "Categories: Laundry habits  ·  Pain points  ·  WashIT feature demand", 0.4, 6.2, 12.5, 0.5, size=11, color=GRAY, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 6 — Survey Results: Laundry Method
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Survey Results — Laundry Habits", "How do students currently manage laundry?")

chart_data = ChartData()
chart_data.categories = ["Dhobi Service", "Mixed", "Self Wash", "Family (Home)"]
chart_data.add_series("Students", (6, 3, 1, 1))
chart = sl.shapes.add_chart(
    XL_CHART_TYPE.BAR_CLUSTERED,
    Inches(0.5), Inches(1.7), Inches(7), Inches(5.2),
    chart_data
).chart
chart.has_legend = False
chart.has_title = False
chart.plots[0].series[0].format.fill.solid()
chart.plots[0].series[0].format.fill.fore_color.rgb = VIOLET
va = chart.value_axis
va.maximum_scale = 8
va.has_title = False
ca = chart.category_axis
ca.has_title = False

add_text(sl, "Key Insight", 8.0, 1.7, 4.8, 0.45, size=15, bold=True, color=BLACK)
insights = [
    "6 out of 11 students (55%) rely on a dhobi/laundry service",
    "3 students (27%) use a mix of methods",
    "Only 1 student washes their own clothes",
    "This confirms a strong dependence on external laundry services — making digital tracking highly relevant",
]
dot_bullet(sl, insights, 8.0, 2.2, 4.8, size=12, color=GRAY, gap=0.55)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 7 — Survey Results: Lost Items & Satisfaction
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Survey Results — Pain Points", "Lost items and satisfaction with current process")

# Chart 1: Lost clothes
chart_data1 = ChartData()
chart_data1.categories = ["Yes, multiple\ntimes", "Yes, once or\ntwice", "Not sure", "No, never"]
chart_data1.add_series("Students", (5, 3, 1, 2))
chart1 = sl.shapes.add_chart(
    XL_CHART_TYPE.PIE,
    Inches(0.4), Inches(1.7), Inches(5.5), Inches(5.0),
    chart_data1
).chart
chart1.has_legend = True
chart1.has_title = True
chart1.chart_title.text_frame.text = "Have you lost clothing?"
chart1.chart_title.text_frame.paragraphs[0].runs[0].font.size = Pt(13)
chart1.chart_title.text_frame.paragraphs[0].runs[0].font.bold = True

# Chart 2: Satisfaction linear scale
chart_data2 = ChartData()
chart_data2.categories = ["1 (Very Bad)", "2", "3", "4", "5 (Very Good)"]
chart_data2.add_series("Students", (2, 3, 3, 2, 1))
chart2 = sl.shapes.add_chart(
    XL_CHART_TYPE.COLUMN_CLUSTERED,
    Inches(6.8), Inches(1.7), Inches(6.1), Inches(5.0),
    chart_data2
).chart
chart2.has_legend = False
chart2.has_title = True
chart2.chart_title.text_frame.text = "Satisfaction with current process (1–5)"
chart2.chart_title.text_frame.paragraphs[0].runs[0].font.size = Pt(13)
chart2.chart_title.text_frame.paragraphs[0].runs[0].font.bold = True
chart2.plots[0].series[0].format.fill.solid()
chart2.plots[0].series[0].format.fill.fore_color.rgb = ROSE


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 8 — Survey Results: Tracking & WashIT Adoption
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Survey Results — Tracking & Adoption", "How often do students lose track? Would they use WashIT?")

chart_data3 = ChartData()
chart_data3.categories = ["Very often", "Sometimes", "Rarely", "Never"]
chart_data3.add_series("Tracking Loss", (4, 4, 2, 1))
chart3 = sl.shapes.add_chart(
    XL_CHART_TYPE.COLUMN_CLUSTERED,
    Inches(0.4), Inches(1.7), Inches(6.0), Inches(5.0),
    chart_data3
).chart
chart3.has_legend = False
chart3.has_title = True
chart3.chart_title.text_frame.text = "Frequency of losing track of laundry"
chart3.chart_title.text_frame.paragraphs[0].runs[0].font.size = Pt(13)
chart3.chart_title.text_frame.paragraphs[0].runs[0].font.bold = True
chart3.plots[0].series[0].format.fill.solid()
chart3.plots[0].series[0].format.fill.fore_color.rgb = AMBER

chart_data4 = ChartData()
chart_data4.categories = ["Definitely yes", "Probably yes", "Not sure", "Probably not"]
chart_data4.add_series("Would use WashIT", (7, 3, 1, 0))
chart4 = sl.shapes.add_chart(
    XL_CHART_TYPE.PIE,
    Inches(7.0), Inches(1.7), Inches(5.9), Inches(5.0),
    chart_data4
).chart
chart4.has_legend = True
chart4.has_title = True
chart4.chart_title.text_frame.text = "Would you use WashIT?"
chart4.chart_title.text_frame.paragraphs[0].runs[0].font.size = Pt(13)
chart4.chart_title.text_frame.paragraphs[0].runs[0].font.bold = True


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 9 — Most Wanted Features
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Survey Results — Feature Demand", "Which features do students want most?")

chart_data5 = ChartData()
chart_data5.categories = [
    "Real-time Status\nTracking",
    "QR Code\nIdentification",
    "Missing Clothes\nQuery System",
    "Delivery Date\nNotifications",
]
chart_data5.add_series("Votes", (9, 7, 7, 5))
chart5 = sl.shapes.add_chart(
    XL_CHART_TYPE.BAR_CLUSTERED,
    Inches(0.4), Inches(1.65), Inches(8.0), Inches(5.3),
    chart_data5
).chart
chart5.has_legend = False
chart5.has_title = False
chart5.plots[0].series[0].format.fill.solid()
chart5.plots[0].series[0].format.fill.fore_color.rgb = VIOLET
chart5.value_axis.maximum_scale = 11

add_text(sl, "Findings", 8.8, 1.65, 4.1, 0.45, size=15, bold=True, color=BLACK)
dot_bullet(sl, [
    "Real-time tracking is the #1 requested feature (9/11 votes)",
    "QR & query system tied at 7 votes each",
    "All four features already built in WashIT",
    "Demand validates the product roadmap",
], 8.8, 2.15, 4.1, size=12, color=GRAY, gap=0.6)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 10 — Key Findings Summary
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Key Findings", "What the data tells us")

findings = [
    (ROSE,    "73%", "of students have lost clothing at least once"),
    (AMBER,   "73%", "lose track of their laundry status frequently"),
    (VIOLET,  "91%", "would use WashIT (Definitely + Probably)"),
    (EMERALD, "82%", "say a digital system would reduce stress"),
    (SKY,     "Avg 2.3/5", "satisfaction with current manual system"),
    (BLACK,   "100%", "of surveyed students use an external laundry service"),
]
for i, (color, number, label) in enumerate(findings):
    row = i // 3
    col = i % 3
    lx = 0.4 + col * 4.3
    ty = 1.7 + row * 2.55
    add_rect(sl, lx, ty, 3.9, 2.3, fill=LIGHT_GRAY)
    add_rect(sl, lx, ty, 3.9, 0.08, fill=color)
    add_text(sl, number, lx+0.2, ty+0.2,  3.5, 0.9, size=34, bold=True, color=color)
    add_text(sl, label,  lx+0.2, ty+1.05, 3.5, 1.1, size=12, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 11 — Sustainability Impact
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Design for Sustainability", "Environmental & social impact of digitalisation")

pillars = [
    ("Environmental", EMERALD, [
        "Eliminates paper registers and handwritten tracking sheets",
        "Reduces unnecessary re-washing of items due to miscommunication",
        "Cuts down student travel trips to check laundry status",
        "Digital receipts replace printed slips",
    ]),
    ("Social", VIOLET, [
        "Reduces student anxiety and mental load around laundry",
        "Fair, transparent system — no favoritism or disputes",
        "Accessible to all students regardless of tech literacy",
        "Formal complaint path empowers students",
    ]),
    ("Economic", AMBER, [
        "Saves admin time — less manual record-keeping",
        "Fewer lost items = fewer compensation disputes",
        "Scalable to entire institution at near-zero marginal cost",
        "Open source stack — no licensing fees",
    ]),
]
for i, (title, color, points) in enumerate(pillars):
    lx = 0.4 + i * 4.3
    card(sl, lx, 1.65, 3.9, 5.55, fill=LIGHT_GRAY, accent=color)
    add_text(sl, title, lx+0.3, 1.75, 3.3, 0.5, size=14, bold=True, color=color)
    dot_bullet(sl, points, lx+0.25, 2.35, 3.5, size=11, color=GRAY, gap=0.62)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 12 — Before vs After
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Before vs After WashIT", "Comparing the old and new process")

# Before column
add_rect(sl, 0.4, 1.65, 5.8, 0.55, fill=ROSE)
add_text(sl, "BEFORE — Manual System", 0.7, 1.72, 5.2, 0.42, size=13, bold=True, color=WHITE)
before = [
    "Clothes tagged with handwritten numbers on collar",
    "Status checked by physically visiting laundry room",
    "No formal record of who submitted what or when",
    "Missing items reported verbally — no tracking",
    "Paper registers easily lost or damaged",
    "No accountability when items go missing",
]
dot_bullet(sl, before, 0.5, 2.3, 5.6, size=12, color=GRAY, dot_color=ROSE, gap=0.58)

# After column
add_rect(sl, 6.9, 1.65, 5.9, 0.55, fill=EMERALD)
add_text(sl, "AFTER — WashIT Digital System", 7.15, 1.72, 5.5, 0.42, size=13, bold=True, color=WHITE)
after = [
    "QR code identifies student — no manual tagging",
    "Real-time status on phone: Pending → Ready",
    "All entries stored in MongoDB — instant retrieval",
    "Formal query raised and tracked digitally",
    "Zero paper — data never lost",
    "Full admin audit trail and student transparency",
]
dot_bullet(sl, after, 7.1, 2.3, 5.5, size=12, color=GRAY, dot_color=EMERALD, gap=0.58)

# VS divider
add_rect(sl, 6.6, 1.65, 0.1, 5.6, fill=VIOLET_SOFT)
add_text(sl, "VS", 6.45, 4.15, 0.4, 0.5, size=14, bold=True, color=VIOLET, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 13 — App Walkthrough
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "App Walkthrough", "Student and admin user journeys")

steps_student = [
    ("1", "Sign Up / Login", "Student creates account with name, ID, email, password"),
    ("2", "View Overview",   "Dashboard shows QR code, status summary, recent activity"),
    ("3", "Check History",   "Full laundry history with Pending/Washing/Ready/Collected counts"),
    ("4", "Raise a Query",   "Report missing item with description and linked laundry entry"),
]
steps_admin = [
    ("1", "Scan QR Code",    "Admin scans student QR to instantly load their profile"),
    ("2", "Add Entry",       "Log new laundry batch with count, description, delivery date"),
    ("3", "Update Status",   "Advance status from Pending → Washing → Ready → Collected"),
    ("4", "Manage Queries",  "View all open queries, update status to Reviewing / Resolved"),
]

add_text(sl, "Student Journey", 0.4, 1.65, 6, 0.45, size=14, bold=True, color=VIOLET)
for i, (num, title, desc) in enumerate(steps_student):
    ty = 2.18 + i * 1.22
    add_rect(sl, 0.4, ty, 0.5, 0.9, fill=VIOLET)
    add_text(sl, num, 0.4, ty+0.15, 0.5, 0.5, size=16, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_text(sl, title, 1.1, ty+0.05, 5.5, 0.4, size=13, bold=True, color=BLACK)
    add_text(sl, desc,  1.1, ty+0.45, 5.5, 0.45, size=11, color=GRAY)

add_text(sl, "Admin Journey", 7.0, 1.65, 6, 0.45, size=14, bold=True, color=EMERALD)
for i, (num, title, desc) in enumerate(steps_admin):
    ty = 2.18 + i * 1.22
    add_rect(sl, 7.0, ty, 0.5, 0.9, fill=EMERALD)
    add_text(sl, num, 7.0, ty+0.15, 0.5, 0.5, size=16, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_text(sl, title, 7.7, ty+0.05, 5.3, 0.4, size=13, bold=True, color=BLACK)
    add_text(sl, desc,  7.7, ty+0.45, 5.3, 0.45, size=11, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 14 — Improvements & Future Scope
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Improvements & Future Scope", "What's next for WashIT?")

improvements = [
    (VIOLET, "Push Notifications",     "SMS / WhatsApp / email alerts when laundry status changes to Ready"),
    (SKY,    "Mobile App",             "Native Android/iOS app for smoother QR scanning and notifications"),
    (EMERALD,"Analytics Dashboard",    "Admin analytics: avg turnaround time, lost item rate, peak batches"),
    (AMBER,  "Laundry Photo Upload",   "Admin photos batch on intake; reduces disputes over item condition"),
    (ROSE,   "Payment Integration",    "Track laundry fees per student; UPI payment for hostels that charge"),
    (GRAY,   "Multi-Hostel Support",   "Scale to multiple hostels/buildings under one admin panel"),
]
for i, (color, title, desc) in enumerate(improvements):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.5
    ty = 1.65 + row * 1.85
    card(sl, lx, ty, 6.1, 1.72, fill=LIGHT_GRAY, accent=color)
    add_text(sl, title, lx+0.3, ty+0.1,  5.5, 0.45, size=13, bold=True, color=BLACK)
    add_text(sl, desc,  lx+0.3, ty+0.6, 5.5, 1.0,  size=11, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 15 — Tech Stack Summary
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=WHITE)
slide_header(sl, "Technology Stack", "Built entirely with open-source tools")

stack = [
    ("React 19",        "Frontend UI framework — component-based, fast rendering",   VIOLET),
    ("Vite 6",          "Build tool — instant HMR, lightning fast builds",            SKY),
    ("Tailwind CSS v4", "Utility-first styling — dark mode, responsive, zero CSS",   VIOLET_DARK),
    ("Node.js",         "Backend runtime — non-blocking, event-driven server",        EMERALD),
    ("Express 4",       "REST API framework — clean route handlers and middleware",   EMERALD),
    ("MongoDB",         "NoSQL database — flexible schema, hosted on Atlas",          AMBER),
    ("Mongoose",        "ODM layer — schema validation, query builder",               AMBER),
    ("JWT",             "Stateless authentication — secure role-based access",        ROSE),
    ("html5-qrcode",    "Browser QR scanner — webcam-based, no native app needed",   SKY),
    ("qrcode (npm)",    "QR generation — unique per student, SVG output",             GRAY),
]
for i, (name, desc, color) in enumerate(stack):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.5
    ty = 1.65 + row * 1.02
    add_rect(sl, lx, ty, 0.08, 0.82, fill=color)
    add_text(sl, name, lx+0.25, ty+0.03, 2.5,  0.42, size=13, bold=True, color=BLACK)
    add_text(sl, desc, lx+2.85, ty+0.03, 3.5, 0.8,  size=11, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 16 — Conclusion
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
add_rect(sl, 0, 0, 13.33, 7.5, fill=VIOLET_DARK)
# Decorative
c1 = sl.shapes.add_shape(9, Inches(10), Inches(4), Inches(5), Inches(5))
c1.fill.solid(); c1.fill.fore_color.rgb = VIOLET; c1.line.fill.background()
c2 = sl.shapes.add_shape(9, Inches(-1), Inches(-0.5), Inches(3.5), Inches(3.5))
c2.fill.solid(); c2.fill.fore_color.rgb = VIOLET; c2.line.fill.background()

add_text(sl, "Conclusion", 0.7, 0.6, 10, 0.8, size=36, bold=True, color=WHITE)
add_rect(sl, 0.7, 1.45, 5, 0.06, fill=VIOLET_SOFT)

points = [
    "WashIT successfully digitalises a broken, paper-based process",
    "Survey confirms strong pain points and high adoption intent (91%)",
    "All features demanded by students are already implemented",
    "System is sustainable — eliminates paper, reduces trips, zero cost to scale",
    "Future scope includes notifications, mobile app, and analytics",
]
for i, point in enumerate(points):
    ty = 1.65 + i * 0.78
    add_rect(sl, 0.7, ty+0.15, 0.08, 0.45, fill=VIOLET_SOFT)
    add_text(sl, point, 1.0, ty+0.08, 10.5, 0.6, size=14, color=VIOLET_SOFT)

add_text(sl, "Thank You", 0.7, 5.7, 8, 0.75, size=28, bold=True, color=WHITE)
add_text(sl, "Built with React · Node.js · MongoDB  ·  AIT EPD 2026", 0.7, 6.45, 10, 0.5, size=12, color=VIOLET_SOFT, italic=True)


# ── Save ──────────────────────────────────────────────────────────────────────
out = r"C:\Users\Prince Kumar\Desktop\projects\WashIT\miscellaneous\WashIT_EPD_A4.pptx"
prs.save(out)
print(f"Saved: {out}")
