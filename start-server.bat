@echo off
echo ========================================
echo Medical Charges Dashboard - Local Server
echo ========================================
echo.

REM Try Python 3
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting server with Python...
    echo Open http://localhost:8000 in your browser
    echo Press Ctrl+C to stop the server
    echo.
    python -m http.server 8000
    goto :end
)

REM Try Python 2
where python2 >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting server with Python 2...
    echo Open http://localhost:8000 in your browser
    echo Press Ctrl+C to stop the server
    echo.
    python2 -m SimpleHTTPServer 8000
    goto :end
)

REM Try Node.js
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting server with Node.js...
    echo Installing http-server...
    call npx -y http-server -p 8000 -o
    goto :end
)

REM Try PHP
where php >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting server with PHP...
    echo Open http://localhost:8000 in your browser
    echo Press Ctrl+C to stop the server
    echo.
    php -S localhost:8000
    goto :end
)

REM No server found
echo ERROR: No suitable server found!
echo.
echo Please install one of the following:
echo   - Python: https://www.python.org/downloads/
echo   - Node.js: https://nodejs.org/
echo   - PHP: https://www.php.net/downloads
echo.
echo Alternatively, you can:
echo   1. Install Python from Microsoft Store
echo   2. Use VS Code Live Server extension
echo   3. Deploy to Netlify (see README.md)
echo.
pause
goto :end

:end
