/* Shared navigation, evidence viewing and project interactions.
   No visitor input is sent to a network service. */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  const $ = (s, base = doc) => base.querySelector(s);
  const $$ = (s, base = doc) => Array.from(base.querySelectorAll(s));
  const home = doc.body.classList.contains('editorial-home');

  function switchTheme(){
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('portfolio-theme-reference', next); } catch(e) {}
    updateThemeButtons();
  }
  function updateThemeButtons(){
    $$('.theme-toggle').forEach(b => {
      b.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} mode`);
      b.title = b.getAttribute('aria-label');
      b.innerHTML = root.dataset.theme === 'dark' ? '<span aria-hidden="true">☀</span>' : '<span aria-hidden="true">◐</span>';
    });
  }
  function setupNavigation(){
    if(!home){
      const oldNav = $('body > nav');
      if(oldNav){
        const sectionNames = [['engineering-brief','Problem'],['architecture','Design'],['interactive-lab','Lab'],['system','System'],['work','Work'],['controls','Control'],['implementation','Implementation'],['enclosure','Enclosure'],['testing','Testing'],['proof','Testing'],['verification','Verification'],['results','Results'],['final-demo','Final demo']];
        const links = sectionNames.filter(([id])=>!!doc.getElementById(id)).slice(0,4);
        const shell=doc.createElement('div');shell.className='floating-nav-shell';shell.id='site-nav';
        oldNav.parentNode.insertBefore(shell, oldNav);shell.appendChild(oldNav);
        oldNav.className='floating-nav';oldNav.setAttribute('aria-label','Project navigation');
        oldNav.innerHTML=`<a class="wordmark" href="index.html" aria-label="Home">S<span class="wordmark-dot">.</span> Amanuel</a><div class="nav-items" id="nav-items"><a href="index.html#work">All projects</a>${links.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}</div><div class="nav-actions"><button class="icon-button theme-toggle" type="button" aria-label="Switch colour theme" title="Switch colour theme"><span aria-hidden="true">◐</span></button><a class="nav-cta" href="index.html#work">Portfolio ↗</a><button class="icon-button menu-toggle" type="button" aria-label="Open navigation" aria-controls="nav-items" aria-expanded="false"><span class="menu-lines" aria-hidden="true"></span></button></div>`;
      }
    }
    $$('.theme-toggle').forEach(b=>b.addEventListener('click',switchTheme));
    const menu=$('.menu-toggle'), links=$('.nav-items');
    if(menu && links){
      menu.addEventListener('click',()=>{
        const open=links.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
      });
      $$('a',links).forEach(a=>a.addEventListener('click',()=>{links.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}));
      doc.addEventListener('keydown',e=>{if(e.key==='Escape'){links.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}});
    }
    updateThemeButtons();
  }

  function setupFilters(){
    const buttons=$$('.filter-pill[data-filter]'), cards=$$('.project-card[data-category]');
    buttons.forEach(btn=>btn.addEventListener('click',()=>{
      const chosen=btn.dataset.filter;
      buttons.forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
      let shown=0;
      cards.forEach(card=>{const matched=chosen==='all'||card.dataset.category.split(' ').includes(chosen);card.hidden=!matched;if(matched)shown++;});
      const empty=$('#project-empty');if(empty)empty.hidden=shown!==0;
    }));
  }

  const modelFiles={
    enclosure:{src:'assets/models/signalforge-enclosure.glb',label:'Rev B enclosure, closed'},
    exploded:{src:'assets/models/signalforge-enclosure-exploded.glb',label:'Rev B enclosure, exploded'},
    pcb:{src:'assets/models/signalforge-pcb-assembly.glb',label:'PCB STEP-derived view with simplified component geometry'}
  };
  let modelLibPromise;
  function loadModelLibrary(){
    if(customElements.get('model-viewer'))return Promise.resolve();
    if(modelLibPromise)return modelLibPromise;
    modelLibPromise=new Promise((resolve,reject)=>{
      const s=doc.createElement('script');s.type='module';
      s.src='https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
      s.addEventListener('error',()=>{s.remove();reject(new Error('The optional 3D viewer could not be loaded. CAD files remain available on GitHub.'));}, {once:true});
      s.addEventListener('load',()=>customElements.whenDefined('model-viewer').then(resolve,reject),{once:true});
      doc.head.appendChild(s);
    });
    modelLibPromise=modelLibPromise.catch(error=>{modelLibPromise=undefined;throw error;});
    return modelLibPromise;
  }
  function setupModel(hostId,loadId){
    const host=doc.getElementById(hostId),load=doc.getElementById(loadId);
    if(!host || !load)return;
    const area=host.closest('.lab-layout') || host.parentElement;
    let selected='enclosure',started=false;
    const controls=$$('[data-model]',area);
    function choose(which){
      selected=which;
      controls.forEach(x=>{const yes=x.dataset.model===which;x.classList.toggle('is-selected',yes);x.setAttribute('aria-pressed',String(yes));});
      const viewer=$('model-viewer',host);
      if(viewer){viewer.setAttribute('src',modelFiles[which].src);viewer.setAttribute('alt',modelFiles[which].label);}
    }
    controls.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.model)));
    load.addEventListener('click',async()=>{
      if(started)return;started=true;
      const label=load.textContent;load.disabled=true;load.textContent='Loading 3D viewer…';
      try{
        await loadModelLibrary();
        const mv=doc.createElement('model-viewer');
        mv.setAttribute('camera-controls','');mv.setAttribute('auto-rotate','');mv.setAttribute('auto-rotate-delay','3000');mv.setAttribute('rotation-per-second','12deg');
        mv.setAttribute('shadow-intensity','0.65');mv.setAttribute('exposure','1.15');mv.setAttribute('interaction-prompt','auto');
        mv.setAttribute('aria-label',modelFiles[selected].label);mv.setAttribute('alt',modelFiles[selected].label);
        mv.setAttribute('src',modelFiles[selected].src);
        mv.addEventListener('error',()=>{const notice=doc.createElement('p');notice.className='model-help';notice.textContent='Model failed to load. Use the CAD download link for the original files.';host.appendChild(notice);});
        host.replaceChildren(mv);
        const notice=doc.createElement('span');notice.className='model-help';notice.textContent='Drag to rotate. Scroll or pinch to zoom.';host.appendChild(notice);
      }catch(e){started=false;load.disabled=false;load.textContent=label;host.querySelectorAll('.model-help').forEach(n=>n.remove());const notice=doc.createElement('p');notice.className='model-help';notice.textContent=e.message;host.appendChild(notice);}
    });
  }
  function setupSignalforgeModel(){
    if(home || !location.pathname.endsWith('/signalforge.html'))return;
    const target=$('#enclosure .container')||$('#enclosure');if(!target)return;
    const section=doc.createElement('div');section.className='sf-inline-model';
    section.innerHTML=`<h3>Explore the actual 3D models</h3><p>Interactive geometry exported from the PCB STEP assembly and Rev B enclosure. Models use simplified display colours; the complete engineering CAD remains in GitHub.</p><div class="lab-layout"><div class="lab-view" id="signalforge-detail-model"><img src="assets/signalforge/SignalForge_Enclosure_RevB_Exploded.jpg" alt="Rev B enclosure CAD preview"><div class="lab-load"><span>3D CAD VIEW</span><p>The model loads only when selected.</p><button class="button button-light" type="button" id="signalforge-detail-load">Open 3D model ↗</button></div></div><div class="lab-panel"><div class="panel-index">ACTUAL PROJECT GEOMETRY</div><h3>Board and enclosure</h3><p>Rotate and inspect the case or PCB model. Use the original CAD for engineering dimensions and verification.</p><div class="model-choices" role="group" aria-label="Choose model"><button type="button" data-model="enclosure" class="model-choice is-selected" aria-pressed="true">Enclosure, closed</button><button type="button" data-model="exploded" class="model-choice" aria-pressed="false">Exploded enclosure</button><button type="button" data-model="pcb" class="model-choice" aria-pressed="false">PCB assembly</button></div><a class="subtle-link" href="https://github.com/simonamanuel/SignalForge_FPGA_DAQ/tree/main/enclosure" target="_blank" rel="noopener noreferrer">Original engineering CAD ↗</a></div></div>`;
    target.appendChild(section);
    setupModel('signalforge-detail-model','signalforge-detail-load');
  }

  function setupLightbox(){
    let box=$('#site-lightbox');
    if(!box){box=doc.createElement('div');box.id='site-lightbox';box.className='lightbox';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Image viewer');box.innerHTML='<button type="button" class="lightbox-close" aria-label="Close image viewer">×</button><button type="button" class="lightbox-prev" aria-label="Previous image">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lightbox-next" aria-label="Next image">›</button>';doc.body.appendChild(box);}
    const candidates=$$('main figure img').filter(img => !img.closest('a') && !img.closest('.lab-view') && !img.closest('model-viewer'));
    let index=0,opener=null;
    const out=$('img',box),caption=$('figcaption',box);
    function show(i){if(!candidates.length)return;index=(i+candidates.length)%candidates.length;const img=candidates[index];out.src=img.currentSrc||img.src;out.alt=img.alt||'Project image';caption.textContent=img.closest('figure')?.querySelector('figcaption')?.textContent.trim() || img.alt || '';}
    function open(i){opener=doc.activeElement;show(i);box.hidden=false;doc.body.style.overflow='hidden';$('.lightbox-close',box)?.focus();}
    function close(){box.hidden=true;doc.body.style.overflow='';out.removeAttribute('src');if(opener?.focus)opener.focus();}
    candidates.forEach((img,i)=>{img.style.cursor='zoom-in';img.setAttribute('tabindex','0');img.setAttribute('role','button');img.setAttribute('aria-label',`Enlarge image: ${img.alt||'Project image'}`);img.addEventListener('click',()=>open(i));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});});
    $('.lightbox-close',box)?.addEventListener('click',close);
    $('.lightbox-prev',box)?.addEventListener('click',()=>show(index-1));
    $('.lightbox-next',box)?.addEventListener('click',()=>show(index+1));
    box.addEventListener('click',e=>{if(e.target===box)close();});
    doc.addEventListener('keydown',e=>{if(box.hidden)return;if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(index-1);else if(e.key==='ArrowRight')show(index+1);else if(e.key==='Tab'){const all=$$('button',box);const at=all.indexOf(doc.activeElement);if(e.shiftKey&&at===0){e.preventDefault();all.at(-1).focus();}else if(!e.shiftKey&&at===all.length-1){e.preventDefault();all[0].focus();}}});
  }

  function setupArchitectureExplorer(){
    if(home)return;
    const diagram=$('.sf-flow[aria-label="SignalForge data path"]') || $('.sf-flow[aria-label="System architecture diagram"]');
    if(!diagram)return;
    const notes={
      'Two BNC inputs':'Two analogue inputs enter the board through BNC connectors. Their mating clearance in the enclosure still needs a physical fit review.',
      'Analog conditioning':'The front-end circuitry uses OPA2320 and OPA320 stages ahead of conversion. Accuracy, noise and input range are not yet measured.',
      'ADS7253 ADC':'The dual ADC controller uses internal reference configuration 0x8240 and a 16 ms startup hold. Its electrical supply envelope needs further qualification.',
      'ECP5 FPGA':'The ECP5 implementation includes acquisition, triggering, filtering and FFT processing, with verified internal clock targets in the saved route.',
      'FT232H USB':'An FT232H synchronous FIFO handles planned host transfer. External setup/hold timing remains open for vendor-qualified signoff.',
      'Python host':'Python tools decode and check packets, measurements and data exports using the simulated communication stream.'
    };
    const panel=doc.createElement('p');panel.className='architecture-detail';panel.setAttribute('aria-live','polite');panel.textContent='Select a system block to see the related design note.';
    $$('span',diagram).forEach(node=>{
      const label=node.textContent.trim();const note=notes[label];if(!note)return;
      const button=doc.createElement('button');button.type='button';button.className='architecture-node';button.textContent=label;
      button.addEventListener('click',()=>{panel.textContent=note;$$('.architecture-node',diagram).forEach(x=>x.setAttribute('aria-pressed',String(x===button)));});
      node.replaceWith(button);
    });
    diagram.insertAdjacentElement('afterend',panel);
  }
  function setupFoldableEvidence(){
    if(home)return;
    const blocks=$$('.case-brief-grid article');
    // Cards are intentionally readable without JavaScript; make no important content dependent on expansion.
    blocks.forEach(block=>block.setAttribute('data-evidence-card',''));
  }
  setupNavigation();
  setupFilters();
  setupModel('model-view-host','load-model');
  setupSignalforgeModel();
  setupLightbox();
  setupArchitectureExplorer();
  setupFoldableEvidence();
})();
