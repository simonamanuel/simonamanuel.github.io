/* Shared navigation, evidence viewing and grounded portfolio guide.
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
    try { localStorage.setItem('portfolio-theme', next); } catch(e) {}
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

  const facts=[
    {terms:['signalforge interactive lab','signal processing demo','waveform demo','moving average','ma4','ma8','interactive acquisition'],answer:'The SignalForge case study includes a browser-only acquisition demonstration adapted from the verified project source: the Python host sample generator and signed Verilog moving-average filter. You can choose a channel, input frequency, filter and illustrative trigger threshold. It is a software visualization, not live FPGA hardware, a cycle-accurate RTL run or physical measurements.',label:'Open the SignalForge interactive lab',href:'signalforge.html#interactive-lab'},
    {terms:['signalforge','fpga','verilog','adc','fft','ftdi','usb','clock domain','digital signal','dsp'],answer:'SignalForge combines two BNC inputs, analogue conditioning, an ADS7253 ADC, ECP5 FPGA, FT232H USB and Python host tools. The Verilog design includes capture, triggering, filtering, FFT and clock-domain FIFO transfer. RTL and host tests passed in simulation; the board is not fabricated.',label:'SignalForge engineering case study',href:'signalforge.html'},
    {terms:['enclosure','housing','autocad','cad','mechanical','3d model','step','stl'],answer:'The SignalForge Rev B enclosure uses a 156 × 128 × 42.5 mm case with removable lid and mounting posts for the 140 × 100 mm PCB. Actual CAD models were used to reposition BNC openings. The USB connector body was missing from the fit model, so that opening still needs validation.',label:'SignalForge enclosure CAD',href:'signalforge.html#enclosure'},
    {terms:['fabricated','manufacture','physical test','tested signalforge','production','is signalforge','verified','verification'],answer:'SignalForge has passed documented simulation, FPGA internal timing, Python tests and saved KiCad checks. It has not been fabricated or physically tested. External ADC/FTDI timing, power-delivery and manufacturer reviews remain open.',label:'SignalForge verification and limitations',href:'signalforge.html#verification'},
    {terms:['gridlab','power distribution','feeder','transformer','load flow','pandapower','power system','protection'],answer:'GRIDLAB is a Python/pandapower model of a fictional 13.8 kV supply, 500 kVA transformer, 600 V bus and three feeders. It lets visitors explore loading, switching and simplified fault response. The 12 automated tests cover selected simulation behaviour, not real protection coordination.',label:'GRIDLAB case study',href:'gridlab.html'},
    {terms:['water','plc','scada','ignition','modbus','pump','automation','instrumentation','structured text'],answer:'The Water Treatment project uses OpenPLC Structured Text and Ignition Perspective over Modbus TCP. The simulated system includes 35/80% tank hysteresis, duty/standby pump takeover, filtration interlocks and pressure control around 400 kPa. No physical plant or industrial I/O was commissioned.',label:'Water Treatment PLC/SCADA',href:'waterplant.html'},
    {terms:['mailrover','robot','ros','parcel','locker','flask','team','capstone'],answer:'MailRover was a five-person SFU capstone robot for indoor parcel delivery. Simon led the Flask interface and PIN-controlled locker access, connected status messaging to ROS 2 navigation and helped with electrical integration. The team demonstrated a physical prototype.',label:'MailRover and final demonstration',href:'mailrover.html'},
    {terms:['stm32','microcontroller','mosfet','rs485','actuator','sensor'],answer:'The STM32 Industrial Controller is a four-layer KiCad PCB with regulated power, two analogue sensor inputs, RS-485 and two switched outputs. The saved CAD checks passed, but output-drive suitability and physical performance are not verified.',label:'STM32 controller',href:'stm32-industrial-controller.html'},
    {terms:['rf','wilkinson','microstrip','matching','radio'],answer:'The RF Signal Distribution study compares one- and three-section Wilkinson matching networks using calculations and AWRDE microstrip simulations. It includes S-parameter plots, but no fabricated or measured RF hardware.',label:'RF design study',href:'rf-combiner.html'},
    {terms:['analogue video','analog video','ntsc','oscilloscope','ltspice','waveform'],answer:'The Analog Video Display project separates NTSC timing and brightness into oscilloscope sweep and intensity signals. LTspice and bench measurements were used, including a measured horizontal timing rate of approximately 15.73 kHz.',label:'Analog Video case study',href:'analog-video.html'},
    {terms:['network','tcp','incast','ns3','cubic','bbr','queue'],answer:'The two-person data centre study compared CUBIC and BBR with FIFO, RED and FqCoDel for synchronized TCP incast. CUBIC/FqCoDel had the highest reported goodput and fairness, while BBR/FIFO and BBR/RED had the shortest median flow completion time in the tested workload.',label:'Network simulation study',href:'data-center-networks.html'},
    {terms:['svante','project controls','scheduling','cost reporting','industry experience','co-op','work experience'],answer:'At Svante, Simon supported project schedules, WBS and baseline records, labour and cost tracking, and reporting using tools such as Excel and Power BI. At Epic Safety, he tested embedded alarm hardware and connected applications. These are co-op roles, not claims of independent professional engineering licensure.',label:'Professional experience',href:'index.html#experience'},
    {terms:['epic','software test','regression','embedded testing','alarm'],answer:'At Epic Safety, Simon worked on embedded alarm panels, communication hardware and connected applications. His work included regression checks, test setup, power and communication fault scenarios, log review and bug reproduction.',label:'Professional experience',href:'index.html#experience'},
    {terms:['education','sfu','graduated','degree','credentials','eit','egbc','licensed','professional engineer'],answer:'Simon completed a BASc in Engineering Science, Electronics Engineering Option, with co-operative education at Simon Fraser University in 2026. He registered as an Engineer-in-Training with Engineers and Geoscientists BC effective October 27, 2026. EIT is not a P.Eng. licence.',label:'Education and credentials',href:'index.html#credentials'},
    {terms:['resume','résumé','cv','contact','email','linkedin','hire','role','job'],answer:'The portfolio lists engineering projects and experience relevant to electrical design, controls, instrumentation and electronics. A résumé can be requested directly by email; no public résumé file is currently hosted.',label:'Contact and résumé request',href:'index.html#contact'}
  ];
  function buildAssistantMarkup(){return `<button class="assistant-launch" type="button" aria-label="Open portfolio guide" aria-expanded="false" aria-controls="assistant-panel"><span class="assistant-orb" aria-hidden="true">✳</span> Ask about my work</button><section class="assistant-panel" id="assistant-panel" role="dialog" aria-modal="false" aria-label="Portfolio guide" hidden><div class="assistant-head"><div><small>PORTFOLIO GUIDE</small><strong>Questions about my work</strong></div><button type="button" class="assistant-close" aria-label="Close guide">×</button></div><div class="assistant-transcript" role="log" aria-live="polite" aria-relevant="additions"><p class="assistant-message">I can point you to documented projects, skills and experience. My answers come from the portfolio, not a live AI model.</p></div><div class="assistant-suggestions"><button type="button" data-question="What did you do on MailRover?">MailRover</button><button type="button" data-question="Which projects use FPGA?">FPGA projects</button><button type="button" data-question="Is SignalForge physically tested?">Verification</button></div><form class="assistant-form"><label class="visually-hidden" for="assistant-question">Ask a portfolio question</label><input id="assistant-question" maxlength="240" autocomplete="off" placeholder="Ask about a project or skill"><button type="submit" aria-label="Send question">↗</button></form><p class="assistant-disclosure">Offline project guide. No questions are sent to a server. For unanswered questions, please contact me.</p></section>`;}
  function setupAssistant(){
    let widget=$('[data-assistant]');
    if(!widget){widget=doc.createElement('div');widget.className='assistant-widget';widget.dataset.assistant='';widget.innerHTML=buildAssistantMarkup();doc.body.appendChild(widget);}
    const launch=$('.assistant-launch',widget),panel=$('.assistant-panel',widget),close=$('.assistant-close',widget),form=$('.assistant-form',widget),field=$('input',form),transcript=$('.assistant-transcript',widget);
    let previousFocus=null;const accesses=[];
    function toggle(to){const open=typeof to==='boolean'?to:panel.hidden;panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));if(open){previousFocus=doc.activeElement;field.focus();}else if(previousFocus?.focus)previousFocus.focus();}
    launch.addEventListener('click',()=>toggle());close.addEventListener('click',()=>toggle(false));
    doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false);});
    function message(body,user=false,link){
      const p=doc.createElement('p');p.className='assistant-message'+(user?' user':'');p.textContent=body;
      if(link){const a=doc.createElement('a');a.href=link.href;a.textContent=link.label+' ↗';p.appendChild(a);}
      transcript.appendChild(p);transcript.scrollTop=transcript.scrollHeight;
    }
    function answer(value){const input=String(value||'').slice(0,240).trim();if(!input)return;
      const now=Date.now();while(accesses.length&&now-accesses[0]>60000)accesses.shift();
      if(accesses.length>=12){message('Please use the project links for now or try again in a minute.');return;}accesses.push(now);
      message(input,true);
      const tokens=input.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(x=>x.length>=3);
      const scored=facts.map((f,i)=>{
        let score=0;const full=input.toLowerCase();
        for(const term of f.terms){if(full.includes(term))score+=term.length>5?3:2;else if(term.split(' ').length===1&&tokens.includes(term))score+=1;}
        if(full.includes('signalforge')&&f.href==='signalforge.html#verification'&&/(test|verif|physical|fabricat|production|working)/.test(full))score+=10;
        if(full.includes('signalforge')&&f.href==='signalforge.html#enclosure'&&/(cad|3d|enclosure|housing|autocad)/.test(full))score+=10;
        return {...f,score};
      }).sort((a,b)=>b.score-a.score);
      const best=scored[0];
      if(best&&best.score>0){message(best.answer,false,best);}
      else{message('I don’t have a verified answer for that in the portfolio. You can browse the project pages or contact Simon directly.',false,{label:'Contact Simon',href:'index.html#contact'});}
    }
    form.addEventListener('submit',e=>{e.preventDefault();answer(field.value);field.value='';field.focus();});
    $$('[data-question]',widget).forEach(b=>b.addEventListener('click',()=>answer(b.dataset.question)));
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
  setupAssistant();
  setupFoldableEvidence();
})();
