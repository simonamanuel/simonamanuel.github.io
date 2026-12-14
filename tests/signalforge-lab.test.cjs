/* Dependency-free Node tests for the source-grounded portfolio demonstration.
   Run: node --test tests/signalforge-lab.test.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {join} = require('node:path');

class FakeElement {
  constructor(name) {
    this.name=name;
    this.value='';
    this.textContent='';
    this.hidden=false;
    this.attrs={};
    this.children=[];
    this.listeners={};
  }
  setAttribute(k,v){this.attrs[k]=String(v)}
  appendChild(v){this.children.push(v);return v}
  addEventListener(event,callback){this.listeners[event]=callback}
  fire(event){this.listeners[event]?.()}
}
const selectors=['channel','filter','frequency','threshold','edge','threshold-value','wave','grid','raw','processed','threshold-line','trigger-marker','trigger-status','raw-span','filtered-span','live-status'].map(s=>'sf-demo-'+s);
function boot() {
  const elements=Object.fromEntries(selectors.map(s=>[s,new FakeElement(s)]));
  elements['sf-demo-channel'].value='A';
  elements['sf-demo-filter'].value='1';
  elements['sf-demo-frequency'].value='1000';
  elements['sf-demo-threshold'].value='2048';
  elements['sf-demo-edge'].value='rising';
  const root={querySelector:s=>elements[s.slice(1)]};
  const document={getElementById:id=>id==='interactive-lab'?root:null,createElementNS:(_,name)=>new FakeElement(name)};
  const source=readFileSync(join(__dirname,'..','signalforge-lab.js'),'utf8');
  runInNewContext(source,{document});
  return elements;
}

test('renders a 256-sample browser waveform with default bypass',()=>{
  const e=boot();
  assert.equal(e['sf-demo-wave'].attrs['data-ready'],'true');
  const raw=e['sf-demo-raw'].attrs.d;
  assert.equal((raw.match(/[ML]/g)||[]).length,256);
  assert.equal(e['sf-demo-processed'].attrs.d,raw);
  assert.match(e['sf-demo-live-status'].textContent,/Browser simulation only/);
});
test('four- and eight-tap signed moving averages alter the waveform',()=>{
  const e=boot();const raw=e['sf-demo-raw'].attrs.d;
  e['sf-demo-filter'].value='4';e['sf-demo-filter'].fire('change');
  const ma4=e['sf-demo-processed'].attrs.d;
  assert.notEqual(ma4,raw);
  e['sf-demo-filter'].value='8';e['sf-demo-filter'].fire('change');
  assert.notEqual(e['sf-demo-processed'].attrs.d,ma4);
});
test('changing channel and frequency recomputes data',()=>{
  const e=boot();const first=e['sf-demo-raw'].attrs.d;
  e['sf-demo-channel'].value='B';e['sf-demo-channel'].fire('change');
  assert.notEqual(e['sf-demo-raw'].attrs.d,first);
  const second=e['sf-demo-raw'].attrs.d;
  e['sf-demo-frequency'].value='10000';e['sf-demo-frequency'].fire('change');
  assert.notEqual(e['sf-demo-raw'].attrs.d,second);
});
test('trigger controls update crossing annotation safely',()=>{
  const e=boot();
  e['sf-demo-threshold'].value='4000';e['sf-demo-threshold'].fire('input');
  assert.equal(e['sf-demo-threshold-value'].textContent,'4000');
  assert.match(e['sf-demo-trigger-status'].textContent,/No threshold crossing/);
  e['sf-demo-edge'].value='falling';e['sf-demo-edge'].fire('change');
  assert.match(e['sf-demo-live-status'].textContent,/falling/);
});
test('missing section exits without affecting the rest of the site',()=>{
  const source=readFileSync(join(__dirname,'..','signalforge-lab.js'),'utf8');
  assert.doesNotThrow(()=>runInNewContext(source,{document:{getElementById:()=>null}}));
});

test('interactive lab script root matches the actual published HTML section',()=>{
  const html=readFileSync(join(__dirname,'..','signalforge.html'),'utf8');
  const script=readFileSync(join(__dirname,'..','signalforge-lab.js'),'utf8');
  const selector=script.match(/document\.getElementById\('([^']+)'\)/);
  assert.ok(selector,'Live script must target an actual root element');
  assert.ok(html.includes('id="'+selector[1]+'"'),'Root ID in JS must match HTML: '+selector[1]);
  assert.match(html,/src="signalforge-lab\.js\?v=waveform-fix-20261214"/);
  for(const name of selectors)assert.ok(html.includes('id="'+name+'"'),'Missing control or SVG node: '+name);
});
