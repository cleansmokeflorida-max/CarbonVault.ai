cd "$(dirname "$0")/dist"
echo "'use strict';const asset=p=>p;" >app.js
for f in rooms audio glass controls strand fallback main; do sed 's/^export //' js/$f.js >>app.js; echo >> app.js; done
cat >>app.js <<'JS'
function fallback(){document.getElementById('track').style.height='1000vh';flatMode()}
if(location.hash==='#flat'||!document.createElement('canvas').getContext('webgl2'))fallback()
else import('./three.module.min.js').then(run).catch(e=>{console.error(e);location.hash='flat';location.reload()})
JS
node --check app.js
