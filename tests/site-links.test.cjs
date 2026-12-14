/* Dependency-free link regression check for static portfolio pages.
   Run: node --test tests/site-links.test.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readdirSync,readFileSync,existsSync} = require('node:fs');
const {resolve,join,extname} = require('node:path');
const base=resolve(__dirname,'..');
const pages=readdirSync(base).filter(name=>name.endsWith('.html'));

test('local links, assets and fragment targets resolve across project pages',()=>{
  const errors=[];
  for(const page of pages){
    const html=readFileSync(join(base,page),'utf8');
    const refs=[...html.matchAll(/(?:href|src)\s*=\s*(["'])(.*?)\1/g)].map(match=>match[2]);
    for(const href of refs){
      if(/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(href))continue;
      const parts=href.split('#');
      const rawPath=parts[0].split('?')[0];
      const fragment=parts.length>1?decodeURIComponent(parts.slice(1).join('#')):'';
      const relPath=rawPath||page;
      const target=resolve(base,relPath);
      if(!(target===base||target.startsWith(base+'/'))){errors.push(`${page}: path escapes site root (${href})`);continue;}
      if(!existsSync(target)){errors.push(`${page}: missing file (${href})`);continue;}
      if(fragment && extname(target)==='.html'){
        const targetHtml=readFileSync(target,'utf8');
        const ids=new Set([...targetHtml.matchAll(/\bid\s*=\s*(["'])(.*?)\1/g)].map(m=>m[2]));
        if(!ids.has(fragment))errors.push(`${page}: missing anchor (${href})`);
      }
    }
  }
  assert.deepEqual(errors,[],errors.join('\n'));
});


test('no floating Ask about my work or portfolio guide is shipped',()=>{
  for(const page of pages){
    const html=readFileSync(join(base,page),'utf8');
    assert.doesNotMatch(html,/assistant-widget|assistant-panel|data-assistant|Ask about my work/i,page);
  }
  const js=readFileSync(join(base,'portfolio.js'),'utf8');
  const css=readFileSync(join(base,'editorial.css'),'utf8');
  assert.doesNotMatch(js,/setupAssistant|buildAssistantMarkup|assistant-widget|Ask about my work/i);
  assert.doesNotMatch(css,/assistant-widget|assistant-panel|assistant-launch/i);
});

test('portfolio matches video: cream canvas, neutral typography and compact evidence rows',()=>{
  const index=readFileSync(join(base,'index.html'),'utf8');
  const palette=readFileSync(join(base,'editorial.css'),'utf8');
  const style=readFileSync(join(base,'editorial-stack.css'),'utf8');
  assert.match(index,/href="editorial-stack\\.css\\?v=neutral-20261213"/);
  assert.equal((index.match(/<article class="project-card/g)||[]).length,8,'Preserve eight source-backed projects');
  assert.match(index,/data-filter="power"/,'Project filters still available');
  assert.match(index,/class="button button-dark" href="mailto:/,'Contact remains working');
  assert.match(palette,/--paper:#f7f4eb/,'Warm cream, not green, is the site canvas');
  assert.match(palette,/--ink:#292b28/,'Primary ink should be neutral charcoal');
  assert.match(palette,/--text:#53564f/,'Supporting text should be neutral grey');
  assert.match(style,/body\.editorial-home \.work-section[\s\S]*?background:var\(--paper\)!important/);
  assert.match(style,/body\.editorial-home \.project-grid\{[\s\S]*?flex-direction:column/);
  assert.match(style,/grid-template-columns:180px minmax\(0,1fr\)/,'Project entries are slim rows');
  assert.match(style,/body\.editorial-home \.lab-layout\{[\s\S]*?background:var\(--surface\)/,'3D viewer uses neutral frame');
  assert.match(style,/body\.editorial-home \.contact-section/);
  assert.match(style,/body\.editorial-home \.site-footer/);
  assert.match(style,/position:static/,'No oversized sticky project layers');
  assert.match(style,/prefers-reduced-motion:reduce/,'Motion preferences respected');
  assert.match(style,/max-width:620px/,'Mobile presentation retained');
});
test('first visit uses light theme, and stored dark preference is respected',()=>{
  for(const page of pages){
    const html=readFileSync(join(base,page),'utf8');
    assert.match(html,/localStorage\.getItem\('portfolio-theme-reference'\)==='dark'\?'dark':'light'/,page);
  }
});
