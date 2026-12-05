'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('makaizo.html');
const b=html.indexOf('/* CORE-BEGIN'),e=html.indexOf('/* CORE-END */');assert.ok(b>=0&&e>b);
const c=vm.createContext({});vm.runInContext(html.slice(b,e),c);
const plain=x=>JSON.parse(JSON.stringify(x));
test('vowel anchors and reference length match the main simulator',()=>{
 const main=read('index.html');
 for(const [k,v] of Object.entries(plain(c.VOWELS)))assert.ok(main.includes(k+': ['+v.join(', ')+']'),k);
 assert.ok(main.includes('refVTL: '+c.REF_VTL));
});
test('each vowel position on the pad gives back its own formants',()=>{
 for(const [k,v] of Object.entries(plain(c.VOWELS))){const p=c.vowelToPad(k),f=c.padToFormants(p[0],p[1]);v.forEach((x,i)=>assert.ok(Math.abs(f[i]-x)<1,k+' F'+(i+1)+' '+f[i]));}
});
test('a longer tract lowers every resonance in proportion',()=>{
 assert.deepEqual(plain(c.scaleToBody([500,1500,2500],31.6)),[250,750,1250]);
});
test('kana become a vowel line with rests, nasals and long marks',()=>{
 assert.deepEqual(plain(c.kanaVowels('うめ すっン')),['u','e',null,'u',null,'n']);
 assert.deepEqual(plain(c.kanaVowels('キョー')),['o','o']);
 assert.deepEqual(plain(c.kanaVowels('abc')),[null,null,null]);
});
test('the leader is untouched and clones spread to both sides within range',()=>{
 assert.deepEqual(plain(c.cloneProfile(0,1.5)),{vtl:1,cents:0,pan:0,vib:1});
 for(let i=1;i<12;i++){const p=c.cloneProfile(i,1.5);assert.ok(p.vtl>0.7&&p.vtl<1.3&&Math.abs(p.pan)<=1&&p.vib>0);}
 assert.ok(c.cloneProfile(1,1).pan<0&&c.cloneProfile(2,1).pan>0);
});
test('midi output sends only changes and always releases the old note',()=>{
 const off={n0:null,n1:null,c71:null,c74:null},a=c.midiState(true,440,false,8,[500,1500]),m=c.midiDiff(off,a);
 assert.deepEqual(plain(m.filter(x=>x[0]===0x90)),[[0x90,69,96]]);
 assert.equal(c.midiDiff(a,a).length,0);
 const b=c.midiState(true,110,true,8,[500,1500]);
 assert.deepEqual(plain(c.midiDiff(a,b)),[[0x80,69,0],[0x90,45,96],[0x91,81,72]]);
 assert.deepEqual(plain(c.midiDiff(b,c.midiState(false,110,true,8,[500,1500]))),[[0x80,45,0],[0x81,81,0]]);
});
