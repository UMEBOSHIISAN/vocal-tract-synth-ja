'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const b=html.indexOf('/* GOALIVE-CORE-BEGIN */'),e=html.indexOf('/* GOALIVE-CORE-END */');assert.ok(b>=0&&e>b);
const c=vm.createContext({});vm.runInContext(html.slice(b,e),c);
const plain=x=>JSON.parse(JSON.stringify(x));
test('breaths become exactly one beat and characters keep their length',()=>{
 const src=[{t:'ま',b:1},{rest:0.65},{t:'か',b:2}];
 assert.deepEqual(plain(c.goaNotes(src)),[{t:'ま',b:1},{rest:1},{t:'か',b:2}]);assert.equal(src[1].rest,0.65);
});
test('the intro is sparse, the main part kicks on every beat, the break drops the kick',()=>{
 const names=i=>c.goaStep(i).hits.map(h=>h[0]);
 assert.ok(!names(0).includes('kick'));assert.ok(names(32).includes('kick'));
 for(let s=0;s<16;s+=4)assert.ok(names(64+s).includes('kick'));
 assert.equal(c.goaStep(24*16).part,'break');assert.ok(!names(24*16).includes('kick'));assert.equal(c.goaStep(28*16).part,'full');
});
test('the break builds with a riser and a swell, and the scenes cycle every 24 bars',()=>{
 const names=i=>c.goaStep(i).hits.map(h=>h[0]);
 assert.ok(names(24*16).includes('riser'));assert.ok(names(27*16+8).includes('swell'));
 assert.equal(c.goaScene(0).heads,0);assert.equal(c.goaScene(4).heads,3);assert.equal(c.goaScene(16).heads,12);
 assert.equal(c.goaScene(20).kaleido,true);assert.equal(c.goaScene(24).build,true);assert.equal(c.goaScene(28).title,'解脱ドロップ');
});
