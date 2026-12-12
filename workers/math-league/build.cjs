const fs=require('node:fs'), path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../../static/math/js',name+'.js'),'utf8');
// Bundle the same course IDs and reward rules as the browser. No dynamic eval.
fs.writeFileSync(path.join(__dirname,'catalog.generated.mjs'),
  'const window={};\n'+['content-index','curriculum','study-membership','rewards'].map(read).join('\n;\n')+
  '\nexport default window;\n');
