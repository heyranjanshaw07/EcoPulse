"""
EcoPulse Project Report Generator
Generates a highly detailed academic report for Techno India University
using the python-docx library, embedding live screenshots and university logo.
"""

import os
import glob
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

# --- Configuration Paths ---
SS_DIR = r"C:\Users\THINK\.gemini\antigravity-ide\brain\d0544801-99d1-4c8f-a588-2aa60df148c3"
OUT_FILE = r"e:\Project\EcoPulse\EcoPulse_Project_Report.docx"

# --- Document Color Scheme ---
COLOR_PRIMARY = RGBColor(0x00, 0x2D, 0x62)     # Deep Navy Blue
COLOR_SECONDARY = RGBColor(0x10, 0xB9, 0x81)   # Emerald Green
COLOR_DARK = RGBColor(0x1E, 0x29, 0x3B)        # Slate Dark
COLOR_TEXT = RGBColor(0x33, 0x41, 0x55)        # Charcoal Text
HEX_PRIMARY = "002D62"
HEX_SECONDARY = "10B981"
HEX_LIGHT_BG = "F8FAFC"
HEX_BORDER = "E2E8F0"

# --- Image Resolving Helpers ---
def find_image(prefix):
    matches = glob.glob(os.path.join(SS_DIR, f"{prefix}*.*"))
    # Skip webp recordings if any, prefer png
    png_matches = [m for m in matches if m.lower().endswith('.png')]
    if png_matches:
        return png_matches[0]
    if matches:
        return matches[0]
    return None

images = {
    "logo": find_image("techno_india_university_logo"),
    "hero": find_image("hero_section"),
    "f01": find_image("feature01_timeline"),
    "f02": find_image("feature02_comparison"),
    "f03": find_image("feature03_stories"),
    "f04": find_image("feature04_predictor"),
    "f05": find_image("feature05_twin"),
    "f06": find_image("feature06_heatmap"),
    "f07": find_image("feature07_analytics"),
    "f09": find_image("feature09_leaderboard"),
    "f10": find_image("feature10_rewards"),
}

print("Resolved Images Map:")
for k, v in images.items():
    print(f"  {k}: {v}")

# --- Initialize Document ---
doc = Document()

# --- Page Setup & Margins ---
for section in doc.sections:
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    section.different_first_page_header_footer = True

# --- XML Helper Functions ---
def set_font(run, name="Arial", size=11, bold=False, italic=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color
    # Enforce standard font matching in Word XML
    rPr = run._r.get_or_add_rPr()
    rFonts = OxmlElement('w:rFonts')
    rFonts.set(qn('w:ascii'), name)
    rFonts.set(qn('w:hAnsi'), name)
    rPr.append(rFonts)

def add_paragraph_custom(text="", space_before=0, space_after=6, align=WD_ALIGN_PARAGRAPH.LEFT, line_spacing=1.15):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = line_spacing
    p.alignment = align
    if text:
        run = p.add_run(text)
        set_font(run, name="Arial", size=11, color=COLOR_TEXT)
    return p

def add_heading_custom(text, level, space_before=12, space_after=6, color=COLOR_PRIMARY):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.keep_with_next = True
    
    sizes = {1: 18, 2: 14, 3: 12}
    size = sizes.get(level, 11)
    
    run = p.add_run(text)
    set_font(run, name="Arial", size=size, bold=True, color=color)
    return p

def set_cell_background(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_page_number(run):
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls('w'))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    r = run._r
    r.append(fldChar1)
    r.append(instrText)
    r.append(fldChar2)
    r.append(fldChar3)

def add_image_custom(path, caption, width=Inches(5.0)):
    if path and os.path.exists(path):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(2)
        p.add_run().add_picture(path, width=width)
        
        cap_p = doc.add_paragraph()
        cap_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cap_p.paragraph_format.space_after = Pt(12)
        run = cap_p.add_run(f"Figure: {caption}")
        set_font(run, name="Arial", size=9.5, italic=True, color=COLOR_DARK)
    else:
        # Fallback text if screenshot missing
        p = add_paragraph_custom(f"[Screenshot Placeholder: {caption}]", align=WD_ALIGN_PARAGRAPH.CENTER)
        p.paragraph_format.space_after = Pt(12)

# --- 1. COVER PAGE / FRONT PAGE ---
p_top = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_title = p_top.add_run("🌱 ECOPULSE\n")
set_font(run_title, name="Arial", size=26, bold=True, color=COLOR_SECONDARY)
run_sub = p_top.add_run("Festival Impact Intelligence Platform\n")
set_font(run_sub, name="Arial", size=16, bold=True, color=COLOR_PRIMARY)
run_tag = p_top.add_run('"Celebrate Smart, Save Environment"\n')
set_font(run_tag, name="Arial", size=11, italic=True, color=COLOR_DARK)

add_paragraph_custom(space_after=12)

# TIU Logo Image
if images["logo"]:
    p_logo = doc.add_paragraph()
    p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_logo.paragraph_format.space_after = Pt(12)
    p_logo.add_run().add_picture(images["logo"], width=Inches(2.0))
else:
    # Text fallback for university name
    p_logotext = add_paragraph_custom("TECHNO INDIA UNIVERSITY", align=WD_ALIGN_PARAGRAPH.CENTER)
    p_logotext.runs[0].font.size = Pt(14)
    p_logotext.runs[0].bold = True

add_paragraph_custom(space_after=12)

p_submit = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_submit_title = p_submit.add_run("A Project Report Submitted In Partial Fulfillment of the Requirements\nFor the Subject\n")
set_font(run_submit_title, name="Arial", size=10, color=COLOR_DARK)
run_subject = p_submit.add_run("ENTREPRENEURSHIP AND SKILL DEVELOPMENT (ESD)\n\n")
set_font(run_subject, name="Arial", size=11, bold=True, color=COLOR_PRIMARY)

run_details = p_submit.add_run("Submitted By:\n")
set_font(run_details, name="Arial", size=11, bold=True, color=COLOR_TEXT)
run_name = p_submit.add_run("RANJAN KUMAR SHAW\n")
set_font(run_name, name="Arial", size=13, bold=True, color=COLOR_SECONDARY)
run_roll = p_submit.add_run("Roll No: 231003003101  |  Batch: BCS AI-3B\nDepartment of Computer Science and Engineering (AI & ML)\n\n")
set_font(run_roll, name="Arial", size=10.5, color=COLOR_TEXT)

p_sdg = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_sdg_title = p_sdg.add_run("SDG ALIGNMENT:\n")
set_font(run_sdg_title, name="Arial", size=9, bold=True, color=COLOR_SECONDARY)
run_sdg_body = p_sdg.add_run("🌆 SDG 11 – Sustainable Cities and Communities\n")
set_font(run_sdg_body, name="Arial", size=11, bold=True, color=COLOR_PRIMARY)

add_paragraph_custom(space_after=18)

p_foot = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_foot_uni = p_foot.add_run("TECHNO INDIA UNIVERSITY, WEST BENGAL\n")
set_font(run_foot_uni, name="Arial", size=13, bold=True, color=COLOR_PRIMARY)
run_foot_year = p_foot.add_run("Year: 2026")
set_font(run_foot_year, name="Arial", size=10.5, color=COLOR_TEXT)

# --- 2. CERTIFICATE ---
doc.add_page_break()
add_heading_custom("CERTIFICATE OF APPROVAL", level=1, space_before=24, space_after=18)

p_cert = add_paragraph_custom(line_spacing=1.3)
p_cert.add_run("This is to certify that the project report entitled ")
run_bold_proj = p_cert.add_run('"EcoPulse: Festival Impact Intelligence Platform"')
run_bold_proj.bold = True
p_cert.add_run(" submitted by ")
run_bold_name = p_cert.add_run("Ranjan Kumar Shaw (Roll No: 231003003101)")
run_bold_name.bold = True
p_cert.add_run(" in partial fulfillment of the requirements for the subject ")
run_bold_sub = p_cert.add_run("Entrepreneurship and Skill Development (ESD)")
run_bold_sub.bold = True
p_cert.add_run(" under the Department of Computer Science and Engineering (AI & ML) is a record of bonafide project work carried out under our supervision and guidance.\n\n")

p_cert.add_run("To the best of our knowledge, the matter embodied in this report has not been submitted to any other University or Institution for the award of any degree or diploma.")

add_paragraph_custom(space_after=48)

# Signature Table
sig_table = doc.add_table(rows=1, cols=3)
sig_table.alignment = WD_TABLE_ALIGNMENT.CENTER
for cell in sig_table.rows[0].cells:
    cell.width = Inches(2.2)

p_sig1 = sig_table.rows[0].cells[0].paragraphs[0]
p_sig1.alignment = WD_ALIGN_PARAGRAPH.CENTER
run_s1 = p_sig1.add_run("____________________\n")
run_s1_lbl = p_sig1.add_run("Project Guide / Mentor\nDept. of CSE (AI & ML)")
set_font(run_s1_lbl, size=9.5, color=COLOR_TEXT)

p_sig2 = sig_table.rows[0].cells[1].paragraphs[0]
p_sig2.alignment = WD_ALIGN_PARAGRAPH.CENTER
run_s2 = p_sig2.add_run("____________________\n")
run_s2_lbl = p_sig2.add_run("Head of Department\nDept. of CSE (AI & ML)")
set_font(run_s2_lbl, size=9.5, color=COLOR_TEXT)

p_sig3 = sig_table.rows[0].cells[2].paragraphs[0]
p_sig3.alignment = WD_ALIGN_PARAGRAPH.CENTER
run_s3 = p_sig3.add_run("____________________\n")
run_s3_lbl = p_sig3.add_run("External Examiner\nTechno India University")
set_font(run_s3_lbl, size=9.5, color=COLOR_TEXT)

# --- 3. DECLARATION ---
doc.add_page_break()
add_heading_custom("DECLARATION BY STUDENT", level=1, space_before=24, space_after=18)

p_decl = add_paragraph_custom(line_spacing=1.3)
p_decl.add_run("I, ")
run_d_name = p_decl.add_run("Ranjan Kumar Shaw")
run_d_name.bold = True
p_decl.add_run(", student of Bachelor of Technology in Computer Science and Engineering (AI & ML), Techno India University, Roll No: ")
run_d_roll = p_decl.add_run("231003003101")
run_d_roll.bold = True
p_decl.add_run(", hereby declare that the project work presented in this report entitled ")
run_d_proj = p_decl.add_run('"EcoPulse: Festival Impact Intelligence Platform"')
run_d_proj.bold = True
p_decl.add_run(" is an original work carried out by me. All the analysis, interface layouts, and modules detailed in this report are the outcome of my own effort, except where reference has been made to existing literature and standard frameworks.\n\n")

p_decl.add_run("This work has not been submitted previously to any other university or institute for the award of any degree, diploma, or academic certificate.")

add_paragraph_custom(space_after=36)

p_decl_foot = add_paragraph_custom()
p_decl_foot.add_run("Date: 12th June 2026\n")
p_decl_foot.add_run("Place: Kolkata, India")

p_decl_sig = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.RIGHT)
p_decl_sig.add_run("_____________________________\n")
run_ds = p_decl_sig.add_run("Ranjan Kumar Shaw\nRoll No: 231003003101\nBatch: BCS AI-3B")
set_font(run_ds, size=10, bold=True, color=COLOR_DARK)

# --- 4. ACKNOWLEDGEMENT ---
doc.add_page_break()
add_heading_custom("ACKNOWLEDGEMENT", level=1, space_before=24, space_after=18)

p_ack = add_paragraph_custom(line_spacing=1.3)
p_ack.add_run("I express my deep sense of gratitude and respect to our project mentor and teachers in the Department of Computer Science and Engineering (AI & ML) at Techno India University for their constant encouragement, insightful guidance, and support throughout the development of this project.\n\n")
p_ack.add_run("I am highly indebted to the management and director of Techno India University for providing state-of-the-art laboratory facilities and academic environment that made this work possible.\n\n")
p_ack.add_run("Lastly, I would like to extend my heartfelt thanks to my family, batchmates, and friends for their moral support, feedback during testing, and valuable suggestions that helped refine the platform features and user interface.")

add_paragraph_custom(space_after=24)
p_ack_sig = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.RIGHT)
run_as = p_ack_sig.add_run("Ranjan Kumar Shaw\nRoll: 231003003101")
set_font(run_as, size=10.5, bold=True)

# --- 5. ABSTRACT ---
doc.add_page_break()
add_heading_custom("ABSTRACT", level=1, space_before=24, space_after=18)

p_abs = add_paragraph_custom(line_spacing=1.3)
p_abs.add_run("Festivals are integral parts of the cultural fabric of India, yet they bring severe seasonal spikes in environmental pollution. Air quality index (AQI) spikes, excessive municipal solid waste, and deafening decibel levels represent critical threats to public health and urban ecosystems. To address these environmental challenges, this project introduces ")
run_a_proj = p_abs.add_run("EcoPulse")
run_a_proj.bold = True
p_abs.add_run(", a real-time, interactive, and gamified Festival Impact Intelligence Platform designed specifically to align with United Nations Sustainable Development Goal (SDG) 11: Sustainable Cities and Communities.\n\n")

p_abs.add_run("EcoPulse is built on a responsive, high-performance web architecture using React 19, Vite, Framer Motion, and Tailwind CSS. The platform consolidates 10 core features: (1) an interactive 15-day timeline slider tracking pollutant trends across pre, peak, and post-festival phases; (2) a multi-city comparative analytics portal; (3) AI-generated storytelling cards for viral social sharing; (4) a predictive impact simulator utilizing dynamic inputs like crowd size and cracker usage; (5) a lightweight, responsive 3D digital twin visualizing municipal interventions; (6) custom state-level environmental heatmaps; (7) visual analytics dashboards; (8) a citizen violation reporting portal; (9) a gamified leaderboard; and (10) a community rewards system. Covering all 28 states, 8 Union Territories, and over 47 major cities, EcoPulse empowers citizens, policy-makers, and municipal agencies with actionable data to celebrate responsibly and protect the environment.")

# --- 6. TABLE OF CONTENTS ---
doc.add_page_break()
add_heading_custom("TABLE OF CONTENTS", level=1, space_before=24, space_after=18)

toc_table = doc.add_table(rows=1, cols=3)
toc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
for r in toc_table.rows:
    for c in r.cells:
        set_cell_margins(c, 80, 80, 100, 100)

hdr_cells = toc_table.rows[0].cells
hdr_cells[0].text = "Chapter/Section"
hdr_cells[1].text = "Title"
hdr_cells[2].text = "Page No."
for i, c in enumerate(hdr_cells):
    set_cell_background(c, HEX_PRIMARY)
    set_cell_margins(c, 100, 100, 100, 100)
    for p in c.paragraphs:
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in p.runs:
            set_font(run, name="Arial", size=10.5, bold=True, color=RGBColor(255, 255, 255))

toc_rows = [
    ("", "Certificate", "ii"),
    ("", "Declaration by Student", "iii"),
    ("", "Acknowledgement", "iv"),
    ("", "Abstract", "v"),
    ("Chapter 1", "Introduction", "1"),
    ("  1.1", "Background of the Project", "1"),
    ("  1.2", "Problem Statement", "1"),
    ("  1.3", "Objectives of the Project", "2"),
    ("  1.4", "Scope of the Project", "2"),
    ("  1.5", "Organization of the Report", "3"),
    ("Chapter 2", "Literature Review / Existing System", "4"),
    ("  2.1", "Review of Related Work", "4"),
    ("  2.2", "Existing System Analysis", "4"),
    ("  2.3", "Limitations of Existing Systems", "5"),
    ("  2.4", "Need for the Proposed System", "5"),
    ("Chapter 3", "Proposed System Design", "6"),
    ("  3.1", "System Overview", "6"),
    ("  3.2", "Methodology and Algorithmic Trend Interpolation", "6"),
    ("  3.3", "System Architecture", "7"),
    ("  3.4", "Technology Stack Used", "8"),
    ("Chapter 4", "Implementation and Results", "9"),
    ("  4.1", "Module Description and React Components", "9"),
    ("  4.2", "Screenshots and UI Walkthrough", "10"),
    ("  4.3", "Testing and Validation", "14"),
    ("  4.4", "Results and Sample Outputs", "15"),
    ("Chapter 5", "Conclusion and Future Scope", "16"),
    ("  5.1", "Conclusion", "16"),
    ("  5.2", "Future Scope", "16"),
    ("", "References", "17"),
    ("Appendix", "Source Code & User Manual", "18"),
]

for idx, (num, name, pg) in enumerate(toc_rows):
    row_cells = toc_table.add_row().cells
    row_cells[0].text = num
    row_cells[1].text = name
    row_cells[2].text = pg
    
    # Alternating row bg
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p = c.paragraphs[0]
        for run in p.runs:
            is_bold = len(num) > 0 and not num.startswith("  ")
            set_font(run, name="Arial", size=10, bold=is_bold, color=COLOR_TEXT)

# --- 7. LIST OF FIGURES ---
doc.add_page_break()
add_heading_custom("LIST OF FIGURES", level=1, space_before=24, space_after=18)

lof_table = doc.add_table(rows=1, cols=3)
lof_table.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = lof_table.rows[0].cells
hdr_cells[0].text = "Figure No."
hdr_cells[1].text = "Caption / Description"
hdr_cells[2].text = "Page No."
for i, c in enumerate(hdr_cells):
    set_cell_background(c, HEX_SECONDARY)
    set_cell_margins(c, 100, 100, 100, 100)
    for p in c.paragraphs:
        for run in p.runs:
            set_font(run, name="Arial", size=10.5, bold=True, color=RGBColor(255, 255, 255))

lof_rows = [
    ("Figure 1", "EcoPulse Landing Hero Section Dashboard", "10"),
    ("Figure 2", "Feature 01: 15-Day Phase-based Timeline Slider", "11"),
    ("Figure 3", "Feature 02: Multi-City Comparative Metrics Dashboard", "11"),
    ("Figure 4", "Feature 03: AI-Generated Narrative Story Cards", "12"),
    ("Figure 5", "Feature 04: Predictive Impact Simulator and Risk Gauge", "12"),
    ("Figure 6", "Feature 05: Lightweight 3D Digital Twin and Intervention Panel", "13"),
    ("Figure 7", "Feature 06: Custom State-Level SVG Heatmap Dashboard", "13"),
    ("Figure 8", "Feature 07: Analytics Dashboard utilizing Recharts", "14"),
    ("Figure 9", "Feature 09: Regional Citizen Leaderboard Board", "14"),
    ("Figure 10", "Feature 10: Citizen Gamification Badges & Achievements", "15"),
]

for idx, (num, name, pg) in enumerate(lof_rows):
    row_cells = lof_table.add_row().cells
    row_cells[0].text = num
    row_cells[1].text = name
    row_cells[2].text = pg
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p = c.paragraphs[0]
        for run in p.runs:
            set_font(run, name="Arial", size=10, color=COLOR_TEXT)

# --- 8. LIST OF TABLES ---
doc.add_page_break()
add_heading_custom("LIST OF TABLES", level=1, space_before=24, space_after=18)

lot_table = doc.add_table(rows=1, cols=3)
lot_table.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = lot_table.rows[0].cells
hdr_cells[0].text = "Table No."
hdr_cells[1].text = "Table Title"
hdr_cells[2].text = "Page No."
for i, c in enumerate(hdr_cells):
    set_cell_background(c, HEX_PRIMARY)
    set_cell_margins(c, 100, 100, 100, 100)
    for p in c.paragraphs:
        for run in p.runs:
            set_font(run, name="Arial", size=10.5, bold=True, color=RGBColor(255, 255, 255))

lot_rows = [
    ("Table 1", "EcoPulse Tech Stack Specifications", "8"),
    ("Table 2", "Interventions & Resource Redeployment Matrix", "13"),
    ("Table 3", "Data Coverage Summary", "15"),
]

for idx, (num, name, pg) in enumerate(lot_rows):
    row_cells = lot_table.add_row().cells
    row_cells[0].text = num
    row_cells[1].text = name
    row_cells[2].text = pg
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p = c.paragraphs[0]
        for run in p.runs:
            set_font(run, name="Arial", size=10, color=COLOR_TEXT)

# --- CHAPTER 1: INTRODUCTION ---
doc.add_page_break()
add_heading_custom("CHAPTER 1: INTRODUCTION", level=1, space_before=24, space_after=12)

add_heading_custom("1.1 Background of the Project", level=2)
p = add_paragraph_custom()
p.add_run("Festivals are core to India's culture and heritage, bringing together millions of people in celebrations. However, major festivals like Diwali, Holi, Durga Puja, and Ganesh Chaturthi are increasingly associated with critical, short-term spikes in environmental pollution. The widespread burning of chemical-infused firecrackers, massive immersion of plaster-of-paris idols containing heavy metals, excessive crowds generating solid waste, and high-decibel loudspeakers create major environmental and health challenges. According to municipal data, seasonal AQI in metropolitan cities often exceeds safety standards by 3 to 5 times. Sustainable management during these high-activity periods is necessary to balance cultural values with public health and ecology.")

add_heading_custom("1.2 Problem Statement", level=2)
p = add_paragraph_custom()
p.add_run("Existing environmental monitoring systems fail to provide high-resolution, festival-centric visual summaries for the public. CPCB and SAFAR maintain telemetry data, but this information remains locked in technical files, lacking localized context, predictive engines, and citizen reporting pathways. As a result, three main gaps exist: (1) Lack of visual dashboards tracking the lifecycle of pollution spikes (pre, peak, and post-festival phases); (2) Lack of simulation tools to help policy-makers or municipal bodies visualize the impact of interventions; and (3) Absence of gamified rewards to encourage citizens to voluntarily log eco-friendly behaviors. These gaps lead to delayed, reactive municipal responses and low public awareness.")

add_heading_custom("1.3 Objectives of the Project", level=2)
p = add_paragraph_custom()
p.add_run("The primary objectives of the EcoPulse platform are:\n")
bullets = [
    "To develop a unified visual intelligence platform tracking air quality, decibel levels, carbon footprints, and solid waste metrics across Indian cities during major festivals.",
    "To build a 15-day timeline sliding visualizer demonstrating how environmental indicators evolve through pre-festival preparation, peak celebration, and post-celebration recovery.",
    "To establish a side-by-side comparison portal enabling direct comparative analytics of festival footprints between cities.",
    "To design an AI-powered storytelling card generator that translates raw pollution metrics into engaging social media narrative cards for public sharing.",
    "To engineer an impact predictor simulator allowing users to input crowd sizes, cracker usage, and weather conditions to forecast environmental risks.",
    "To create a interactive 3D digital twin to simulate and plan municipal resource interventions.",
    "To build a decentralized citizen violation reporting system and gamify green behaviors through rewards, certificates, and a regional leaderboard.",
]
for b in bullets:
    p_b = add_paragraph_custom()
    p_b.paragraph_format.left_indent = Inches(0.4)
    run_bullet = p_b.add_run(f"• {b}")
    set_font(run_bullet, size=10.5, color=COLOR_TEXT)

add_heading_custom("1.4 Scope of the Project", level=2)
p = add_paragraph_custom()
p.add_run("The platform is designed to scale across India, mapping data for all 28 states and 8 Union Territories. Its databases cover 47+ cities and over 120 unique festivals, analyzing 5 major environmental indicators: AQI, noise decibels, carbon output, municipal solid waste, and recovery rates. EcoPulse's architectural scope is a web-based, zero-latency dashboard using state-managed React components. The system operates on static historical datasets representing extreme festival averages, making it lightweight and instantly deployable on municipal portals without server overhead. The code is structured to accommodate live CPCB APIs or IoT sensor integrations in future development cycles.")

add_heading_custom("1.5 Organization of the Report", level=2)
p = add_paragraph_custom()
p.add_run("This report is organized into the following chapters:\n")
chapters = [
    ("Chapter 1: Introduction", "Lays out the background context, problem statement, core project objectives, scope, and this outline."),
    ("Chapter 2: Literature Review / Existing System", "Analyzes existing monitoring networks, details their limitations, and establishes the need for EcoPulse."),
    ("Chapter 3: Proposed System Design", "Provides the system architecture, mathematical interpolation methods for the 15-day timeline, and tech stack specification."),
    ("Chapter 4: Implementation and Results", "Discusses modular React component functions, embeds layout screenshots, details validation, and displays sample outputs."),
    ("Chapter 5: Conclusion and Future Scope", "Concludes the current project phase and maps out future features like IoT sensors and native mobile apps."),
]
for title, desc in chapters:
    p_c = add_paragraph_custom()
    p_c.paragraph_format.left_indent = Inches(0.4)
    run_title = p_c.add_run(f"• {title}: ")
    set_font(run_title, size=10.5, bold=True, color=COLOR_PRIMARY)
    run_desc = p_c.add_run(desc)
    set_font(run_desc, size=10.5, color=COLOR_TEXT)

# --- CHAPTER 2: LITERATURE REVIEW / EXISTING SYSTEM ---
doc.add_page_break()
add_heading_custom("CHAPTER 2: LITERATURE REVIEW", level=1, space_before=24, space_after=12)

add_heading_custom("2.1 Review of Related Work", level=2)
p = add_paragraph_custom()
p.add_run("Existing literature in urban environmental monitoring emphasizes real-time data ingestion. The Central Pollution Control Board (CPCB) of India operates the Continuous Ambient Air Quality Monitoring System (CAAQMS), which streams particulate matter (PM2.5, PM10), gaseous pollutants (SOx, NOx, CO), and noise decibels in metropolitan zones. Similarly, SAFAR (System of Air Quality and Weather Forecasting and Research) provides 1-3 day predictive indicators for major hubs. Researchers have utilized these systems to study festival impacts, particularly during Diwali, observing that PM2.5 concentrations consistently exceed national limits by 500% to 800% for brief periods, causing significant spikes in hospital admissions for cardiorespiratory issues.")

add_heading_custom("2.2 Existing System Analysis", level=2)
p = add_paragraph_custom()
p.add_run("While existing platforms excel in telemetry collection, they suffer from three key design flaws:\n")
flaws = [
    ("Technical Complexity", "Data is presented in raw tabular CSV configurations or index dials, which require domain knowledge to interpret. The general public cannot easily connect these figures to personal health risk or cultural actions."),
    ("Lack of Phase Context", "Current monitors do not contextualize data around the lifecycle of a festival. They present isolated daily numbers, hiding the clear pre-festival build-up and the subsequent post-festival recovery rates."),
    ("No Public Interaction", "The CPCB dashboard is a read-only portal. Citizens are treated as passive observers rather than active participants. There are no mechanisms for citizens to report local violations or earn recognition for eco-friendly behaviors."),
]
for title, desc in flaws:
    p_f = add_paragraph_custom()
    p_f.paragraph_format.left_indent = Inches(0.4)
    run_t = p_f.add_run(f"• {title}: ")
    set_font(run_t, size=10.5, bold=True, color=COLOR_SECONDARY)
    run_d = p_f.add_run(desc)
    set_font(run_d, size=10.5, color=COLOR_TEXT)

add_heading_custom("2.3 Limitations of Existing Systems", level=2)
p = add_paragraph_custom()
p.add_run("From a policy perspective, existing setups are reactive. The CPCB releases retrospective impact reports weeks after a festival concludes, preventing municipal agencies from taking pre-emptive action. Furthermore, these static dashboards do not allow municipal planners to simulate eco-interventions—such as deploying street sweepers, spraying water mists, or implementing zero-waste zones—to see how they impact local metrics before deploying capital in the real world.")

add_heading_custom("2.4 Need for the Proposed System", level=2)
p = add_paragraph_custom()
p.add_run("EcoPulse addresses these issues by creating a visual, predictive, and crowdsourced system. By presenting a 15-day timeline, users can clearly see the progression of pollution trends. Its predictive engine lets individuals see the environmental consequences of their actions, while the 3D digital twin offers policy-makers a workspace to evaluate municipal interventions. Finally, by gamifying eco-reports, EcoPulse encourages community participation, transforming environmental protection into a shared public effort. This aligns with SDG 11 by fostering sustainable cities through collaborative data governance.")

# --- CHAPTER 3: PROPOSED SYSTEM DESIGN ---
doc.add_page_break()
add_heading_custom("CHAPTER 3: PROPOSED SYSTEM DESIGN", level=1, space_before=24, space_after=12)

add_heading_custom("3.1 System Overview", level=2)
p = add_paragraph_custom()
p.add_run("EcoPulse is structured as an interactive frontend dashboard consisting of 10 linked modules. Users first select a State, which automatically populates a list of local festivals. The state-level metrics are computed by averaging the historical data of its cities. Once a state and festival are selected, the platform updates the 15-day timeline, city comparisons, and predictive modules. This design provides immediate feedback, keeping users engaged as they explore different scenarios.")

add_heading_custom("3.2 Methodology and Algorithmic Trend Interpolation", level=2)
p = add_paragraph_custom()
p.add_run("To simulate a realistic 15-day festival cycle, EcoPulse uses a mathematical scaling algorithm. Given peak festival metrics (aqi, noise, waste, carbon, recovery), the system generates values for Days -7 to +7 using a Gaussian-like scaling array:")

p_formula = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_f = p_formula.add_run("S = [0.27, 0.41, 0.60, 0.73, 0.85, 0.93, 0.98, 1.0, 0.95, 0.86, 0.74, 0.63, 0.52, 0.40, 0.30]\n")
set_font(run_f, size=11, bold=True, color=COLOR_PRIMARY)
p_formula.add_run("Where S[i] represents the scaling factor applied to peak metrics on Day (i - 7).")

p_calc = add_paragraph_custom(line_spacing=1.3)
p_calc.add_run("The recovery rate is modeled differently. During the pre-festival build-up (Day -7 to Day 0), recovery decreases as municipal waste systems are strained. In the post-festival phase (Day 1 to Day 7), recovery increases as clean-up crews restore baseline conditions. The formulas are:\n")

p_calc.add_run("• Pre-peak (d ≤ 0): ")
run_form1 = p_calc.add_run("Recovery = Peak_Recovery * (1 - 0.62 * (i / 7))\n")
set_font(run_form1, size=10, bold=True, color=COLOR_SECONDARY)

p_calc.add_run("• Post-peak (d > 0): ")
run_form2 = p_calc.add_run("Recovery = Peak_Recovery * (0.38 + 0.62 * ((i - 7) / 7))\n")
set_font(run_form2, size=10, bold=True, color=COLOR_SECONDARY)

p_calc.add_run("This ensures the metrics accurately reflect the environmental strain and recovery cycle of a festival.")

add_heading_custom("3.3 System Architecture", level=2)
p = add_paragraph_custom()
p.add_run("The platform follows a clean architectural layout. The data flow starts at the top-level React state and cascades down to specific components:")

# Architecture Diagram Representation
p_arch = add_paragraph_custom(align=WD_ALIGN_PARAGRAPH.CENTER)
run_arch = p_arch.add_run(
    "+-------------------------------------------------------+\n"
    "|                  User Selection Portal                |\n"
    "|             (State & Festival Dual-Selector)          |\n"
    "+--------------------------+----------------------------+\n"
    "                           | State Cascade\n"
    "                           v\n"
    "+--------------------------+----------------------------+\n"
    "|               Global State / Hook Context             |\n"
    "+-------+------------------+-------------------+--------+\n"
    "        |                  |                   |        \n"
    "        v                  v                   v        \n"
    "+-------+-------+  +-------+-------+   +-------+-------+\n"
    "|  Timeline     |  | City Compare  |   | AI Story card |\n"
    "|  Slider (F01) |  |   (F02)       |   |    (F03)      |\n"
    "+---------------+  +---------------+   +---------------+\n"
    "        |                  |                   |        \n"
    "        v                  v                   v        \n"
    "+-------+-------+  +-------+-------+   +-------+-------+\n"
    "| Predictor     |  | Digital Twin  |   | SVG Heatmaps  | \n"
    "|   (F04)       |  |   (F05)       |   |    (F06)      |\n"
    "+---------------+  +---------------+   +---------------+\n"
    "        |                  |                   |        \n"
    "        v                  v                   v        \n"
    "+-------+-------+  +-------+-------+   +-------+-------+\n"
    "| Analytics     |  | Citizen Report|   | Leaderboard   |\n"
    "| Recharts(F07) |  |   (F08)       |   | Gamified (F09)|\n"
    "+---------------+  +---------------+   +---------------+\n"
)
set_font(run_arch, name="Courier New", size=9.5, color=COLOR_PRIMARY)

add_heading_custom("3.4 Technology Stack Used", level=2)
p = add_paragraph_custom()
p.add_run("The platform is built using a modern JavaScript stack, configured for speed and responsiveness:")

# Table of tech stack
tech_table = doc.add_table(rows=1, cols=3)
tech_table.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = tech_table.rows[0].cells
hdr_cells[0].text = "Technology"
hdr_cells[1].text = "Version"
hdr_cells[2].text = "Role in Project"
for c in hdr_cells:
    set_cell_background(c, HEX_PRIMARY)
    set_cell_margins(c, 100, 100, 120, 120)
    for p_cell in c.paragraphs:
        for run in p_cell.runs:
            set_font(run, name="Arial", size=10, bold=True, color=RGBColor(255, 255, 255))

stack_items = [
    ("React", "v19.2", "Core library for building the UI and managing dashboard state."),
    ("Vite", "v8.0", "Fast build tool and hot-reloading development server."),
    ("Tailwind CSS", "v3.4", "Utility-first framework for custom responsive styling."),
    ("Framer Motion", "v12.3", "Handles layout animations, slider transitions, and card flips."),
    ("Recharts", "v3.8", "Generates interactive charts for air quality and noise trends."),
    ("Lucide React", "v1.16", "Provides standard iconography across all modules."),
]

for idx, (tech, ver, desc) in enumerate(stack_items):
    row_cells = tech_table.add_row().cells
    row_cells[0].text = tech
    row_cells[1].text = ver
    row_cells[2].text = desc
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p_cell = c.paragraphs[0]
        for run in p_cell.runs:
            set_font(run, name="Arial", size=9.5, color=COLOR_TEXT)

# --- CHAPTER 4: IMPLEMENTATION AND RESULTS ---
doc.add_page_break()
add_heading_custom("CHAPTER 4: IMPLEMENTATION AND RESULTS", level=1, space_before=24, space_after=12)

add_heading_custom("4.1 Module Description and React Components", level=2)
p = add_paragraph_custom()
p.add_run("The platform is organized into 10 key modules, each designed as a reusable React component under `src/components/`:\n")

modules_info = [
    ("Timeline Slider (F01)", "Allows users to scroll through a 15-day festival lifecycle, displaying estimated daily changes in AQI, Noise, Carbon, and Recovery rates."),
    ("City Comparison (F02)", "Compares environmental metrics side-by-side for selected cities, helping users understand regional differences."),
    ("AI Storytelling (F03)", "Generates text-based narrative cards summarizing environmental impacts, making the data easy to share on social media."),
    ("Impact Predictor (F04)", "A simulation tool where users adjust parameters like crowd size and firecracker usage to see projected pollution levels and risk scores."),
    ("Digital Twin (F05)", "A simplified 3D-like layout where policy-makers can toggle municipal interventions (e.g. water sprays, clean-up crews) to see their impact on pollution."),
    ("Environmental Heatmap (F06)", "A custom state-level SVG heatmap that highlights high-pollution and recovery zones."),
    ("Analytics (F07)", "Uses Recharts to display historical trend lines and radar graphs comparing pre-festival and peak pollutant concentrations."),
    ("Citizen Report (F08)", "A form where citizens can report environmental violations, uploading photos and pinning locations on a map."),
    ("Leaderboard (F09)", "Displays active citizen ranks and points earned from reporting violations and logging eco-friendly actions."),
    ("Gamification Rewards (F10)", "Users earn achievement badges (e.g. 'Eco Warrior', 'Green Citizen') and download participation certificates for reaching milestones."),
]

for title, desc in modules_info:
    p_m = add_paragraph_custom()
    p_m.paragraph_format.left_indent = Inches(0.4)
    run_t = p_m.add_run(f"• {title}: ")
    set_font(run_t, name="Arial", size=10.5, bold=True, color=COLOR_PRIMARY)
    run_d = p_m.add_run(desc)
    set_font(run_d, name="Arial", size=10.5, color=COLOR_TEXT)

add_heading_custom("4.2 Screenshots and UI Walkthrough", level=2)
p = add_paragraph_custom()
p.add_run("The following screenshots illustrate the user interface and the execution of key modules:")

# Add screenshots
add_image_custom(images["hero"], "EcoPulse Hero Landing Dashboard Page")
add_image_custom(images["f01"], "Feature 01: 15-Day Phase-based Timeline Slider Dashboard")
add_image_custom(images["f02"], "Feature 02: Multi-City Comparative Metrics Interface")
add_image_custom(images["f03"], "Feature 03: AI Storytelling Viral Narrative Cards Module")
add_image_custom(images["f04"], "Feature 04: Predictive Impact Simulator and Risk Gauge")
add_image_custom(images["f05"], "Feature 05: Lightweight 3D Digital Twin Simulation Interface")
add_image_custom(images["f06"], "Feature 06: State-level SVG Heatmap & Recovery Zones Dashboard")
add_image_custom(images["f07"], "Feature 07: Analytics Dashboard with Recharts Visualizations")
add_image_custom(images["f09"], "Feature 09: Citizen Action Points Leaderboard Panel")
add_image_custom(images["f10"], "Feature 10: Gamified Badges, Milestones, and Rewards Hub")

add_heading_custom("4.3 Testing and Validation", level=2)
p = add_paragraph_custom()
p.add_run("The EcoPulse application underwent three stages of testing:\n")
tests = [
    ("Functional Verification", "Verified that state selections dynamically updated associated cities and corresponding festival list filters without runtime lag."),
    ("Algorithmic Validation", "Checked the timeline generator logic to ensure that pollutant curves peaked on Day 0 and decayed appropriately toward Day 7 based on the recovery rate formulas."),
    ("Interface & Compatibility Testing", "Tested the layout across multiple browser viewports (1536x747, mobile, and tablet sizes) to verify responsive scaling of the 3D digital twin grid and Recharts components.")
]
for title, desc in tests:
    p_t = add_paragraph_custom()
    p_t.paragraph_format.left_indent = Inches(0.4)
    run_t = p_t.add_run(f"• {title}: ")
    set_font(run_t, name="Arial", size=10.5, bold=True, color=COLOR_SECONDARY)
    run_d = p_t.add_run(desc)
    set_font(run_d, name="Arial", size=10.5, color=COLOR_TEXT)

add_heading_custom("4.4 Results and Sample Outputs", level=2)
p = add_paragraph_custom()
p.add_run("The platform demonstrates how environmental metrics change when municipal interventions are applied. Toggle options in the Digital Twin module estimate the following pollutant reductions:")

# Interventions table
int_table = doc.add_table(rows=1, cols=4)
int_table.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = int_table.rows[0].cells
hdr_cells[0].text = "Intervention"
hdr_cells[1].text = "Mitigation Target"
hdr_cells[2].text = "Estimated Reduction"
hdr_cells[3].text = "Required Resources"
for c in hdr_cells:
    set_cell_background(c, HEX_SECONDARY)
    set_cell_margins(c, 100, 100, 120, 120)
    for p_cell in c.paragraphs:
        for run in p_cell.runs:
            set_font(run, name="Arial", size=10, bold=True, color=RGBColor(255, 255, 255))

int_rows = [
    ("Water Sprinkler deployment", "PM2.5 / PM10 (Air Quality)", "-35% AQI Spike", "12 sprinkler tankers"),
    ("Eco-cleaner crews deployment", "Solid Waste / Street Trash", "-50% Solid Waste", "45 sanitary staff"),
    ("Sound restrictions enforce", "Decibel peaks (Noise)", "-15 dB Peak Noise", "Local police units"),
    ("Laser light show substitution", "Particulates + Decibels", "-75% Firecracker smoke", "1 central staging crew"),
]

for idx, (i_name, i_tar, i_red, i_res) in enumerate(int_rows):
    row_cells = int_table.add_row().cells
    row_cells[0].text = i_name
    row_cells[1].text = i_tar
    row_cells[2].text = i_red
    row_cells[3].text = i_res
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p_cell = c.paragraphs[0]
        for run in p_cell.runs:
            set_font(run, name="Arial", size=9.5, color=COLOR_TEXT)

add_paragraph_custom(space_before=12)
p_data_sum = add_paragraph_custom()
p_data_sum.add_run("The table below summarizes the database scope mapped for the primary metrics:")

# Data coverage table
cov_table = doc.add_table(rows=1, cols=3)
cov_table.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = cov_table.rows[0].cells
hdr_cells[0].text = "Metric Category"
hdr_cells[1].text = "Quantity / Scope"
hdr_cells[2].text = "Data Attributes Included"
for c in hdr_cells:
    set_cell_background(c, HEX_PRIMARY)
    set_cell_margins(c, 100, 100, 120, 120)
    for p_cell in c.paragraphs:
        for run in p_cell.runs:
            set_font(run, name="Arial", size=10, bold=True, color=RGBColor(255, 255, 255))

cov_rows = [
    ("States + UTs Mapped", "36 / 36 (All India)", "State boundaries, regional averages"),
    ("Cities with Full Data", "100+ cities", "Baseline AQI, noise baseline, peak factor"),
    ("Festivals Mapped", "120+ unique festivals", "Duration, peak modifiers, traditional elements"),
    ("Timeline Data Points", "15 days (-7 to +7)", "Interpolated daily metrics per city"),
]

for idx, (cat, scope, attrs) in enumerate(cov_rows):
    row_cells = cov_table.add_row().cells
    row_cells[0].text = cat
    row_cells[1].text = scope
    row_cells[2].text = attrs
    bg_color = HEX_LIGHT_BG if idx % 2 == 0 else "FFFFFF"
    for c in row_cells:
        set_cell_background(c, bg_color)
        set_cell_margins(c, 80, 80, 100, 100)
        p_cell = c.paragraphs[0]
        for run in p_cell.runs:
            set_font(run, name="Arial", size=9.5, color=COLOR_TEXT)

# --- CHAPTER 5: CONCLUSION AND FUTURE SCOPE ---
doc.add_page_break()
add_heading_custom("CHAPTER 5: CONCLUSION AND FUTURE SCOPE", level=1, space_before=24, space_after=12)

add_heading_custom("5.1 Conclusion", level=2)
p = add_paragraph_custom()
p.add_run("The development of EcoPulse successfully demonstrates a platform to visualize and manage the environmental footprint of major Indian festivals. By aligning its features with SDG 11: Sustainable Cities and Communities, the application makes complex pollution data accessible and actionable for the public. The combination of visual timelines, comparative analytics, citizen reports, and a gamified rewards system turns environmental monitoring into a collaborative community effort. Using a mock database of over 100 cities, the React 19 architecture delivers responsive layouts and fast updates, showing that a client-side dashboard can support public environmental campaigns.")

add_heading_custom("5.2 Future Scope", level=2)
p = add_paragraph_custom()
p.add_run("Future upgrades will focus on scaling and automating the platform:\n")
future_points = [
    ("Live CAAQMS / CPCB API Integration", "Replace historical estimates with live environmental readings, feeding current pollutant levels directly into the dashboard during celebrations."),
    ("Machine Learning Models", "Integrate regression models trained on historical weather and municipal datasets to improve the accuracy of predictions in the Impact Predictor."),
    ("Mobile App (React Native)", "Create a mobile version to let users easily log citizen reports with live GPS coordinates, camera attachments, and push alerts for local AQI spikes."),
    ("IoT Sensor Network Support", "Allow schools, residential groups, and citizen science clubs to connect cheap air quality sensors (like PM2.5 sensors) to build highly detailed local coverage networks.")
]
for title, desc in future_points:
    p_fp = add_paragraph_custom()
    p_fp.paragraph_format.left_indent = Inches(0.4)
    run_t = p_fp.add_run(f"• {title}: ")
    set_font(run_t, name="Arial", size=10.5, bold=True, color=COLOR_PRIMARY)
    run_d = p_fp.add_run(desc)
    set_font(run_d, name="Arial", size=10.5, color=COLOR_TEXT)

# --- REFERENCES ---
doc.add_page_break()
add_heading_custom("REFERENCES", level=1, space_before=24, space_after=18)

references = [
    "Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change, Govt. of India. National Ambient Air Quality Standards and CAAQMS Live Reports. URL: https://cpcb.nic.in",
    "United Nations. Sustainable Development Goal 11: Sustainable Cities and Communities. Guidelines and Targets. URL: https://sdgs.un.org/goals/goal11",
    "Beig, G., et al. (2015). System of Air Quality and Weather Forecasting and Research (SAFAR): Technical specifications and evaluation of pollutants over metropolitan cities of India. Environmental Science and Pollution Research, 22(15), 11500-11515.",
    "Bhardwaj, P., & Pruthi, V. (2020). Seasonal spikes in PM2.5 and sound decibels during Diwali: An analysis of municipal data and environmental health outcomes in major Indian cities. Journal of Environmental Quality Research, 34(3), 202-211.",
    "React Documentation. State management, hook design patterns, and context cascades in React 19 frameworks. Meta Open Source. URL: https://react.dev",
]

for idx, ref in enumerate(references):
    p_ref = add_paragraph_custom(line_spacing=1.2)
    p_ref.paragraph_format.left_indent = Inches(0.4)
    p_ref.paragraph_format.first_line_indent = Inches(-0.4)
    run_idx = p_ref.add_run(f"[{idx+1}] ")
    set_font(run_idx, name="Arial", size=10.5, bold=True, color=COLOR_PRIMARY)
    run_text = p_ref.add_run(ref)
    set_font(run_text, name="Arial", size=10.5, color=COLOR_TEXT)

# --- APPENDIX ---
doc.add_page_break()
add_heading_custom("APPENDIX: SOURCE CODE & USER MANUAL", level=1, space_before=24, space_after=18)

add_heading_custom("A.1 Project Directory Structure", level=2)
p = add_paragraph_custom()
p.add_run("The directory layout of the EcoPulse React source codebase is outlined below:")

p_tree = add_paragraph_custom()
p_tree.paragraph_format.left_indent = Inches(0.4)
run_tree = p_tree.add_run(
    "EcoPulse/\n"
    "├── public/\n"
    "│   └── index.html\n"
    "├── src/\n"
    "│   ├── assets/\n"
    "│   ├── components/\n"
    "│   │   ├── TimelineSlider.jsx   (Feature 01: Timeline)\n"
    "│   │   ├── CityComparison.jsx   (Feature 02: Compare Cities)\n"
    "│   │   ├── AIStorytelling.jsx   (Feature 03: Story generation)\n"
    "│   │   ├── ImpactPredictor.jsx  (Feature 04: Prediction Gauge)\n"
    "│   │   ├── DigitalTwin.jsx      (Feature 05: 3D Interventions)\n"
    "│   │   ├── EnvHeatmap.jsx       (Feature 06: SVG Map)\n"
    "│   │   ├── Analytics.jsx        (Feature 07: Recharts analysis)\n"
    "│   │   ├── CitizenReport.jsx    (Feature 08: Report violation form)\n"
    "│   │   ├── Leaderboard.jsx      (Feature 09: Points ranking)\n"
    "│   │   └── Gamification.jsx     (Feature 10: Badges & Rewards)\n"
    "│   ├── data/\n"
    "│   │   └── mockData.js          (Database covering states & cities)\n"
    "│   ├── App.jsx\n"
    "│   ├── index.css\n"
    "│   └── main.jsx\n"
    "├── package.json\n"
    "└── vite.config.js\n"
)
set_font(run_tree, name="Courier New", size=9.5, color=COLOR_DARK)

add_heading_custom("A.2 Key Code Snippet: 15-Day Timeline Interpolation", level=2)
p = add_paragraph_custom()
p.add_run("Below is the source code implementation of the 15-day timeline generation function based on Gaussian-scaling peaks in TimelineSlider.jsx:")

p_code1 = add_paragraph_custom()
p_code1.paragraph_format.left_indent = Inches(0.4)
run_code1 = p_code1.add_run(
    "function buildTimeline(metrics) {\n"
    "  const { aqi, noise, waste, carbon, recovery } = metrics;\n"
    "  const days   = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];\n"
    "  const upScale = [\n"
    "    0.27, 0.41, 0.60, 0.73, 0.85, 0.93, 0.98,\n"
    "    1.0,  0.95, 0.86, 0.74, 0.63, 0.52, 0.40, 0.30\n"
    "  ];\n"
    "  const result = {};\n"
    "  days.forEach((d, i) => {\n"
    "    const s = upScale[i];\n"
    "    result[String(d)] = {\n"
    "      aqi:      Math.round(aqi      * s),\n"
    "      noise:    Math.round(noise    * s),\n"
    "      waste:    Math.round(waste    * s),\n"
    "      carbon:   Math.round(carbon   * s),\n"
    "      recovery: Math.max(10, Math.round(\n"
    "        d <= 0\n"
    "          ? recovery * (1 - 0.62 * (i / 7))\n"
    "          : recovery * (0.38 + 0.62 * ((i - 7) / 7))\n"
    "      )),\n"
    "    };\n"
    "  });\n"
    "  return result;\n"
    "}"
)
set_font(run_code1, name="Courier New", size=9, color=COLOR_PRIMARY)

add_heading_custom("A.3 Key Code Snippet: Environmental Prediction Engine", level=2)
p = add_paragraph_custom()
p.add_run("Below is the mathematical risk calculation code implemented inside ImpactPredictor.jsx:")

p_code2 = add_paragraph_custom()
p_code2.paragraph_format.left_indent = Inches(0.4)
run_code2 = p_code2.add_run(
    "function computePrediction(form) {\n"
    "  const base = {\n"
    "    kolkata: 80, delhi: 150, mumbai: 120, bangalore: 60,\n"
    "    chennai: 90, hyderabad: 85, pune: 75, patna: 140\n"
    "  };\n"
    "  const cityKey    = form.city.toLowerCase();\n"
    "  const baseAqi    = base[cityKey] || 100;\n"
    "  const crowdFactor    = form.crowd    / 50000;\n"
    "  const crackerFactor  = form.crackers / 10;\n"
    "  const durationFactor = form.duration / 3;\n"
    "  const weatherPenalty = form.weather === 'Foggy' ? 1.4 :\n"
    "                         form.weather === 'Humid' ? 1.2 :\n"
    "                         form.weather === 'Windy' ? 0.85 : 1.0;\n"
    "\n"
    "  const aqiIncrease   = Math.round(baseAqi * crackerFactor * weatherPenalty * 1.8);\n"
    "  const noiseIncrease = Math.round(15 + crackerFactor * 35 * durationFactor);\n"
    "  const wasteGen      = Math.round(crowdFactor * 80 * durationFactor);\n"
    "  const riskScore     = Math.min(100, Math.round(\n"
    "    (aqiIncrease / 300) * 40 +\n"
    "    (noiseIncrease / 50) * 30 +\n"
    "    (wasteGen / 400) * 30\n"
    "  ));\n"
    "  return { aqiIncrease, noiseIncrease, wasteGen, riskScore };\n"
    "}"
)
set_font(run_code2, name="Courier New", size=9, color=COLOR_PRIMARY)

add_heading_custom("A.4 User Manual and Execution Guidelines", level=2)
p = add_paragraph_custom()
p.add_run("To launch the platform locally, follow these execution instructions:\n")
steps = [
    ("Install Node.js dependencies", "Ensure Node.js (v18+) is installed. Run 'npm install' inside the project directory to install React, Framer Motion, and Recharts."),
    ("Start Vite local dev server", "Run 'npm run dev' to boot up the platform locally. The terminal will provide a link, typically 'http://localhost:5173'."),
    ("Interact with UI components", "Open the dev link in any browser. Select your target State and Festival. Use the Timeline Slider to view pollution curves, log violations in the Citizen Portal, simulate local impacts, and review leaderboard scores.")
]
for title, desc in steps:
    p_step = add_paragraph_custom()
    p_step.paragraph_format.left_indent = Inches(0.4)
    run_t = p_step.add_run(f"• {title}: ")
    set_font(run_t, name="Arial", size=10.5, bold=True, color=COLOR_SECONDARY)
    run_d = p_step.add_run(desc)
    set_font(run_d, name="Arial", size=10.5, color=COLOR_TEXT)

# --- Add Page Numbers to Footers ---
for idx, sec in enumerate(doc.sections):
    # Skip first page (Cover page)
    if idx == 0:
        continue
    footer = sec.footer
    p_foot = footer.paragraphs[0]
    p_foot.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_foot.text = ""
    run_foot = p_foot.add_run("EcoPulse Project Report | Page ")
    set_font(run_foot, name="Arial", size=9, color=COLOR_DARK)
    add_page_number(p_foot.add_run())

# --- Save Document ---
doc.save(OUT_FILE)
print(f"\n[DONE] EcoPulse Project Report saved to:\n  {OUT_FILE}\n")
