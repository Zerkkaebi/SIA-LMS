@echo off
cd /d D:\MERN_FREELANCE
if not exist logs mkdir logs

cd server\api-gateway
start /B cmd /c "npm start > ..\..\logs\api-gateway.log 2>&1"

cd ..\auth-service
start /B cmd /c "npm start > ..\..\logs\auth-service.log 2>&1"

cd ..\..\client
start /B cmd /c "npm run dev > ..\client.log 2>&1"

timeout /t 5 >nul
echo Services started. Check logs folder for output.

