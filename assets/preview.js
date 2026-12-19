(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const tr=(en,ur)=>el('lang').textContent.trim()==='English'?ur:en;
  const ids=['site','url','title','desc'];
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function render(){
    const [site,url,title,desc]=ids.map(id=>el(id).value.trim().replace(/\s+/g,' '));
    let path='https://example.com',domain='',invalid=false;
    if(url)try{
      const u=new URL(url);
      if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error();
      path=u.origin+u.pathname.split('/').filter(Boolean).map(x=>' › '+x).join('');
      domain=u.hostname;
    }catch{invalid=true;}
    el('siteLine').textContent=site||domain||'Example Store';
    el('pathLine').textContent=path;
    el('titleLine').textContent=title||tr('Your page title','Aapka title');
    el('descLine').textContent=desc||tr('Add a short description to see your preview.','Preview ke liye description likhein.');
    for(const id of ['title','desc'])el(id+'Count').textContent=Array.from(el(id).value).length+tr(' characters',' haroof');
    el('code').value=[title&&'<title>'+escape(title)+'</title>',desc&&'<meta name="description" content="'+escape(desc)+'">'].filter(Boolean).join('\n');
    el('copy').disabled=!el('code').value;
    el('copyState').textContent='';
    const cut=['titleLine','descLine'].some(id=>el(id).scrollHeight>el(id).clientHeight+1);
    el('feedback').textContent=invalid?tr('Use a full public URL starting with https:// or http://.','Poora public URL https:// ya http:// ke saath likhein.'):cut?tr('Some text is cut off at this width. Put the most useful detail first.','Kuch alfaaz chup rahe hain. Aham baat shuru mein likhein.'):'';
  }
  ids.forEach(id=>el(id).oninput=render);
  function set(values){ids.forEach((id,i)=>el(id).value=values[i]||'');render();}
  el('clear').onclick=()=>{set([]);el('site').focus();};
  el('sample').onclick=()=>set(['Example Store','https://example.com/cables/usb-c','USB-C cables in Pakistan | 1 m and 2 m','Compare connector types and prices. See which cable is included in each pack before you order.']);
  for(const id of ['desktop','mobile'])el(id).onclick=()=>{
    el('snippet').classList.toggle('mobile',id==='mobile');
    for(const item of ['desktop','mobile'])el(item).setAttribute('aria-pressed',String(item===id));render();
  };
  el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(el('code').value);el('copyState').textContent=tr('Copied.','Copy ho gaya.');}
    catch{el('code').select();el('copyState').textContent=tr('Text selected. Use Copy on your device.','Text select ho gaya. Apne device par Copy karein.');}
  };
  window.addEventListener('resize',render);
  document.addEventListener('hub-language',render);
  render();
})();
