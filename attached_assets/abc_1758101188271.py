import pandas as pd
import json

INPUT_FILE  = "Copy of Mau_CT tinh luong.xlsx"
OUTPUT_FILE = "salary1.json"

# ------------------------------------------------
# 1) Hàm chuyển 1 dòng ➜ dict (đã chuẩn hoá tên cột)
# ------------------------------------------------
def compute_row(row):
    stt   = row["STT"]
    no    = row["No."]
    name  = row["Name"]

    salary        = row["Salary"]
    bonus         = row["Bonus"]
    allow_tax     = row["Allowance tính thuế"]
    ot15, ot20, ot30 = row["OT ( 1.5 % )"], row["OT( 2.0%)"], row["OT( 3.0%)"]
    dependants    = row["Dependants"]
    advance       = row.get("Trừ Adv", 0)

    personal_relief  = row["Personal relief"]
    dependent_relief = row["Dependent relief"]

    return {
        "STT":                stt,
        "No.":                no,
        "Name":               name,
        "Salary":             salary,
        "Bonus":              bonus,
        "Allowance tính thuế": allow_tax,
        "OT ( 1.5 % )":       ot15,
        "OT( 2.0%)":          ot20,
        "OT( 3.0%)":          ot30,
        "Dependants":         dependants,
        "Trừ Adv":            advance,
        "Personal relief":    personal_relief,
        "Dependent relief":   dependent_relief
    }

# ------------------------------------------------
# 2) Đọc Excel ➜ chuẩn hoá tên cột ➜ ghi JSON
# ------------------------------------------------
df = pd.read_excel(INPUT_FILE)

# Chuẩn hoá tiêu đề: gộp mọi ký tự trắng liên tiếp thành 1 khoảng trắng, bỏ khoảng trắng đầu/cuối
df.columns = (
    df.columns.astype(str)
              .str.replace(r"\s+", " ", regex=True)
              .str.strip()
)

# Tạo list[dict] – mỗi dict là dữ liệu của 1 hàng
records = [compute_row(row) for _, row in df.iterrows()]

# Ghi ra 1 file JSON duy nhất
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

print(f"Đã xuất {len(records)} bản ghi vào {OUTPUT_FILE}")
