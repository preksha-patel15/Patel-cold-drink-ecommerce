filepath = r"c:\patel_colddrinks\frontend\src\pages\ShopkeeperDashboard.jsx"
lines = open(filepath, "r", encoding="utf-8").readlines()
import re
for i, l in enumerate(lines):
    if ("tab" in l.lower() or "active" in l.lower() or "settings" in l.lower()) and ("button" in l or "onClick" in l or "state" in l or "===" in l):
        print(f"Line {i+1}: {l.strip()}")
