@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

REM ============================================================
REM  Lance tous les microservices ERP en un clic (Windows)
REM  Node : nodemon app.js  |  Uploads : php artisan serve
REM ============================================================

set "ROOT=%~dp0"
cd /d "%ROOT%"

echo.
echo ============================================================
echo   Demarrage ERP - tous les services
echo   Racine : %ROOT%
echo ============================================================
echo.

REM --- Microservices Node (ports 3000-3010) ---
call :StartNode "Users"          "client"              3000
call :StartNode "Parametre"      "parametre"           3002
call :StartNode "Clients"        "module-client"       3003
call :StartNode "Products"       "products"            3004
call :StartNode "Fournisseurs"   "module-fournisseur"  3005
call :StartNode "Documents"      "module-document"     3006
call :StartNode "Paiements"      "module-paiement"     3007
call :StartNode "Stocks"         "stocks"              3008
call :StartNode "Tresorerie"     "module-tresorerie"   3009
call :StartNode "Parametrage"    "module-parametrage"  3010

REM --- Gateway (demarrer apres les microservices) ---
timeout /t 2 /nobreak >nul
call :StartNode "Gateway"        "gateway"             4000

REM --- Laravel uploads ---
timeout /t 1 /nobreak >nul
call :StartLaravel "Uploads"     "uploadsFiles"        8000

echo.
echo ============================================================
echo   Terminaux ouverts :
echo   - Users          http://127.0.0.1:3000
echo   - Parametre      http://127.0.0.1:3002
echo   - Clients        http://127.0.0.1:3003
echo   - Products       http://127.0.0.1:3004
echo   - Fournisseurs   http://127.0.0.1:3005
echo   - Documents      http://127.0.0.1:3006
echo   - Paiements      http://127.0.0.1:3007
echo   - Stocks         http://127.0.0.1:3008
echo   - Tresorerie     http://127.0.0.1:3009
echo   - Parametrage    http://127.0.0.1:3010
echo   - Gateway        http://127.0.0.1:4000
echo   - Swagger        http://192.168.100.9:4000/api-docs
echo   - Uploads PHP    http://127.0.0.1:8000
echo ============================================================
echo.
echo Fermez chaque fenetre cmd pour arreter un service.
echo.
pause
exit /b 0

REM ------------------------------------------------------------
:StartNode
set "SVC_NAME=%~1"
set "SVC_DIR=%~2"
set "SVC_PORT=%~3"

if not exist "%ROOT%%SVC_DIR%\app.js" (
    echo [SKIP] %SVC_NAME% - dossier ou app.js introuvable : %SVC_DIR%
    exit /b 0
)

echo [OK]   %SVC_NAME% ^(port %SVC_PORT%^) - nodemon...

start "ERP %SVC_NAME% :%SVC_PORT%" cmd /k "cd /d "%ROOT%%SVC_DIR%" && echo === %SVC_NAME% - port %SVC_PORT% === && npx --yes nodemon app.js"

exit /b 0

REM ------------------------------------------------------------
:StartLaravel
set "SVC_NAME=%~1"
set "SVC_DIR=%~2"
set "SVC_PORT=%~3"

if not exist "%ROOT%%SVC_DIR%\artisan" (
    echo [SKIP] %SVC_NAME% - artisan introuvable : %SVC_DIR%
    exit /b 0
)

echo [OK]   %SVC_NAME% ^(port %SVC_PORT%^) - php artisan serve...

start "ERP %SVC_NAME% :%SVC_PORT%" cmd /k "cd /d "%ROOT%%SVC_DIR%" && echo === %SVC_NAME% Laravel - port %SVC_PORT% === && php artisan serve --host=0.0.0.0 --port=%SVC_PORT%"

exit /b 0
