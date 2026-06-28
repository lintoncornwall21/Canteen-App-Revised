from flask import Flask, render_template, request, jsonify, session
import json
import os
import uuid
from datetime import datetime, timedelta
import hashlib

# Use absolute paths so the app works regardless of launch directory (fixes macOS issue)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, 'data', 'canteen_data.json')

app = Flask(__name__, template_folder=os.path.join(BASE_DIR, 'templates'))
app.secret_key = 'social_welfare_canteen_secret_2024'

# ─── Data helpers ─────────────────────────────────────────────────────────────

def load_data():
    if not os.path.exists(DATA_FILE):
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        save_data(get_default_data())
    with open(DATA_FILE, 'r') as f:
        return json.load(f)

def save_data(data):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2, default=str)

def get_default_data():
    return {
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

# Seed on startup if data file is missing
load_data()

# ─── Page routes ──────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu')
def menu_page():
    return render_template('menu.html')

@app.route('/order')
def order_page():
    return render_template('order.html')

@app.route('/refund')
def refund_page():
    return render_template('refund.html')

@app.route('/track')
def track_page():
    return render_template('track.html')

@app.route('/staff/login')
def staff_login_page():
    return render_template('staff_login.html')

@app.route('/staff/dashboard')
def staff_dashboard():
    return render_template('staff_dashboard.html')

# ─── API: Menu ─────────────────────────────────────────────────────────────────

@app.route('/api/menu', methods=['GET'])
def get_menu():
    data = load_data()
    category = request.args.get('category')
    items = data['menu']
    if category and category != 'All':
        items = [i for i in items if i['category'] == category]
    return jsonify(items)

@app.route('/api/menu', methods=['POST'])
def add_menu_item():
    if not session.get('staff_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    data = load_data()
    item = request.get_json()
    item['id'] = str(uuid.uuid4())[:8]
    item['available'] = item.get('available', True)
    data['menu'].append(item)
    save_data(data)
    return jsonify({'success': True, 'item': item})

@app.route('/api/menu/<item_id>', methods=['PUT'])
def update_menu_item(item_id):
    if not session.get('staff_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    data = load_data()
    updates = request.get_json()
    for item in data['menu']:
        if item['id'] == item_id:
            item.update(updates)
            save_data(data)
            return jsonify({'success': True, 'item': item})
    return jsonify({'error': 'Item not found'}), 404

@app.route('/api/menu/<item_id>', methods=['DELETE'])
def delete_menu_item(item_id):
    if not session.get('staff_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    data = load_data()
    data['menu'] = [i for i in data['menu'] if i['id'] != item_id]
    save_data(data)
    return jsonify({'success': True})

# ─── API: Opening Hours ────────────────────────────────────────────────────────

@app.route('/api/hours', methods=['GET'])
def get_hours():
    data = load_data()
    return jsonify(data['opening_hours'])

@app.route('/api/hours', methods=['PUT'])
def update_hours():
    if not session.get('staff_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    data = load_data()
    data['opening_hours'] = request.get_json()
    save_data(data)
    return jsonify({'success': True})

# ─── API: Orders ───────────────────────────────────────────────────────────────

@app.route('/api/orders', methods=['POST'])
def place_order():
    data = load_data()
    order_data = request.get_json()
    receipt_number = 'SW' + datetime.now().strftime('%Y%m%d') + str(uuid.uuid4())[:6].upper()
    order = {
        'id': str(uuid.uuid4()),
        'receipt_number': receipt_number,
        'items': order_data['items'],
        'total': order_data['total'],
        'customer_name': order_data.get('customer_name', 'Guest'),
        'customer_email': order_data.get('customer_email', ''),
        'order_type': order_data.get('order_type', 'pickup'),
        'delivery_address': order_data.get('delivery_address', ''),
        'delivery_phone': order_data.get('delivery_phone', ''),
        'payment_method': order_data.get('payment_method', 'cash'),
        'customization': order_data.get('customization', ''),
        'status': 'confirmed',
        'timestamp': datetime.now().isoformat(),
        'cancellable_until': (datetime.now() + timedelta(minutes=20)).isoformat(),
        'refunded': False
    }
    data['orders'].append(order)
    save_data(data)
    return jsonify({'success': True, 'order': order})

@app.route('/api/orders/<order_id>/cancel', methods=['POST'])
def cancel_order(order_id):
    data = load_data()
    for order in data['orders']:
        if order['id'] == order_id:
            cancellable_until = datetime.fromisoformat(order['cancellable_until'])
            if datetime.now() <= cancellable_until:
                order['status'] = 'cancelled'
                save_data(data)
                return jsonify({'success': True})
            else:
                return jsonify({'error': 'Cancellation window has expired (20 minutes)'}), 400
    return jsonify({'error': 'Order not found'}), 404

@app.route('/api/orders', methods=['GET'])
def get_orders():
    if not session.get('staff_logged_in'):
        return jsonify({'error': 'Unauthorized'}), 401
    data = load_data()
    return jsonify(data['orders'])

@app.route('/api/orders/track/<receipt_number>', methods=['GET'])
def track_order(receipt_number):
    data = load_data()
    for order in data['orders']:
        if order['receipt_number'] == receipt_number:
            return jsonify(order)
    return jsonify({'error': 'Order not found'}), 404

# ─── API: Refunds ──────────────────────────────────────────────────────────────

@app.route('/api/refund', methods=['POST'])
def request_refund():
    data = load_data()
    req = request.get_json()
    receipt_number = req.get('receipt_number', '').strip()
    for order in data['orders']:
        if order['receipt_number'] == receipt_number:
            if order['status'] == 'cancelled':
                return jsonify({'error': 'This order is already cancelled/refunded'}), 400
            if order.get('refunded'):
                return jsonify({'error': 'A refund has already been processed for this order'}), 400
            transaction_ref = 'REF' + str(uuid.uuid4())[:10].upper()
            order['refunded'] = True
            order['refund_ref'] = transaction_ref
            order['refund_date'] = datetime.now().isoformat()
            order['status'] = 'refunded'
            save_data(data)
            return jsonify({'success': True, 'transaction_ref': transaction_ref, 'order': order})
    return jsonify({'error': 'Receipt number not found. Please check and try again.'}), 404

# ─── API: Favourites ───────────────────────────────────────────────────────────

@app.route('/api/favorites', methods=['GET'])
def get_favorites():
    data = load_data()
    return jsonify(data.get('favorites', []))

@app.route('/api/favorites', methods=['POST'])
def save_favorite():
    data = load_data()
    fav = request.get_json()
    fav['id'] = str(uuid.uuid4())[:8]
    fav['saved_at'] = datetime.now().isoformat()
    data.setdefault('favorites', []).append(fav)
    save_data(data)
    return jsonify({'success': True, 'favorite': fav})

@app.route('/api/favorites/<fav_id>', methods=['DELETE'])
def delete_favorite(fav_id):
    data = load_data()
    data['favorites'] = [f for f in data.get('favorites', []) if f['id'] != fav_id]
    save_data(data)
    return jsonify({'success': True})

# ─── API: Staff Auth ───────────────────────────────────────────────────────────

@app.route('/api/staff/login', methods=['POST'])
def staff_login():
    data = load_data()
    creds = request.get_json()
    username = creds.get('username', '')
    password = hashlib.sha256(creds.get('password', '').encode()).hexdigest()
    for staff in data['staff']:
        if staff['username'] == username and staff['password'] == password:
            session['staff_logged_in'] = True
            session['staff_username'] = username
            session['staff_role'] = staff['role']
            return jsonify({'success': True, 'username': username, 'role': staff['role']})
    return jsonify({'error': 'Invalid username or password'}), 401

@app.route('/api/staff/logout', methods=['POST'])
def staff_logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/staff/status', methods=['GET'])
def staff_status():
    return jsonify({
        'logged_in': session.get('staff_logged_in', False),
        'username': session.get('staff_username', ''),
        'role': session.get('staff_role', '')
    })

# ─── Run ───────────────────────────────────────────────────────────────────────

if __name__ == '__main__':
    os.chdir(BASE_DIR)
    print(f'\n  Data file: {DATA_FILE}\n')
    app.run(debug=True, host='0.0.0.0', port=5001)
