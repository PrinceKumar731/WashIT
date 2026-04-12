from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.chart.data import ChartData
from pptx.enum.chart import XL_CHART_TYPE

# ── Palette ───────────────────────────────────────────────────────────────────
VIOLET      = RGBColor(0x6D, 0x28, 0xD9)
VIOLET_DARK = RGBColor(0x4C, 0x1D, 0x95)
VIOLET_SOFT = RGBColor(0xED, 0xE9, 0xFE)
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
BLACK       = RGBColor(0x0F, 0x0A, 0x1A)
GRAY        = RGBColor(0x6B, 0x72, 0x80)
LIGHT_GRAY  = RGBColor(0xF3, 0xF4, 0xF6)
EMERALD     = RGBColor(0x05, 0x96, 0x69)
ROSE        = RGBColor(0xE1, 0x1D, 0x48)
AMBER       = RGBColor(0xD9, 0x77, 0x06)
SKY         = RGBColor(0x02, 0x84, 0xC7)
TEAL        = RGBColor(0x0D, 0x94, 0x88)
DARK_GRAY   = RGBColor(0x37, 0x41, 0x51)

prs  = Presentation()
prs.slide_width  = Inches(13.33)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]

# ── Helpers ───────────────────────────────────────────────────────────────────
def add_rect(slide, l, t, w, h, fill=None, line_color=None, line_w=None):
    shape = slide.shapes.add_shape(1, Inches(l), Inches(t), Inches(w), Inches(h))
    if fill:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    else:
        shape.fill.background()
    if line_color and line_w:
        shape.line.color.rgb = line_color
        shape.line.width = Pt(line_w)
    else:
        shape.line.fill.background()
    return shape

def add_text(slide, text, l, t, w, h, size=12, bold=False, color=BLACK,
             align=PP_ALIGN.LEFT, italic=False):
    tb = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tb.word_wrap = True
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.italic = italic
    r.font.color.rgb = color
    r.font.name = "Calibri"
    return tb

def dot_bullet(slide, items, l, t, w, size=11, color=GRAY, dot_color=VIOLET, gap=0.36):
    for i, item in enumerate(items):
        d = slide.shapes.add_shape(9, Inches(l), Inches(t+i*gap+0.08), Inches(0.09), Inches(0.09))
        d.fill.solid(); d.fill.fore_color.rgb = dot_color; d.line.fill.background()
        add_text(slide, item, l+0.17, t+i*gap, w-0.17, gap, size=size, color=color)

def card(slide, l, t, w, h, accent=VIOLET, fill=LIGHT_GRAY):
    add_rect(slide, l, t, w, h, fill=fill)
    add_rect(slide, l, t, 0.07, h, fill=accent)

def slide_header(slide, title, subtitle=""):
    add_rect(slide, 0, 0, 13.33, 7.5, fill=WHITE)
    add_rect(slide, 0, 0, 13.33, 1.5, fill=VIOLET_DARK)
    add_rect(slide, 0, 1.47, 13.33, 0.06, fill=VIOLET_SOFT)
    add_text(slide, title,    0.5, 0.18, 12, 0.72, size=28, bold=True, color=WHITE)
    add_text(slide, subtitle, 0.5, 0.90, 12, 0.50, size=13, color=VIOLET_SOFT)

def box(slide, l, t, w, h, fill, label, label_size=11, label_color=WHITE, sub=None):
    add_rect(slide, l, t, w, h, fill=fill)
    if sub:
        add_text(slide, label, l+0.1, t+0.06, w-0.2, 0.38, size=label_size, bold=True, color=label_color, align=PP_ALIGN.CENTER)
        add_text(slide, sub,   l+0.1, t+0.44, w-0.2, h-0.5, size=9, color=label_color, align=PP_ALIGN.CENTER)
    else:
        add_text(slide, label, l+0.1, t+(h-0.35)/2, w-0.2, 0.4, size=label_size, bold=True, color=label_color, align=PP_ALIGN.CENTER)

def arrow_down(slide, cx, t, h=0.28):
    lx = cx - 0.04
    add_rect(slide, lx, t, 0.08, h, fill=DARK_GRAY)
    tri = slide.shapes.add_shape(5, Inches(lx-0.06), Inches(t+h-0.01), Inches(0.2), Inches(0.14))
    tri.fill.solid(); tri.fill.fore_color.rgb = DARK_GRAY; tri.line.fill.background()

def arrow_right(slide, l, cy, w=0.28):
    ty = cy - 0.04
    add_rect(slide, l, ty, w, 0.08, fill=DARK_GRAY)
    tri = slide.shapes.add_shape(5, Inches(l+w-0.01), Inches(ty-0.06), Inches(0.14), Inches(0.2))
    tri.fill.solid(); tri.fill.fore_color.rgb = DARK_GRAY; tri.line.fill.background()

# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 1 — SYSTEM ARCHITECTURE
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "System Architecture", "End-to-end overview of how WashIT works")

# ── Client Layer ──────────────────────────────────────────────────────────────
add_rect(sl, 0.35, 1.62, 8.7, 0.3, fill=VIOLET_SOFT)
add_text(sl, "CLIENT LAYER  (Browser)", 0.45, 1.64, 5, 0.26, size=9, bold=True, color=VIOLET)

# Student box
box(sl, 0.4, 1.95, 4.0, 1.0, VIOLET,
    "Student Browser",
    sub="Overview · History · QR Code · Queries")

# Admin box
box(sl, 4.65, 1.95, 4.0, 1.0, RGBColor(0x5B, 0x21, 0xB6),
    "Admin Browser",
    sub="Scanner · Laundry Manager · Query Desk")

# Arrow down from client to backend
arrow_down(sl, 4.52, 2.95, 0.35)
add_text(sl, "HTTP / REST API", 4.6, 2.97, 2.5, 0.28, size=8, italic=True, color=GRAY)

# ── Backend Layer ─────────────────────────────────────────────────────────────
add_rect(sl, 0.35, 3.33, 8.7, 0.28, fill=RGBColor(0xE0, 0xF2, 0xFE))
add_text(sl, "BACKEND LAYER  (Node.js + Express)", 0.45, 3.35, 6, 0.24, size=9, bold=True, color=SKY)

# JWT middleware bar
add_rect(sl, 0.4, 3.63, 8.65, 0.36, fill=RGBColor(0x0C, 0x4A, 0x6E))
add_text(sl, "JWT Middleware  →  verifyToken()  →  checkRole( student | admin )", 0.55, 3.68, 8.3, 0.28, size=9, bold=True, color=WHITE)

# Route boxes
routes = [
    ("POST /auth\n/login  /signup", SKY),
    ("GET POST\n/laundry", RGBColor(0x02, 0x6A, 0xA2)),
    ("PUT\n/laundry/:id", RGBColor(0x01, 0x54, 0x87)),
    ("GET POST PUT\n/queries", RGBColor(0x07, 0x3B, 0x4A)),
    ("GET\n/users/qr\n/dashboard", RGBColor(0x06, 0x46, 0x63)),
]
rw = 1.68
for i, (label, color) in enumerate(routes):
    box(sl, 0.4 + i*(rw+0.08), 4.02, rw, 0.75, color, label, label_size=9)

# Arrow down to DB
arrow_down(sl, 4.52, 4.8, 0.3)
add_text(sl, "Mongoose ODM", 4.62, 4.82, 2.0, 0.26, size=8, italic=True, color=GRAY)

# ── Database Layer ────────────────────────────────────────────────────────────
add_rect(sl, 0.35, 5.13, 8.7, 0.26, fill=RGBColor(0xD1, 0xFA, 0xE5))
add_text(sl, "DATABASE LAYER  (MongoDB Atlas)", 0.45, 5.15, 5, 0.22, size=9, bold=True, color=EMERALD)

coll_colors = [EMERALD, RGBColor(0x04, 0x78, 0x57), RGBColor(0x06, 0x5F, 0x46)]
coll_data = [
    ("Users", "_id  name  email\npassword(hash)  role  studentId  qrCode"),
    ("Laundry", "_id  studentId*  count\ndescription  status  deliveryDate"),
    ("Queries", "_id  studentId*  laundryId*\ndescription  status"),
]
cw = 2.76
for i, ((name, fields), color) in enumerate(zip(coll_data, coll_colors)):
    lx = 0.4 + i*(cw+0.08)
    add_rect(sl, lx, 5.42, cw, 0.36, fill=color)
    add_text(sl, name, lx+0.1, 5.44, cw-0.2, 0.3, size=11, bold=True, color=WHITE)
    add_rect(sl, lx, 5.78, cw, 0.9, fill=LIGHT_GRAY)
    add_text(sl, fields, lx+0.1, 5.8, cw-0.2, 0.86, size=8, color=GRAY)

# FK labels
add_text(sl, "* FK → Users._id", 0.42, 6.72, 5, 0.26, size=8, italic=True, color=EMERALD)

# ── External Services (right panel) ──────────────────────────────────────────
add_rect(sl, 9.2, 1.62, 3.9, 0.26, fill=VIOLET_SOFT)
add_text(sl, "EXTERNAL / LIBRARIES", 9.25, 1.64, 3.7, 0.22, size=9, bold=True, color=VIOLET)

ext = [
    ("html5-qrcode",  "Webcam QR scanner in browser",  SKY),
    ("qrcode (npm)",  "QR SVG generated on signup",     AMBER),
    ("bcryptjs",      "Password hashing (10 rounds)",   ROSE),
    ("jsonwebtoken",  "Token sign & verify",            VIOLET),
    ("MongoDB Atlas", "Cloud-hosted database cluster",  EMERALD),
]
for i, (name, desc, color) in enumerate(ext):
    ty = 1.95 + i * 1.02
    add_rect(sl, 9.2, ty, 3.9, 0.9, fill=LIGHT_GRAY)
    add_rect(sl, 9.2, ty, 0.07, 0.9, fill=color)
    add_text(sl, name, 9.38, ty+0.08, 3.5, 0.35, size=11, bold=True, color=color)
    add_text(sl, desc, 9.38, ty+0.48, 3.5, 0.35, size=9,  color=GRAY)

# connecting arrow from backend to ext
add_rect(sl, 9.05, 3.1, 0.15, 0.08, fill=DARK_GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 2 — TECH STACK
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Technology Stack", "Built entirely with open-source, industry-standard tools")

stack = [
    (VIOLET,       "React 19",           "Frontend Framework",  "Component-based UI, hooks, fast rendering with virtual DOM"),
    (SKY,          "Vite 6",             "Build Tool",          "Sub-second HMR, optimised production builds, ES module native"),
    (VIOLET_DARK,  "Tailwind CSS v4",    "Styling",             "Utility-first, dark mode support, responsive — zero custom CSS files"),
    (EMERALD,      "Node.js",            "Runtime",             "Non-blocking event-driven server, handles concurrent requests efficiently"),
    (RGBColor(0x04,0x78,0x57), "Express 4", "API Framework",   "Lightweight REST API, clean middleware chain, route separation by resource"),
    (AMBER,        "MongoDB",            "Database",            "NoSQL document store, flexible schema, hosted on MongoDB Atlas cloud"),
    (RGBColor(0xB4,0x5A,0x09), "Mongoose", "ODM Layer",        "Schema validation, relationship refs, query builder for MongoDB"),
    (ROSE,         "JWT",                "Authentication",      "Stateless token-based auth, role payloads (student/admin), expiry control"),
    (SKY,          "html5-qrcode",       "QR Scanner",          "Browser webcam scanner — no native app or dedicated hardware needed"),
    (GRAY,         "qrcode (npm)",       "QR Generator",        "Unique QR code per student generated as SVG on account creation"),
]

for i, (color, name, category, desc) in enumerate(stack):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.48
    ty = 1.62 + row * 1.16
    card(sl, lx, ty, 6.1, 1.08, accent=color)
    add_text(sl, name,     lx+0.25, ty+0.08, 3.5, 0.4,  size=13, bold=True,  color=BLACK)
    add_text(sl, category, lx+0.25, ty+0.08, 5.7, 0.4,  size=10, italic=True, color=color, align=PP_ALIGN.RIGHT)
    add_text(sl, desc,     lx+0.25, ty+0.52, 5.6, 0.52, size=10, color=GRAY)

# Bottom highlight bar
add_rect(sl, 0.4, 7.15, 12.55, 0.24, fill=AMBER)
add_text(sl, "All tools are open-source  ·  Zero licensing cost  ·  Deployable on any cloud platform",
         0.4, 7.17, 12.55, 0.22, size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 3 — SURVEY RESULT SUMMARY
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Survey Result Summary", "Key data from 11 AIT hostel student respondents — April 2026")

# ── Top 4 stat cards ─────────────────────────────────────────────────────────
stats = [
    (ROSE,    "73%", "Lost clothing at least once in hostel laundry"),
    (AMBER,   "73%", "Frequently lose track of laundry status"),
    (VIOLET,  "91%", "Would use WashIT (7 Definitely + 3 Probably)"),
    (EMERALD, "82%", "Say a digital system would reduce their stress"),
]
for i, (color, num, label) in enumerate(stats):
    lx = 0.4 + i * 3.25
    add_rect(sl, lx, 1.62, 3.1, 2.1, fill=LIGHT_GRAY)
    add_rect(sl, lx, 1.62, 3.1, 0.07, fill=color)
    add_text(sl, num,   lx+0.2, 1.75, 2.7, 0.85, size=38, bold=True, color=color)
    add_text(sl, label, lx+0.2, 2.6,  2.7, 0.9,  size=11, color=GRAY)

# ── Bottom left: bar chart ────────────────────────────────────────────────────
add_text(sl, "Most Wanted Features (votes out of 11)", 0.4, 3.9, 7.5, 0.38, size=12, bold=True, color=BLACK)

features = [
    ("Real-time Status Tracking",   9, VIOLET),
    ("QR Code Identification",      7, SKY),
    ("Missing Clothes Query System",7, ROSE),
    ("Delivery Date Notifications", 5, AMBER),
]
bar_max = 7.0
for i, (label, votes, color) in enumerate(features):
    ty = 4.35 + i * 0.72
    add_text(sl, label, 0.4, ty, 4.2, 0.36, size=10, color=GRAY)
    add_rect(sl, 4.65, ty+0.04, bar_max, 0.34, fill=LIGHT_GRAY)
    add_rect(sl, 4.65, ty+0.04, bar_max * votes / 11, 0.34, fill=color)
    add_text(sl, str(votes), 4.65 + bar_max * votes/11 + 0.1, ty+0.06, 0.4, 0.28, size=10, bold=True, color=color)

# ── Bottom right: pie chart ───────────────────────────────────────────────────
cd = ChartData()
cd.categories = ["Definitely yes", "Probably yes", "Not sure"]
cd.add_series("", (7, 3, 1))
ch = sl.shapes.add_chart(XL_CHART_TYPE.PIE, Inches(8.7), Inches(3.82), Inches(4.3), Inches(3.4), cd).chart
ch.has_legend = True
ch.has_title = True
ch.chart_title.text_frame.text = 'Would you use WashIT?'
ch.chart_title.text_frame.paragraphs[0].runs[0].font.size = Pt(12)
ch.chart_title.text_frame.paragraphs[0].runs[0].font.bold = True


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 4 — SUSTAINABILITY GOALS
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Sustainability Goals", "What WashIT aims to achieve for people and the planet")

goals = [
    (EMERALD, "G1", "Eliminate Paper Waste",
     "Replace all paper registers, handwritten tags, and printed receipts with a fully digital system. Target: zero paper in laundry operations."),
    (SKY,     "G2", "Reduce Water & Energy Waste",
     "Prevent unnecessary re-washing caused by mix-ups or miscommunication — reducing water and electricity consumed per laundry cycle."),
    (VIOLET,  "G3", "Extend Clothing Lifespan",
     "Proper tracking and timely collection prevents clothes being left damp or lost — reducing premature disposal and fast-fashion waste."),
    (AMBER,   "G4", "Lower Carbon Footprint",
     "Eliminate unnecessary student trips to check laundry status. Future push notifications will remove all physical follow-up journeys."),
    (ROSE,    "G5", "Social Equity & Transparency",
     "Every student gets fair, equal access with a transparent, auditable digital trail — no favoritism, no unresolved disputes."),
    (TEAL,    "G6", "Scalable Zero-Cost Infrastructure",
     "Scale to thousands of students with no increase in material resources — same server, same app, zero extra paper or plastic."),
]
for i, (color, code, title, desc) in enumerate(goals):
    row = i // 2
    col = i % 2
    lx = 0.4 + col * 6.48
    ty = 1.62 + row * 1.9
    card(sl, lx, ty, 6.1, 1.78, accent=color)
    add_text(sl, f"{code}  —  {title}", lx+0.25, ty+0.12, 5.6, 0.44, size=13, bold=True, color=color)
    add_text(sl, desc, lx+0.25, ty+0.60, 5.6, 1.08, size=11, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 5 — REDESIGN POINTS
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Sustainability Redesign Points", "7 deliberate design decisions that reduce environmental and social impact")

redesigns = [
    (EMERALD, "R1", "Paperless Record System",
     "Replaced handwritten registers with MongoDB — every entry timestamped, searchable, never lost.",
     "Eliminates ~200 sheets/month per hostel"),
    (VIOLET,  "R2", "QR Code Replaces Physical Tags",
     "Replaced collar-sewn plastic/paper tags with a reusable digital QR code generated once per student.",
     "Zero recurring material cost"),
    (SKY,     "R3", "Status Updates Prevent Re-Washing",
     "Real-time Ready status prevents clothes sitting in damp piles and being re-washed unnecessarily.",
     "Saves ~10L water per avoided cycle"),
    (AMBER,   "R4", "Digital Queries Replace Physical Trips",
     "Missing items reported digitally — no more repeated trips to the laundry room to search or follow up.",
     "Reduces ~130 unnecessary trips/month"),
    (ROSE,    "R5", "Admin Role Eliminates Printed Lists",
     "Admin manages all entries, statuses, and queries digitally — no daily printed batch sheets.",
     "~50+ pages saved per week"),
    (TEAL,    "R6", "Cloud-Hosted Shared Infrastructure",
     "MongoDB Atlas shared cluster — no dedicated server hardware per hostel, shared compute reduces idle energy.",
     "Lower energy per user vs on-premise"),
    (GRAY,    "R7", "Browser App — No Hardware Terminals",
     "Runs on any existing phone or laptop — no need to manufacture or install dedicated tracking terminals.",
     "Zero hardware dependency"),
]
for i, (color, code, title, desc, impact) in enumerate(redesigns):
    ty = 1.62 + i * 0.82
    # code badge
    add_rect(sl, 0.4, ty+0.08, 0.52, 0.62, fill=color)
    add_text(sl, code, 0.4, ty+0.22, 0.52, 0.34, size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    # title + desc
    add_text(sl, title, 1.05, ty+0.07, 5.8, 0.36, size=12, bold=True, color=BLACK)
    add_text(sl, desc,  1.05, ty+0.43, 5.8, 0.34, size=10, color=GRAY)
    # impact pill
    add_rect(sl, 7.05, ty+0.16, 6.0, 0.42, fill=LIGHT_GRAY)
    add_rect(sl, 7.05, ty+0.16, 0.06, 0.42, fill=color)
    add_text(sl, impact, 7.2, ty+0.2, 5.7, 0.34, size=10, bold=True, color=color)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 6 — MATERIAL / ENERGY / WASTE REDUCTION
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Material, Energy & Waste Reduction", "Quantified justification — per hostel, 100 students/month")

add_text(sl, "Estimated Impact Comparison", 0.4, 1.62, 9.5, 0.4, size=13, bold=True, color=BLACK)

# Table
headers = ["Category", "Manual System", "WashIT", "Reduction"]
col_x = [0.4, 3.3, 6.2, 8.6]
col_w = [2.82, 2.82, 2.32, 4.38]
row_h = 0.52
hy = 2.1

# Header row
for hdr, cx, cw in zip(headers, col_x, col_w):
    add_rect(sl, cx, hy, cw-0.04, row_h, fill=VIOLET_DARK)
    add_text(sl, hdr, cx+0.12, hy+0.12, cw-0.24, row_h-0.16, size=11, bold=True, color=WHITE)

rows = [
    ("Paper use",          "~200 sheets/month",  "0 sheets",          "100%", EMERALD),
    ("Plastic tags",       "~100 tags/month",     "0 tags (QR reused)","100%", VIOLET),
    ("Water (re-washing)", "~50 extra L/month",   "~5 extra L/month",  "~90%", SKY),
    ("Admin time",         "~8 hrs/month",        "~2 hrs/month",      "~75%", AMBER),
    ("Student trips",      "~150 trips/month",    "~20 trips/month",   "~87%", TEAL),
    ("Lost item disputes", "~10/month",           "~2/month",          "~80%", ROSE),
]
bgs = [LIGHT_GRAY, WHITE, LIGHT_GRAY, WHITE, LIGHT_GRAY, WHITE]

for i, ((cat, manual, digital, pct, pct_color), bg) in enumerate(zip(rows, bgs)):
    ry = hy + row_h + i * row_h
    cells = [cat, manual, digital, pct]
    for j, (cell, cx, cw) in enumerate(zip(cells, col_x, col_w)):
        if j == 3:
            add_rect(sl, cx, ry, cw-0.04, row_h, fill=pct_color)
            add_text(sl, cell, cx+0.12, ry+0.12, cw-0.24, row_h-0.16, size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
        else:
            add_rect(sl, cx, ry, cw-0.04, row_h, fill=bg)
            cell_color = BLACK if j == 0 else GRAY
            add_text(sl, cell, cx+0.12, ry+0.12, cw-0.24, row_h-0.16, size=10,
                     bold=(j==0), color=cell_color)

# Mini bar chart on right
add_text(sl, "Reduction at a glance", 9.75, 2.05, 3.3, 0.36, size=11, bold=True, color=BLACK)
bar_items = [
    ("Paper",    100, EMERALD),
    ("Plastic",  100, VIOLET),
    ("Water",     90, SKY),
    ("Admin",     75, AMBER),
    ("Trips",     87, TEAL),
    ("Disputes",  80, ROSE),
]
bmax = 2.9
for i, (label, pct, color) in enumerate(bar_items):
    ty = 2.5 + i * 0.52
    add_text(sl, label, 9.75, ty, 1.1, 0.3, size=9, color=GRAY)
    add_rect(sl, 10.88, ty+0.05, bmax, 0.28, fill=LIGHT_GRAY)
    add_rect(sl, 10.88, ty+0.05, bmax*pct/100, 0.28, fill=color)
    add_text(sl, f"{pct}%", 10.88+bmax*pct/100+0.06, ty+0.06, 0.52, 0.24, size=9, bold=True, color=color)

add_text(sl, "* Estimates based on a hostel of 100 students with weekly laundry cycles. Water savings assume 10L per prevented re-wash cycle.",
         0.4, 7.12, 12.9, 0.3, size=8, italic=True, color=GRAY)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 7 — SCALABILITY GOALS
# ══════════════════════════════════════════════════════════════════════════════
sl = prs.slides.add_slide(BLANK)
slide_header(sl, "Scalability Goals", "How WashIT grows from one hostel to an institution-wide platform")

# ── Growth roadmap timeline ───────────────────────────────────────────────────
stages = [
    (VIOLET,  "Stage 1\nSingle Hostel",        "100 students\n1 admin\nMongoDB free tier\nCurrent state"),
    (SKY,     "Stage 2\nMulti-Hostel Campus",  "500–1000 students\nMultiple admins\nAtlas shared cluster\nHostel-scoped roles"),
    (EMERALD, "Stage 3\nInstitution Level",    "10,000+ students\nCentral admin panel\nDedicated Atlas cluster\nOpen API integrations"),
]
sw = 3.8
for i, (color, title, desc) in enumerate(stages):
    lx = 0.4 + i * (sw + 0.52)
    add_rect(sl, lx, 1.65, sw, 1.1, fill=color)
    add_text(sl, title, lx+0.15, 1.72, sw-0.3, 0.6, size=12, bold=True, color=WHITE)
    add_rect(sl, lx, 2.75, sw, 1.12, fill=LIGHT_GRAY)
    add_rect(sl, lx, 2.75, 0.07, 1.12, fill=color)
    add_text(sl, desc, lx+0.2, 2.8, sw-0.3, 1.05, size=10, color=GRAY)
    if i < 2:
        arrow_right(sl, lx+sw, 2.2, 0.52)

# ── Feature cards ─────────────────────────────────────────────────────────────
feat = [
    (VIOLET,  "Horizontal Scaling",       "Stateless Node.js API load-balanced across multiple instances with zero code change"),
    (SKY,     "Database Sharding",        "MongoDB Atlas supports automatic sharding by studentId for large student datasets"),
    (EMERALD, "Multi-Hostel Roles",       "Admin role extended with hostelId field to segregate data per building cleanly"),
    (AMBER,   "Push Notification Pipeline","Firebase Cloud Messaging plugs into existing status update endpoints with no schema change"),
    (ROSE,    "Analytics Layer",          "Aggregate MongoDB queries power an analytics dashboard — zero schema modifications needed"),
    (GRAY,    "Zero Licensing at Scale",  "Entire stack is open-source — scaling costs are infrastructure only, not software"),
]
for i, (color, title, desc) in enumerate(feat):
    row = i // 3
    col = i % 3
    lx = 0.4 + col * 4.32
    ty = 4.05 + row * 1.62
    card(sl, lx, ty, 4.1, 1.5, accent=color)
    add_text(sl, title, lx+0.25, ty+0.12, 3.65, 0.42, size=12, bold=True, color=BLACK)
    add_text(sl, desc,  lx+0.25, ty+0.58, 3.65, 0.82, size=10, color=GRAY)


out = r"C:\Users\Prince Kumar\Desktop\projects\WashIT\miscellaneous\WashIT_Sustainability_Slides.pptx"
prs.save(out)
print(f"Done. Total slides: {len(prs.slides)}")
print(f"Saved: {out}")
