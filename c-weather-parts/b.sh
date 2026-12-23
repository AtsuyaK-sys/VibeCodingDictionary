#!/bin/sh
cd /c/Myapp/_review/mx/c-weather-parts && python build.py && cat *.css > /c/Myapp/VCD-mx-c-weather/data/mx-c-weather.css && node --check /c/Myapp/VCD-mx-c-weather/data/mx-c-weather.js
