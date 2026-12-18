const fs=require('node:fs'), path=require('node:path');
const jsDir=path.join(__dirname,'../../static/math/js');
const read=name=>fs.readFileSync(path.join(jsDir,name+'.js'),'utf8');
// Bundle the same course IDs and reward rules as the browser. No dynamic eval.
// Level details live in content-levels/<course>.js since the first-load split
// (content-index keeps only course/unit skeletons). The browser fetches them
// lazily; the worker has no such fetch, so every course file is concatenated
// after curriculum.js, whose MathContentLevels.register() merges the levels
// into the unit objects exactly like the lazy path does.
const levelsDir=path.join(jsDir,'content-levels');
const levelFiles=fs.readdirSync(levelsDir).filter(f=>f.endsWith('.js')).sort()
  .map(f=>fs.readFileSync(path.join(levelsDir,f),'utf8'));
fs.writeFileSync(path.join(__dirname,'catalog.generated.mjs'),
  'const window={};\n'+['content-index','curriculum','study-membership','rewards'].map(read).join('\n;\n')+
  '\n;\n'+levelFiles.join('\n')+'\nexport default window;\n');
