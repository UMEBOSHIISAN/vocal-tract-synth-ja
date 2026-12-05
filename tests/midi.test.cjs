'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const b=html.indexOf('/* MIDI-CORE-BEGIN */'),e=html.indexOf('/* MIDI-CORE-END */');assert.ok(b>=0&&e>b);
const c=vm.createContext({TextEncoder,Uint8Array});vm.runInContext(html.slice(b,e),c);
const seg=(type,mora,dur,hz,f)=>({type,mora,dur,noteFreq:hz,f0b:hz,noteName:'x'+hz,f});
const segs=[seg('pause',-1,.1,98),seg('stop',0,.1,98),seg('vowel',0,.4,98,[700,1180,2600]),seg('vowel',1,.5,98,[300,2160,2900]),seg('pause',-1,.2,98),seg('vowel',2,.5,440,[500,900,2500])];
const kana=i=>['か','い','お'][i];
test('consonant and vowel of one character become one note with its kana',()=>{
 const n=c.midiNotes(segs,kana,false);
 assert.deepEqual(JSON.parse(JSON.stringify(n.map(x=>[x.text,x.note,+x.t.toFixed(2),+x.d.toFixed(2)]))),[['か',43,.1,.5],['い',43,.6,.5],['お',69,1.3,.5]]);
});
test('overtone songs add the harmonic under F2 on channel 2',()=>{
 const o=c.midiNotes(segs,kana,true).filter(x=>x.ch===1);
 assert.equal(o[0].note,Math.round(69+12*Math.log2(98*12/440)));
});
test('every note on is followed by its note off, offs first at the same time',()=>{
 const ev=c.midiEvents(c.midiNotes(segs,kana,true)),on=new Set();
 for(const [,s,n] of ev){const k=(s&15)+':'+n;if((s&240)===144){assert.ok(!on.has(k));on.add(k);}if((s&240)===128){assert.ok(on.delete(k));}}
 assert.equal(on.size,0);
});
test('the file is a well formed single track SMF with lyrics',()=>{
 const f=c.midiFile(c.midiNotes(segs,kana,false),120),t=Buffer.from(f);
 assert.equal(t.toString('latin1',0,4),'MThd');assert.equal(t.toString('latin1',14,18),'MTrk');
 assert.equal(t.readUInt32BE(18),t.length-22);assert.deepEqual([...t.subarray(-3)],[255,47,0]);
 assert.ok(t.includes(Buffer.from('か')));
});
test('a written file reads back with the same pitches, times and lyrics',()=>{
 const w=c.midiNotes(segs,kana,false),m=c.midiParse(c.midiFile(w,100)),p=c.midiParts(m)[0],mel=c.midiMelody(m,p.id);
 assert.equal(mel.length,w.length);
 mel.forEach((n,i)=>{assert.equal(n.note,w[i].note);assert.ok(Math.abs(n.t-w[i].t)<.003&&Math.abs(n.d-w[i].d)<.003);});
 assert.equal(Buffer.from(m.lyrics[0].bytes).toString(),'か');
});
test('running status, tempo changes, chords and drums are handled',()=>{
 const body=[0,0xff,0x51,3,7,161,32, 0,0x90,60,90, 0,64,90, 0,0x99,36,90, 0x83,0x60,0x90,60,0, 0,64,0, 0,0xff,0x51,3,15,66,64, 0,67,0, 0,0x90,67,90, 0x83,0x60,67,0, 0,0xff,0x2f,0];
 const body2=body;
 const f=Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,0,0,0,body2.length,...body2]);
 const m=c.midiParse(f),parts=c.midiParts(m);assert.equal(parts.length,1);
 const mel=c.midiMelody(m,parts[0].id);assert.deepEqual(JSON.parse(JSON.stringify(mel.map(n=>[n.note,n.t,n.d]))),[[64,0,.5],[67,.5,1]]);
});
test('broken files are refused',()=>{assert.throws(()=>c.midiParse(Uint8Array.from([1,2,3,4,5])));});
test('imported melodies move into singing range and keep rests',()=>{
 const mel=[{t:1,d:.5,note:84},{t:2,d:.5,note:86}],s=c.midiOctave(mel);assert.equal(s,-24);
 assert.deepEqual(JSON.parse(JSON.stringify(c.midiSongNotes(mel,['ら','ら'],s).notes)),[{t:'ら',m:60,b:.5},{rest:.5},{t:'ら',m:62,b:.5}]);
});
