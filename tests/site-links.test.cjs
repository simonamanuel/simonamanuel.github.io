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
