P=/c/Myapp/_review/mx/d-particle-parts; R=/c/Myapp/VCD-mx-d-particle
cat $P/00-head.js $(ls $P/[1-9]*.js | grep -v 99-) $P/99-tail.js > $R/data/mx-d-particle.js && cp $P/particle.css $R/data/mx-d-particle.css && node --check $R/data/mx-d-particle.js && echo ok
