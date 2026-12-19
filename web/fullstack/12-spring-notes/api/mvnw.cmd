@echo off
setlocal
set "MVNW_DIR=%~dp0"
java -Dmaven.multiModuleProjectDirectory="%MVNW_DIR%." -classpath "%MVNW_DIR%.mvn\wrapper\maven-wrapper.jar" org.apache.maven.wrapper.MavenWrapperMain %*
exit /b %ERRORLEVEL%
