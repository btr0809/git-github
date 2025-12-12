@echo off
echo Starting CSV Charts Backend Server...
echo.

REM 가상환경 활성화
call venv\Scripts\activate

REM 서버 실행
python main.py

pause
