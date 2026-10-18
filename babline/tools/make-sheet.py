# نطلعوا جدول Excel من data/services.csv باش نعبّوه بسهولة (ولا نرفعوه لـGoogle Sheets).
# فيه قوائم منسدلة للقسم والنوع و«رسمي»، وتعليمات في الورقة الثانية.
# لما نكملوا التعبئة: نحفظوه CSV (UTF-8) بنفس اسم data/services.csv، والموقع ياخذ منه طول.
# التشغيل من فولدر babline:  python3 tools/make-sheet.py

import csv
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
SRC = os.path.join(ROOT, "data", "services.csv")
OUT = os.path.join(ROOT, "data", "babline-sheet.xlsx")

# نفس الأقسام اللي في app.js
CATEGORIES = ["gov", "money", "telecom", "energy", "education", "health", "travel", "shopping", "food", "jobs", "news"]
CATEGORY_AR = ["خدمات حكومية", "مصارف ودفع", "اتصالات وإنترنت", "كهرباء ونفط", "تعليم", "صحة", "سفر ومواصلات", "تسوق", "أكل وتوصيل", "شغل", "أخبار"]

HELP = {
    "id": "اسم قصير بالإنجليزي من غير مسافات (مثال: libyana). ما يتكررش.",
    "name": "الاسم زي ما يعرفوه الناس",
    "category": "القسم: اختار من القائمة",
    "type": "website = موقع، app = تطبيق، both = الاثنين",
    "description": "سطر واحد: شن تقدر تدير بيه",
    "website": "رابط الموقع كامل بـ https://",
    "android": "رابط Google Play",
    "ios": "رابط App Store",
    "official": "نعم = جهة حكومية أو شركة كبيرة وتأكدنا من الرابط من مصدرها",
    "verified_on": "تاريخ آخر مرة فتحنا فيها الرابط وتأكدنا (مثال: 2026-10-20). لو فاضي، ما يطلعش للزوار",
    "source": "منين تأكدنا: صفحتهم الموثقة، إعلان رسمي، إلخ",
    "notes": "ملاحظات لينا، ما تطلعش في الموقع",
}

with open(SRC, encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
cols = list(HELP.keys())

wb = Workbook()
ws = wb.active
ws.title = "services"
ws.sheet_view.rightToLeft = True
ws.append(cols)
for r in rows:
    ws.append([r.get(c, "") for c in cols])

head = PatternFill("solid", fgColor="0E4D4A")
for cell in ws[1]:
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head
widths = {"id": 14, "name": 30, "category": 12, "type": 10, "description": 44, "website": 32,
          "android": 28, "ios": 28, "official": 9, "verified_on": 14, "source": 28, "notes": 34}
for i, c in enumerate(cols, start=1):
    ws.column_dimensions[ws.cell(1, i).column_letter].width = widths[c]
ws.freeze_panes = "B2"

def dropdown(col, values):
    letter = ws.cell(1, cols.index(col) + 1).column_letter
    dv = DataValidation(type="list", formula1='"' + ",".join(values) + '"', allow_blank=True)
    dv.add(f"{letter}2:{letter}1000")
    ws.add_data_validation(dv)

dropdown("category", CATEGORIES)
dropdown("type", ["website", "app", "both"])
dropdown("official", ["نعم", "لا"])

# الورقة الثانية: شرح كل عمود، والأقسام
h = wb.create_sheet("شرح")
h.sheet_view.rightToLeft = True
h.append(["العمود", "شن نكتبوا فيه"])
for c in cols:
    h.append([c, HELP[c]])
h.append([])
h.append(["القسم (category)", "معناه"])
for k, ar in zip(CATEGORIES, CATEGORY_AR):
    h.append([k, ar])
for cell in h[1]:
    cell.font = Font(bold=True)
h.column_dimensions["A"].width = 18
h.column_dimensions["B"].width = 80
for row in h.iter_rows():
    for cell in row:
        cell.alignment = Alignment(wrap_text=True, vertical="top")

wb.save(OUT)
print("done:", os.path.normpath(OUT), len(rows), "rows")
