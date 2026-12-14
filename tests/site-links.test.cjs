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
  assert.ok(index.includes('href="editorial-stack.css?v=clean-20261214"'),'Fresh reference stylesheet is loaded');
  assert.equal(index.split('<article class="project-card').length - 1,8,'Preserve eight real projects');
  assert.ok(index.includes('data-filter="power"'),'Project filters still available');
  assert.ok(index.includes('class="button button-dark" href="mailto:'),'Contact remains working');
  assert.ok(palette.includes('--paper:#f7f4eb'),'Warm cream is the site canvas');
  assert.ok(palette.includes('--ink:#292b28'),'Primary ink is neutral charcoal');
  assert.ok(palette.includes('--text:#53564f'),'Supporting text is neutral grey');
  assert.ok(style.includes('body.editorial-home .project-grid{'),'Compact index replaces giant sticky panels');
  assert.ok(style.includes('grid-template-columns:180px minmax(0,1fr)'),'Project entries are slim rows');
  assert.ok(style.includes('body.editorial-home .lab-layout{'),'Neutral CAD viewer is defined');
  assert.ok(style.includes('background:var(--surface)'),'Neutral CAD viewer surface');
  assert.ok(style.includes('body.editorial-home .contact-section'),'Light contact section is defined');
  assert.ok(style.includes('body.editorial-home .site-footer'),'Light footer is defined');
  assert.ok(style.includes('position:static'),'No sticky project card layers');
  assert.ok(style.includes('prefers-reduced-motion:reduce'),'Motion preferences are respected');
  assert.ok(style.includes('max-width:620px'),'Mobile project rows are supported');
});
test('first visit uses light theme, and stored dark preference is respected',()=>{
  for(const page of pages){
    const html=readFileSync(join(base,page),'utf8');
    assert.match(html,/localStorage\.getItem\('portfolio-theme-reference'\)==='dark'\?'dark':'light'/,page);
  }
});

test('public copy uses natural punctuation without decorative arrows or badges',()=>{
  const decorative=/[—↗↖↘↙↑↓←✳✓·]/;
  for(const page of pages){
    const html=readFileSync(join(base,page),'utf8');
    assert.doesNotMatch(html,decorative,'Unexpected decorative punctuation in '+page);
    assert.ok(html.includes('href="editorial.css?v=clean-20261214"'),'Current stylesheet not referenced in '+page);
    assert.ok(html.includes('src="portfolio.js?v=clean-20261214"'),'Current script not referenced in '+page);
  }
  const js=readFileSync(join(base,'portfolio.js'),'utf8');
  assert.doesNotMatch(js,/[↗↖↘↙↑↓✳☀◐]/);
  assert.ok(js.includes("b.textContent = root.dataset.theme"),'The theme control should use a readable label');
  const index=readFileSync(join(base,'index.html'),'utf8');
  assert.ok(index.includes('>Dark</button>'),'The initial theme switch is a text label');
  assert.ok(index.includes('id="projects-grid"'),'Projects remain accessible');
});
