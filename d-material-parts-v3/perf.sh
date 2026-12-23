sh /c/Myapp/_review/mx/d-material-parts/build.sh >/dev/null || exit 1
cd /c/Myapp/VCD-mx-d-material; PRE=$2 node ../_review/mx/d-material-parts/touch.js motion-3d.html material --perf --only $1 2>&1 | grep ms
