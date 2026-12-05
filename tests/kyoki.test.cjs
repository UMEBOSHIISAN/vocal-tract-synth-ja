'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const b=html.indexOf('/* KYOKI-CORE-BEGIN */'),e=html.indexOf('/* KYOKI-CORE-END */');assert.ok(b>=0&&e>b);
const c=vm.createContext({});vm.runInContext(html.slice(b,e),c);
const score=c.buildScore(),moras=score.filter(x=>x.type==='mora');
test('the show fits its length and every mora has a vowel and a character',()=>{
 for(const x of score)assert.ok(x.t>=0&&x.t+(x.d||0)<c.END,x.type+' '+x.t);
 for(const m of moras){assert.ok(c.VF[c.parts(m.m).v]);assert.ok(c.KANA[m.m]);}
});
test('moras never overlap and each level is faster than the one before',()=>{
 for(let i=1;i<moras.length;i++)assert.ok(moras[i].t>=moras[i-1].t+moras[i-1].d-1e-6,'overlap at '+moras[i].t);
 const rate=bar=>moras.find(m=>m.t>=bar*c.BAR-1e-6).d;
 assert.ok(rate(1)>rate(4)&&rate(4)>rate(7));
});
test('the punchline is the flubbed last word',()=>{
 assert.equal(moras.at(-1).m,'gyo');assert.equal(c.sceneAt(c.END-1).title,'噛みました');
});
test('own words become moras with their kana, and still end on the flub',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(c.kanaMoras('キョうっとー abc'))),[{m:'go',k:'きょ'},{m:'u',k:'う'},{m:'to',k:'と'},{m:'o',k:'ー'}]);
 const own=c.buildScore('うめぼしすっぱい'),m=own.filter(x=>x.type==='mora');
 for(const x of m){assert.ok(c.VF[c.parts(x.m).v],x.m);assert.ok(x.k||c.KANA[x.m]);}
 for(let i=1;i<m.length;i++)assert.ok(m[i].t>=m[i-1].t+m[i-1].d-1e-6);
 assert.equal(m[0].k,'う');assert.equal(m.at(-2).k,'い');assert.equal(m.at(-1).m,'gyo');
 assert.equal(JSON.stringify(c.buildScore('a')),JSON.stringify(c.buildScore()));
});
