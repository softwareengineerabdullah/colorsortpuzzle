@echo off
set "JAVA_EXE=java.exe"

echo Using Java: %JAVA_EXE%
"%JAVA_EXE%" -version

echo.
echo Cleaning Gradle Cache...
rd /s /q .gradle 2>nul
rd /s /q build 2>nul
rd /s /q app\build 2>nul

echo.
echo Running Gradle Wrapper directly...
"%JAVA_EXE%" -Dorg.gradle.appname=gradlew -classpath gradle\wrapper\gradle-wrapper.jar org.gradle.wrapper.GradleWrapperMain assembleDebug --no-daemon --stacktrace --console=plain > build_log_proxy.txt 2>&1

if %ERRORLEVEL% EQU 0 (
    echo BUILD SUCCESSFUL
) else (
    echo BUILD FAILED
    exit /b %ERRORLEVEL%
)
