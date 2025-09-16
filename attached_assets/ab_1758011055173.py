import pandas as pd
import json
import math

# ----------------------------
# Thay đường dẫn theo nhu cầu
# ----------------------------
INPUT_FILE  = "Copy of Mau_CT tinh luong.xlsx"
OUTPUT_FILE = "salary.json"

# ============================
# 1. Hàm chuyển 1 dòng Excel ⟶ dict
# ============================
def compute_row(row,
                personal_relief=11_000_000,      # Giảm trừ bản thân
                dependent_relief_rate=4_400_000   # Giảm trừ người phụ thuộc /người
               ):
    # --- Cột gốc (đọc từ file) -----------------
    salary        = row['Salary']
    bonus         = row['Bonus']
    allow_tax     = row['Allowance tính thuế']
    ot15, ot20, ot30 = row['OT ( 1.5 % )'], row['OT( 2.0%)'], row['OT( 3.0%)']
    dependants    = row['Dependants']
    advance       = row.get('Trừ Adv', 0)

    # --- Chuyển công thức Excel thành Python ----
    aug_salary          = salary / 21 * 20                          # =D/21*20
    ot_pay_pit          = math.floor((aug_salary/22/8)*(ot15+ot20+ot30))  # =ROUNDDOWN(...)
    total_salary        = round(aug_salary + bonus + allow_tax + ot_pay_pit)  # =ROUND(...)
    dep_relief          = dependent_relief_rate * dependants        # =4400000*J
    ins_emp             = salary * 0.105                            # =D*10.5%
    union_fee           = min(salary*0.005, 234_000)                # =IF(D*0.5%>234k...)
    coeff               = ot15*0.5 + ot20 + ot30*2                  # =W*0.5+X+Y*2
    ot_none_pit         = round(aug_salary/22/8 * coeff)            # =ROUND(E/22/8*V)
    taxable_income      = max(0, total_salary - (ins_emp + personal_relief + dep_relief))  # =MAX(0,I-N)

    # Thuế TNCN luỹ tiến nhanh (theo bảng thuế VN)
    brackets = [
        (5_000_000,   0.05,       0),
        (10_000_000,  0.10,  250_000),
        (18_000_000,  0.15,  750_000),
        (32_000_000,  0.20,1_650_000),
        (52_000_000,  0.25,3_250_000),
        (80_000_000,  0.30,5_850_000),
        (float('inf'),0.35,9_850_000),
    ]
    for limit, rate, deduction in brackets:
        if taxable_income <= limit:
            pit = taxable_income*rate - deduction
            break
    personal_income_tax = round(max(pit, 0))

    net_income = round(
        total_salary
        - personal_income_tax
        - ins_emp
        - union_fee
        + ot_none_pit
        - advance
    )

    total_ot_hours = ot15 + ot20 + ot30

    # --- Ghép kết quả vào dict xuất ra ------------
    result = row.to_dict()                               # giữ lại các cột gốc
    result.update({                                     # ghi đè / thêm các cột tính
        "Aug's salary":                     round(aug_salary),
        "Over time Pay PIT":                ot_pay_pit,
        "Total Salary":                     total_salary,
        "Personal relief":                  personal_relief,
        "Dependent relief":                 dep_relief,
        "Assessable income":                taxable_income,
        "Personal Income tax":              personal_income_tax,
        "Insurance contribution - Employee pay (10.5%)": ins_emp,
        "Đoàn phí":                         union_fee,
        "Over time none pay PIT":           ot_none_pit,
        "He so":                            coeff,
        "Total OT hours":                   total_ot_hours,
        "Total Net Income":                 net_income
    })
    return result

# ============================
# 2. Đọc file & xử lý toàn bộ
# ============================
df = pd.read_excel(INPUT_FILE)
df.columns = df.columns.str.strip()           # loại bỏ dấu cách / xuống dòng thừa

records = df.apply(compute_row, axis=1).tolist()

# ============================
# 3. Ghi JSON
# ============================
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

print(f"Đã xuất {len(records)} bản ghi vào {OUTPUT_FILE}")
