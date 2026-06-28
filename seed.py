#!/usr/bin/env python3
"""
Run this once to seed the canteen_data.json file.
The Flask app seeds itself on first run too, but this
lets you reset data to defaults at any time.

Usage:  python seed.py
"""
import json, os, hashlib

DATA_FILE = 'data/canteen_data.json'
os.makedirs('data', exist_ok=True)

data = {
    "menu": [
        {"id":"1","name":"Ackee & Saltfish","category":"Breakfast","price":650.00,"description":"Jamaica's national dish served with roasted breadfruit","available":True,"image":"🍳"},
        {"id":"2","name":"Callaloo & Saltfish","category":"Breakfast","price":550.00,"description":"Steamed callaloo with saltfish and hard dough bread","available":True,"image":"🥬"},
        {"id":"3","name":"Liver & Onions","category":"Breakfast","price":500.00,"description":"Seasoned liver with caramelised onions and dumplings","available":True,"image":"🥩"},
        {"id":"4","name":"Brown Stew Chicken","category":"Lunch","price":800.00,"description":"Slow-cooked chicken in rich brown gravy with rice & peas","available":True,"image":"🍗"},
        {"id":"5","name":"Curry Goat","category":"Lunch","price":950.00,"description":"Tender goat meat in aromatic curry sauce with white rice","available":True,"image":"🍛"},
        {"id":"6","name":"Oxtail Stew","category":"Lunch","price":1100.00,"description":"Slow-braised oxtail with butter beans and rice & peas","available":False,"image":"🫕"},
        {"id":"7","name":"Jerk Chicken","category":"Lunch","price":850.00,"description":"Authentic jerk-seasoned chicken with festival and coleslaw","available":True,"image":"🔥"},
        {"id":"8","name":"Steamed Fish","category":"Lunch","price":900.00,"description":"Whole steamed fish with okra, carrots and dumplings","available":True,"image":"🐟"},
        {"id":"9","name":"Vegetable Roti","category":"Lunch","price":600.00,"description":"Flaky roti filled with seasoned mixed vegetables and channa","available":True,"image":"🫓"},
        {"id":"10","name":"Sorrel Drink","category":"Beverages","price":200.00,"description":"Refreshing hibiscus sorrel with ginger and spices","available":True,"image":"🍹"},
        {"id":"11","name":"Coconut Water","category":"Beverages","price":150.00,"description":"Fresh natural coconut water","available":True,"image":"🥥"},
        {"id":"12","name":"Ginger Beer","category":"Beverages","price":180.00,"description":"Spicy homemade ginger beer","available":True,"image":"🫚"},
        {"id":"13","name":"Rum Cake","category":"Desserts","price":350.00,"description":"Moist Jamaican rum cake with dried fruits","available":True,"image":"🎂"},
        {"id":"14","name":"Bread Pudding","category":"Desserts","price":280.00,"description":"Classic bread pudding with vanilla sauce","available":True,"image":"🍮"},
    ],
    "orders": [],
    "opening_hours": {
        "Monday":    {"open":"07:00","close":"17:00","closed":False},
        "Tuesday":   {"open":"07:00","close":"17:00","closed":False},
        "Wednesday": {"open":"07:00","close":"17:00","closed":False},
        "Thursday":  {"open":"07:00","close":"17:00","closed":False},
        "Friday":    {"open":"07:00","close":"17:00","closed":False},
        "Saturday":  {"open":"08:00","close":"14:00","closed":False},
        "Sunday":    {"open":"00:00","close":"00:00","closed":True},
    },
    "staff": [
        {"username":"admin","password":hashlib.sha256("admin123".encode()).hexdigest(),"role":"admin"},
        {"username":"staff1","password":hashlib.sha256("staff123".encode()).hexdigest(),"role":"staff"},
    ],
    "favorites": []
}

with open(DATA_FILE, 'w') as f:
    json.dump(data, f, indent=2)

print(f"✅  Seeded {len(data['menu'])} menu items → {DATA_FILE}")
print("   Staff logins:  admin / admin123   |   staff1 / staff123")
