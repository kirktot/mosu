@echo off
chcp 65001 >nul
cd /d "%~dp0"
python serve_v0.7.py 2>nul || py serve_v0.7.py 2>nul || (echo Python not found. Please install from https://www.python.org & pause)
