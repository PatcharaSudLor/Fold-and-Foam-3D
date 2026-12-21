// Run with Node.js to assemble the browser edition. No build dependencies.
const fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/dist/'+f,'utf8');
const output=read('index.html').replace('<link rel="stylesheet" href="shop.css">',()=>'<style>'+read('shop.css')+'</style>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>').replace(/<script src="([a-z]+.js)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>');
fs.writeFileSync(process.argv[2]||__dirname+'/FoldAndFoam3D.html',output);
