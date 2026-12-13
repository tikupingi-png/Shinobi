// Standalone kagepol smoke (the full smoke.js is flaky ~60% for unrelated p2a/p2b checks). Run from a tree: node tools/smoke_kagepol_only.js
const fs=require('fs'),path=require('path');
const sm=fs.readFileSync(path.join(__dirname,'smoke.js'),'utf8');
const head=sm.slice(0,sm.indexOf('const rnd=a=>'));
const a=sm.indexOf('/* ---- kagepol'),b=sm.indexOf("\nconsole.log('SMOKE OK');");
if(a<0)throw new Error('kagepol smoke block not applied');
const code=head.replace(/__dirname/g,JSON.stringify(__dirname))+sm.slice(a,b)+"\nconsole.log('KAGEPOL SMOKE OK');";
require('vm').runInThisContext(require('module').wrap(code))(exports,require,module,__filename,__dirname);
