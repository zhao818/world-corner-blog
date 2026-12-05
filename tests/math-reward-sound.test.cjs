const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const code=readFileSync(path.join(__dirname,'../static/math/js/sound.js'),'utf8');
function setup() {
  const tones=[];
  const volumes=[];
  const ctx = {
    currentTime: 10, destination: {}, state:'running',
    createOscillator:()=>({frequency:{setValueAtTime(f){tones.push(f);}},connect(){},start(){},stop(){}}),
    createGain:()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(v){if(v>0.001)volumes.push(v);}},connect(){}})
  };
  const window={AudioContext:function(){return ctx;}};
  vm.runInNewContext(code,{window});
  return {sound:window.MathSound, tones, volumes};
}
test('ordinary clear, title and stage reward have distinct motifs at the same soft peak',()=>{
  for (const [cue,count] of [['clear',2],['badge',3],['skin',5]]){
    const {sound,tones,volumes}=setup();
    sound.campaignComplete(cue);
    assert.equal(tones.length,count);
    assert.equal(Math.max(...volumes),0.10);
    assert.equal(new Set(tones).size,count);
  }
});
test('sound toggle suppresses all reward notes and unsupported browsers do not fail',()=>{
  const {sound,tones}=setup();
  sound.setEnabled(false);
  for(const cue of ['clear','badge','skin'])sound.campaignComplete(cue);
  assert.equal(tones.length,0);
  sound.setEnabled(true);
  sound.campaignComplete('unknown');
  assert.equal(tones.length,2);
  const window={};
  vm.runInNewContext(code,{window});
  assert.doesNotThrow(()=>window.MathSound.campaignComplete('skin'));
});
