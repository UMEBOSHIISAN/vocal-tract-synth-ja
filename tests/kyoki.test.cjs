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
