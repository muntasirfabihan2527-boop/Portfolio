(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const nav = document.querySelector('.primary-nav');
  const menu = document.querySelector('.menu-toggle');
  const projectRoot = document.querySelector('#project-database');
  const projects = window.portfolioProjects || [];
  const github = 'https://github.com/muntasirfabihan2527-boop/';
  const clean = (value) => String(value ?? '').trim();
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' })[c]);

  let savedTheme = null;
  try { savedTheme = localStorage.getItem('muntasir-theme'); } catch { /* Theme still works if storage is blocked. */ }
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    themeButton.setAttribute('aria-pressed', String(light));
    themeButton.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    themeButton.querySelector('.theme-label').textContent = light ? 'Dark' : 'Light';
    document.querySelector('meta[name="theme-color"]').content = light ? '#f6f8fc' : '#0b1020';
    dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: { light, accent: light ? '#0f766e' : '#93f0da' } }));
  }
  syncTheme();
  themeButton.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('muntasir-theme', root.dataset.theme); } catch { /* Keep the change for this page view. */ } syncTheme(); });
  document.querySelector('.dock-theme').addEventListener('click', () => themeButton.click());

  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); menu.setAttribute('aria-label', open ? 'Open menu' : 'Close menu'); nav.classList.toggle('open', !open); });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu'); }));
  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const navObserver = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) navLinks.forEach((a) => a.classList.toggle('active', a.hash === '#' + entry.target.id)); }), { rootMargin: '-35% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => navObserver.observe(s));
  const progress = document.querySelector('.scroll-progress span');
  addEventListener('scroll', () => { const max = root.scrollHeight - innerHeight; progress.style.width = (max ? scrollY / max * 100 : 0) + '%'; }, { passive: true });

  // Keep visible page order aligned with the navigation.
  const order = ['home','about','education','skills','projects','experience','roadmap','beyond','contact'];
  order.forEach((id) => { const section = document.getElementById(id); if (section) document.querySelector('main').append(section); });
  let activeFilter = 'All', search = '', activeSkill = '';
  const repoHref = (p) => p.repo ? github + encodeURIComponent(p.repo) : '';
  const visibleProjects = () => projects.filter((p) => {
    if (p.hidden) return false;
    const matches = p.title.toLowerCase().includes(search) || clean(p.description).toLowerCase().includes(search);
    return matches && (activeFilter === 'All' || p.categories.includes(activeFilter));
  });
  const statusChip = (p) => clean(p.status) ? '<span class="property-chip">' + esc(clean(p.status)) + '</span>' : '';
  const stackChip = (tag) => {
    const icon = tag === 'C' ? '<span class="chip-letter" aria-hidden="true">C</span>' : tag === 'AI' || tag === 'Explainable AI' ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2m0-9.2-9.2 9.2"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="4" cy="8" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="12" cy="12" r="2"/><path d="m6 7 4-2m-4 4 4 2"/></svg>';
    return '<span class="property-chip stack-chip">' + icon + esc(clean(tag)) + '</span>';
  };
  const renderProject = (p) => {
    const artwork = window.portfolioProjectArt?.[p.visual] || '';
    const demoButton = p.demo === 'manufacturing' ? '<button data-demo="manufacturing">Open prototype</button>' : p.demo === 'library' ? '<button data-demo="library">Open concept demo</button>' : p.demo === 'visualizer' ? '<button data-open-visualizer>Open visualizer</button>' : '';
    const demoLabel = p.demo ? '<p class="prototype-label">Interactive prototype with sample data</p>' : '';
    const codeLink = p.repo ? '<a href="' + esc(repoHref(p)) + '" target="_blank" rel="noreferrer">View code <span aria-hidden="true">↗</span></a>' : '';
    const caption = {manufacturing:'Connected systems',library:'Library workflow',search:'Search algorithm',thinking:'New perspectives'}[p.visual] || 'Project illustration';
    const status = p.status ? statusChip(p) : '';
    const description = clean(p.description) ? '<p>' + esc(clean(p.description)) + '</p>' : '';
    const stack = (p.stack || []).length ? '<div class="project-properties">' + p.stack.map(stackChip).join('') + '</div>' : '';
    return '<article class="project-item" data-project="' + esc(p.id) + '" data-status="' + esc(clean(p.status)) + '" data-art="' + esc(p.visual) + '"><div class="project-cover"><div class="project-art-frame">' + artwork + '</div><span class="project-cover-caption">' + esc(caption) + '</span></div><div class="project-item-body"><div class="project-title-row"><h3>' + esc(p.title) + '</h3>' + status + '</div>' + description + demoLabel + stack + '<div class="project-item-actions"><button data-open-project="' + esc(p.id) + '">Project details</button>' + demoButton + codeLink + '</div></div></article>';
  };
  const renderProjects = () => {
    const list = visibleProjects();
    const skillMatchVisible=activeSkill&&list.some((p)=>(window.portfolioSkillMap[activeSkill]||[]).includes(p.id));
    const boardGroups = [['In progress', list.filter((p) => p.status === 'Ongoing')], ['Repositories', list.filter((p) => p.status === 'Repository')], ['Study', list.filter((p) => p.status === 'Study')], ['Other', list.filter((p) => !p.status)]];
    const boardMarkup = boardGroups.filter(([, items]) => items.length).map(([title, items]) => '<div class="board-column"><h3>' + esc(title) + '</h3>' + items.map(renderProject).join('') + '</div>').join('');
    projectRoot.innerHTML = ((document.querySelector('.board-view') ? boardMarkup : list.map(renderProject).join('')) || '<p class="muted">No projects match your search.</p>') + (activeSkill&&!skillMatchVisible?'<p class="no-skill">No project uses this yet, still learning.</p>':'');
    if (activeSkill) projectRoot.querySelectorAll('.project-item').forEach((card) => {
      const p = projects.find((item) => item.id === card.dataset.project);
      const match = (window.portfolioSkillMap[activeSkill] || []).includes(p.id);
      card.classList.toggle('dimmed', !match);
      card.classList.toggle('skill-match', match);
    });
  };
  renderProjects();
  document.querySelectorAll('.filter-chip').forEach((button)=>{button.setAttribute('aria-pressed',String(button.classList.contains('active')));button.addEventListener('click',()=>{activeFilter=button.dataset.filter;document.querySelectorAll('.filter-chip').forEach((b)=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});renderProjects()})});
  document.querySelector('#project-search').addEventListener('input',(e)=>{search=e.target.value.toLowerCase();renderProjects()});
  document.querySelectorAll('.view-button').forEach((button)=>{button.setAttribute('aria-pressed',String(button.classList.contains('active')));button.addEventListener('click',()=>{projectRoot.className='project-database '+button.dataset.view+'-view';document.querySelectorAll('.view-button').forEach((b)=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});renderProjects()})});
  const modal = (id, opener) => { const d=document.getElementById(id);d.returnFocus=opener;d.showModal();d.querySelector('[data-close-dialog]')?.focus(); };
  const drawer=document.querySelector('#project-drawer');
  projectRoot.addEventListener('click',(event)=>{
    const demo=event.target.closest('[data-demo]');if(demo){loadDemo(demo.dataset.demo,demo);return}
    const visual=event.target.closest('[data-open-visualizer]');if(visual){modal('algorithm-dialog',visual);return}
    const button=event.target.closest('[data-open-project]');if(!button)return;
    const p=projects.find((item)=>item.id===button.dataset.openProject);
    document.querySelector('#drawer-title').textContent=p.title;
    const fields=[['What it is',p.description],['My role',p.ownerRole],['What I learned',p.learned]].filter(([,value])=>clean(value));
    const fieldMarkup=fields.length?'<div class="drawer-fields">'+fields.map(([heading,value])=>'<section><h3>'+esc(heading)+'</h3><p>'+esc(clean(value))+'</p></section>').join('')+'</div>':'';
    document.querySelector('#drawer-body').innerHTML=fieldMarkup+(p.demo?'<p class="prototype-label">Interactive prototype with sample data</p>':'')+(p.repo?'<a class="button button-primary" href="'+esc(repoHref(p))+'" target="_blank" rel="noreferrer">Open code ↗</a>':'');
    modal('project-drawer',button);
  });
  const demoControllers = {};
  async function loadDemo(name, opener) {
    const dialog=document.getElementById(name+'-dialog');
    modal(name+'-dialog',opener);
    if(dialog.dataset.loaded){demoControllers[name]?.open?.();return}
    dialog.dataset.loaded='true';
    try {
      const module=await import('./demos/'+name+'-demo.js');
      demoControllers[name]=module.mount(document.getElementById(name+'-demo-root'));
      demoControllers[name]?.open?.();
    } catch {
      delete dialog.dataset.loaded;
      document.getElementById(name+'-demo-root').innerHTML='<p role="alert">This prototype could not load. Close this dialog and try again.</p>';
    }
  }
  document.querySelectorAll('dialog [data-close-dialog]').forEach((b)=>b.addEventListener('click',()=>b.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach((d)=>d.addEventListener('close',()=>{if(d.returnFocus?.isConnected)d.returnFocus.focus();if(d.id==='algorithm-dialog')pauseSearch();if(d.id==='manufacturing-dialog')demoControllers.manufacturing?.close?.()}));

  const groups={Programming:['C','Java','Python','JavaScript'], 'Web & data':['HTML','CSS','SQL','Databases'], Engineering:['Algorithms','OOP','Requirements & UML','Networking'], 'Ways of working':['Problem solving','Communication','Collaboration']};
  const skillRoot=document.querySelector('#skill-map');
  skillRoot.innerHTML=Object.entries(groups).map(([title,items])=>'<section class="skill-group"><h3>'+esc(title)+'</h3>'+items.map((skill)=>'<button class="skill-button" aria-pressed="false" data-skill="'+esc(skill)+'">'+esc(skill)+'<span>'+esc((window.skillLevels||{})[skill]||'Foundational')+'</span></button>').join('')+'</section>').join('');
  skillRoot.addEventListener('click',(e)=>{const b=e.target.closest('[data-skill]');if(!b)return;activeSkill=b.getAttribute('aria-pressed')==='true'?'':b.dataset.skill;skillRoot.querySelectorAll('.skill-button').forEach((s)=>s.setAttribute('aria-pressed',String(s===b&&!!activeSkill)));renderProjects()});

  const lightbox=document.querySelector('#lightbox');
  document.querySelectorAll('.gallery-photo').forEach((b)=>b.addEventListener('click',()=>{const img=lightbox.querySelector('img');img.src=b.dataset.full;img.alt=b.querySelector('img').alt;modal('lightbox',b)}));

  const values=[3,12,5,7,9,2,14];let pointer=-1, timer=null, paused=false, searchDone=false;
  const targetInput=document.querySelector('#search-target'), message=document.querySelector('#search-message');
  const drawArray=()=>{document.querySelector('#array-visual').innerHTML=values.map((v,i)=>'<span class="array-cell '+(i<pointer?'checked ': '')+(i===pointer?(v===Number(targetInput.value)?'found':'current'):'')+'" aria-label="Index '+i+', value '+v+'">'+v+'</span>').join('')};
  function pauseSearch(){clearTimeout(timer);timer=null;paused=true}
  const resetSearch=()=>{pauseSearch();searchDone=false;pointer=-1;message.textContent='Choose a numeric target, then start or step through the array.';drawArray()};
  const step=()=>{if(searchDone)return false;const value=targetInput.value.trim();if(!/^-?\d+$/.test(value)){message.textContent='Enter a whole-number target.';targetInput.focus();return false}paused=true;clearTimeout(timer);pointer++;if(pointer>=values.length){searchDone=true;message.textContent='Target not found after checking every item.';drawArray();return false}drawArray();if(values[pointer]===Number(value)){searchDone=true;message.textContent='Found '+value+' at index '+pointer+'.';return false}message.textContent='Checked index '+pointer+': '+values[pointer]+'.';return true};
  const play=()=>{if(!/^-?\d+$/.test(targetInput.value.trim())){message.textContent='Enter a whole-number target.';targetInput.focus();return}paused=false;const tick=()=>{if(paused)return;if(step()){paused=false;timer=setTimeout(tick,Number(document.querySelector('#search-speed').value))}else paused=true};if(pointer<0)pointer=-1;tick()};
  document.querySelector('#run-search').addEventListener('click',()=>{resetSearch();play()});
  document.querySelector('#step-search').addEventListener('click',()=>step());
  document.querySelector('#pause-search').addEventListener('click',()=>pauseSearch());
  document.querySelector('#reset-search').addEventListener('click',resetSearch);
  document.querySelector('#search-speed').addEventListener('input',(e)=>document.querySelector('#speed-label').textContent=e.target.value+' ms');
  targetInput.addEventListener('input',resetSearch);
  drawArray();

  const palette=document.querySelector('#command-palette'), input=document.querySelector('#command-input'), results=document.querySelector('#command-results');
  const commands=[...document.querySelectorAll('main section[id]')].map((s)=>({label:s.querySelector('h1,h2')?.textContent.trim()||s.id,href:'#'+s.id}));
  projects.filter((p)=>!p.hidden).forEach((p)=>commands.push({label:p.title,href:'#projects',project:p.id}));
  let selected=0;
  const drawCommands=()=>{const matching=commands.filter((x)=>x.label.toLowerCase().includes(input.value.toLowerCase()));selected=Math.min(selected,Math.max(0,matching.length-1));results.innerHTML=matching.map((x,i)=>'<button class="command-result '+(i===selected?'selected':'')+'" data-index="'+i+'">'+esc(x.label)+'</button>').join('');results.dataset.items=JSON.stringify(matching.map((x)=>({href:x.href,project:x.project})))};
  const openPalette=()=>{input.value='';selected=0;drawCommands();palette.showModal();input.focus()};
  document.querySelector('#open-command').addEventListener('click',openPalette);
  input.addEventListener('input',()=>{selected=0;drawCommands()});
  input.addEventListener('keydown',(e)=>{const count=results.querySelectorAll('button').length;if((e.key==='ArrowDown'||e.key==='ArrowUp')&&count){e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+count)%count;drawCommands()}if(e.key==='Enter')results.querySelectorAll('button')[selected]?.click()});
  results.addEventListener('click',(e)=>{const b=e.target.closest('[data-index]');if(!b)return;const x=JSON.parse(results.dataset.items)[Number(b.dataset.index)];palette.close();if(x.project){location.hash=x.href;setTimeout(()=>document.querySelector('[data-open-project="'+x.project+'"]').click(),450)}else location.hash=x.href});
  addEventListener('keydown',(e)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}});

})();
