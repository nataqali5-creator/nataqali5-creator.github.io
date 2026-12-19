(() => {
  'use strict';
  const root = document.documentElement;
  const get = id => document.getElementById(id);
  const all = s => [...document.querySelectorAll(s)];
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem('na-'+key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem('na-'+key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  let ur = read('lang','en') === 'ur';
  const tr = (en,urdu) => ur ? urdu : en;
  let refresh = () => {};
  function language(){
    all('[data-ur]').forEach(el=>{
      if(!el.dataset.en) el.dataset.en = el.textContent;
      el.textContent = tr(el.dataset.en,el.dataset.ur);
      el.lang = tr('en','ur-Latn');
    });
    get('lang').querySelector('span').textContent = tr('Roman Urdu','English');
    get('lang').setAttribute('aria-label',tr('Switch to Roman Urdu','Switch to English'));
    refresh();
    document.dispatchEvent(new CustomEvent('hub-language',{detail:ur}));
  }
  get('lang').onclick = () => { ur=!ur;write('lang',ur?'ur':'en');language(); };
  const menu = get('menu'), nav = get('navigation');
  function toggle(open){
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  menu.onclick = () => toggle(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{ if(!menu.contains(e.target))toggle(false); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus();}
  });
  const portrait=document.querySelector('.identity-portrait');
  if(portrait){
    const hide=()=>{ portrait.hidden=true;get('about').style.gridTemplateColumns='1fr'; };
    portrait.addEventListener('error',hide);
    if(portrait.complete&&!portrait.naturalWidth)hide();
  }
  if(get('search')){
    const cards = all('.tile'), tabs = all('[data-cat]'), search = get('search');
    const saved = read('saved',[]);
    const pins = new Set(Array.isArray(saved)? saved.filter(id=>cards.some(c=>c.id===id)):[]);
    let category='resources',limit=9;
    const terms=new Map(cards.map(c=>[c,(c.textContent+' '+c.dataset.terms+' '+c.querySelector('[data-ur]').dataset.ur+' '+c.dataset.group).toLowerCase()]));
    function render(){
      const words=search.value.toLowerCase().trim().split(/\s+/);
      let count=0;
      for(const card of cards){
        const on=pins.has(card.id), pin=card.querySelector('.pin');
        pin.setAttribute('aria-pressed',String(on));
        pin.title=(on?tr('Unsave ','Hataein '):tr('Save ','Mehfooz karein '))+card.querySelector('h3').textContent;
        pin.setAttribute('aria-label',pin.title);
        const match=(category==='resources'||card.dataset.group===category||(category==='saved'&&on)) && words.every(w=>terms.get(card).includes(w));
        card.hidden=!match||++count>limit;
      }
      tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.cat===category)));
      get('savedCount').textContent=pins.size||'';
      get('amount').textContent=tr('Showing '+Math.min(count,limit)+' of '+count+' resources',count+' mein se '+Math.min(count,limit)+' resources');
      get('live').textContent=get('amount').textContent;
      get('more').hidden=count<=limit;
      get('more').textContent=tr('Show more resources','Aur dekhein');
      get('reset').textContent=tr('Show all resources','Sab dekhein');
      const empty=document.querySelector('.empty');
      empty.hidden=!!count;
      const noPins=category==='saved'&&!pins.size;
      empty.querySelector('h3').textContent=noPins?tr('No bookmarks yet','Abhi kuch save nahi hua'):tr('No matches here','Koi nateeja nahi mila');
      empty.querySelector('p').textContent=noPins?tr('Select the bookmark on a card to keep it in this browser.','Card par bookmark dabayein. Link isi browser mein rahega.'):tr('Try a shorter search or choose All.','Chhota lafz likhein ya Sab chunein.');
      search.setAttribute('aria-label',tr('Find resources','Resources dhoondein'));
      search.placeholder=tr('Search tools and guides…','Tools aur guides dhoondein…');
    }
    refresh=render;
    function choose(cat){
      category=cat;limit=9;search.value='';render();
    }
    tabs.forEach(t=>t.onclick=()=>{
      category=t.dataset.cat;limit=9;render();
      history.replaceState(null,'','#'+category);
    });
    get('reset').onclick=()=>{choose('resources');history.replaceState(null,'','#resources');search.focus();};
    get('more').onclick=()=>{
      const before=cards.filter(c=>c.hidden);limit+=9;render();
      before.find(c=>!c.hidden)?.querySelector('a').focus({preventScroll:true});
    };
    search.oninput=()=>{limit=9;render();};
    document.addEventListener('keydown',e=>{
      if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,select,[contenteditable]')){
        e.preventDefault();search.focus();
      }
    });
    cards.forEach(card=>card.querySelector('.pin').onclick=()=>{
      const id=card.id;
      if(pins.has(id))pins.delete(id);else pins.add(id);
      const persisted=write('saved',[...pins]);render();
      const warning=get('storage-warning');
      warning.hidden=persisted;
      warning.textContent=tr('Storage is unavailable. Bookmarks last only while this page is open.','Storage band hai. Bookmarks sirf yeh page khula rehne tak rahenge.');
      get('live').textContent=persisted?(pins.has(id)?tr('Saved in this browser','Is browser mein save ho gaya'):tr('Removed from saved','Bookmark hata diya')):warning.textContent;
      if(card.hidden)tabs.find(t=>t.dataset.cat===category)?.focus();
    });
    function navigate(){
      const id=location.hash.slice(1);
      if(!id)return;
      if(tabs.some(t=>t.dataset.cat===id)||id==='work'){
        choose(id==='work'?'resources':id);
        get('resources').scrollIntoView();return;
      }
      const el=get(id);
      if(!el)return;
      if(el.matches('.tile')){category='resources';limit=cards.length;search.value='';render();}
      const parent=el.closest('details');
      if(parent)parent.open=true;
      el.scrollIntoView();
    }
    window.addEventListener('hashchange',navigate);
    all('a[href^="/#"],a[href^="#"]').forEach(el=>el.addEventListener('click',()=>{
      if(location.hash===el.hash)requestAnimationFrame(navigate);
    }));
    if(location.hash)requestAnimationFrame(navigate);
  }
  root.classList.add('ready');
  language();
})();
