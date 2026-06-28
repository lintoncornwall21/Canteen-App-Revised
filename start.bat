@echo off
echo.
echo  ==========================================
echo   Social Welfare Canteen - Digital DOS
echo  ==========================================
echo.

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Installing dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt -q

echo.
echo Ready!  Open your browser to  http://localhost:5001
echo Press Ctrl+C to stop the server.
echo.

python app.py
pause
