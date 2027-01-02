@echo off
chcp 866 >nul
title OBS: установка сцен WILDEZ
set "SRC=%~dp0wildez-obs"
set "DST=C:\wildez-obs"
set "CFG=%APPDATA%\obs-studio\basic"
if not exist "%SRC%\scenes.json" (
  echo Сначала распакуйте архив: правая кнопка, "Извлечь все". Потом запустите этот файл из папки.
  pause
  exit /b 1
)
tasklist /fi "imagename eq obs64.exe" 2>nul | find /i "obs64.exe" >nul
if not errorlevel 1 (
  echo OBS сейчас открыт. Закройте его и запустите этот файл ещё раз.
  pause
  exit /b 1
)
if not exist "%DST%" mkdir "%DST%"
copy /y "%SRC%\*.html" "%DST%\" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\donate_core.js" "%DST%\donate_core.js" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\socket.io.js" "%DST%\socket.io.js" >nul
if errorlevel 1 goto fail
if not exist "%DST%\donate_settings.js" copy /y "%SRC%\donate_settings.js" "%DST%\donate_settings.js" >nul
if errorlevel 1 goto fail
if not exist "%DST%\chat_settings.js" copy /y "%SRC%\chat_settings.js" "%DST%\chat_settings.js" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\bg.mp4" "%DST%\bg.mp4" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\banners.webm" "%DST%\banners.webm" >nul
if errorlevel 1 goto fail
if not exist "%CFG%\scenes" mkdir "%CFG%\scenes"
if not exist "%CFG%\profiles\WILDEZ" mkdir "%CFG%\profiles\WILDEZ"
if exist "%CFG%\scenes\WILDEZ.json" copy /y "%CFG%\scenes\WILDEZ.json" "%CFG%\scenes\WILDEZ.json.old" >nul
copy /y "%SRC%\scenes.json" "%CFG%\scenes\WILDEZ.json" >nul
if errorlevel 1 goto fail
if not exist "%CFG%\profiles\WILDEZ\service.json" copy /y "%SRC%\service.json" "%CFG%\profiles\WILDEZ\service.json" >nul
copy /y "%SRC%\basic.ini" "%CFG%\profiles\WILDEZ\basic.ini" >nul
if errorlevel 1 goto fail
set "ENC=x264"
if exist "%SystemRoot%\System32\amfrt64.dll" set "ENC=amd"
if exist "%SystemRoot%\System32\nvEncodeAPI64.dll" set "ENC=nvenc"
>>"%CFG%\profiles\WILDEZ\basic.ini" echo StreamEncoder=%ENC%
echo.
echo Готово. Сцены и баннеры добавлены. Кодировщик: %ENC%
echo Ваши прежние сцены на месте: меню "Коллекция сцен".
set "OBS="
for %%P in ("%ProgramFiles%\obs-studio\bin\64bit" "%ProgramFiles(x86)%\Steam\steamapps\common\OBS Studio\bin\64bit") do if exist "%%~P\obs64.exe" set "OBS=%%~P"
if defined OBS (
  start "" /d "%OBS%" "%OBS%\obs64.exe" --collection "WILDEZ" --profile "WILDEZ"
) else (
  echo OBS не найден. Установите его с obsproject.com, откройте и выберите коллекцию сцен и профиль WILDEZ.
)
pause
exit /b 0
:fail
echo Не получилось скопировать файлы. Пришлите фото этого окна.
pause
exit /b 1
