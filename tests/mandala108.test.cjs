const test = require('node:test'), assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(__dirname+'/../index.html','utf8');
const source = html.match(/<script id="mandala-score">([\s\S]*?)<\/script>/);
test('solo to 108 independent singers and quiet ending',()=>{
  assert.ok(source);
  const {score,voices,render}=Function(source[1]+';return MandalaScore')();
  assert.deepEqual([2,16,21,27,36].map(t=>score(t).count),[1,3,12,36,108]);
  assert.equal(score(45).energy,0);
  assert.equal(new Set(voices().map(v=>v.tune)).size,108);
  const a=render(1,22050,{}), b=render(1,22050,{mix:0});
  assert.deepEqual(a,render(1,22050,{}));
  assert.notDeepEqual(a,b);
  assert.equal(a[0].length,22050);
  assert.ok(a.flatMap(c=>[...c]).every(x=>Number.isFinite(x)&&Math.abs(x)<1));
  assert.notDeepEqual(a[0],a[1]);
});
test('solo remains audible after all ensemble cues',()=>{
  const {render}=Function(source[1]+';return MandalaScore')();
  const [left]=render(39,22050,{limit:1});
  const rms=t=>Math.sqrt(left.slice(t*22050,(t+4)*22050).reduce((s,x)=>s+x*x,0)/(4*22050));
  assert.ok(rms(34)>rms(5)*.5);
});
