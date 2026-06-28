#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  Social Welfare Canteen – Startup Script  (Mac / Linux)
#  Double-click this file or run:  bash start.sh
# ─────────────────────────────────────────────────────────────

# Always run from the directory this script lives in
cd "$(dirname "$0")"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║   Social Welfare Canteen – Digital DOS   ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Create virtual environment if it doesn't exist yet
if [ ! -d "venv" ]; then
  echo "🔧 Creating virtual environment..."
  python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install / update dependencies quietly
echo "📦 Installing dependencies..."
pip install -r requirements.txt -q

echo ""
echo "✅ Ready!  Open your browser to  http://localhost:5001"
echo "   Press Ctrl+C to stop the server."
echo ""

# Run the app
python app.py
