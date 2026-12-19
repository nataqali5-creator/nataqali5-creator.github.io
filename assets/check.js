(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const source=el('source'),file=el('file'),report=el('report'),error=el('error');
  const tr=(en,ur)=>el('lang').textContent.trim()==='English'?ur:en;
  const maxBytes=2000000;
  let generation=0;
  const sizeError=()=>tr('Choose HTML up to 2 MB.','2 MB tak ka HTML chunein.');
  function invalidate(){
    generation++;
    report.hidden=true;
    el('findings').replaceChildren();
    error.textContent='';
  }
  source.oninput=()=>{invalidate();file.value='';};
  file.onchange=async()=>{
    const f=file.files[0];
    if(!f)return;
    invalidate();
    const request=generation;
    source.value='';
    if(f.size>maxBytes){error.textContent=sizeError();return;}
    try{
      const data=await f.text();
      if(request===generation)source.value=data;
    }catch{error.textContent=tr('Unable to read this file. Paste the HTML instead.','File nahi parhi ja saki. HTML paste karein.');}
  };
  el('sample').onclick=()=>{
    invalidate();file.value='';
    source.value='<!doctype html>\n<html lang="en">\n<head>\n  <title>Products</title>\n  <meta name="robots" content="noindex">\n</head>\n<body>\n  <h1>USB-C cables</h1>\n  <img src="cable.jpg">\n  <h3>Lengths in stock</h3>\n  <a href="/sizes">Size guide</a>\n</body>\n</html>';
    run();
  };
  el('clear').onclick=()=>{invalidate();file.value='';source.value='';source.focus();};
  function run(focus=true){
    invalidate();
    const raw=source.value.trim();
    if(!raw||!/<[a-z][^>]*>/i.test(raw)){
      error.textContent=tr('Paste HTML or try the example to see a report. This checker can’t fetch a web address.','Sirf URL ki jagah HTML paste karein. Report ke liye misaal dekhein.');
      source.focus();return;
    }
    if(new Blob([raw]).size>maxBytes){error.textContent=sizeError();return;}
    // Template contents in an isolated document are inert. Never mount imported nodes.
    const template=document.implementation.createHTMLDocument('').createElement('template');
    template.innerHTML=raw;
    const q=sel=>Array.from(template.content.querySelectorAll(sel));
    const findings=[];
    const add=(status,title,value,advice)=>findings.push({status,title,value,advice});
    const clean=s=>s.trim().replace(/\s+/g,' ').slice(0,260);
    const meta=name=>q('meta[name]').filter(m=>m.name.trim().toLowerCase()===name).map(m=>m.content.trim());
    const bots=[...meta('robots'),...meta('googlebot')];
    const blocked=bots.some(v=>/(?:^|[\s,])(noindex|none)(?:[\s,]|$)/i.test(v));
    add(blocked?'review':'info',tr('Indexing instructions','Indexing ki hidayaat'),clean(bots.join(' · '))||tr('No robots meta tag found','Robots meta tag nahi mila'),
      blocked?tr('A noindex rule is present. If this page should be public in search, review the rule with the site owner.','Noindex mila. Agar page search mein chahiye to owner se rule check karwaein.'):tr('Check the actual URL in Search Console. HTML alone cannot confirm index status.','Search Console mein asal URL check karein. Sirf HTML se indexing ka pata nahi chalta.'));
    for(const [name,values,tip] of [
      [tr('Page title','Page ka title'),q('title').filter(t=>t.namespaceURI==='http://www.w3.org/1999/xhtml').map(t=>clean(t.textContent)),tr('Use one descriptive title. Include the item and what makes this page different.','Ek wazeh title likhein jo page ki khaas baat bataye.')],
      [tr('Meta description','Meta description'),meta('description').map(clean),tr('Summarize the page in one useful description. Mention a specific detail the reader can verify.','Ek mukhtasar description mein asal maloomat likhein jo visitor check kar sake.')],
      [tr('Main heading','Bari heading'),q('h1').map(h=>clean(h.textContent)),tr('Make the main topic easy to spot. Review missing, empty or repeated H1s in the page layout.','Page ka mauzu wazeh rakhein. H1 ghaib, khaali ya aik se zyada ho to layout dekhein.')]
    ])add(values.length===1&&values[0]?'ok':'review',name,values.length+' · '+(values.find(Boolean)||tr('No text found','Koi text nahi mila')),tip);
    const canon=q('link[rel]').filter(l=>l.rel.toLowerCase().split(/\s+/).includes('canonical')).map(l=>clean(l.getAttribute('href')||''));
    let absolute=false;try{absolute=/^https?:$/.test(new URL(canon[0]).protocol);}catch{}
    add(canon.length===1&&absolute?'ok':'review','Canonical URL',canon.length+' · '+(canon[0]||'—'),tr('Check the preferred URL. A single absolute canonical helps avoid ambiguity on duplicate pages.','Pasandeeda URL check karein. Duplicate pages par ek poora canonical URL madad karta hai.'));
    const nodes=q('h1,h2,h3,h4,h5,h6');
    const headings=nodes.map(h=>+h.tagName[1]);
    const jump=headings.findIndex((n,i)=>i>0&&n>headings[i-1]+1);
    const outline=jump>0
      ? 'H'+headings[jump-1]+' → H'+headings[jump]+' · '+clean(nodes[jump].textContent)
      : headings.slice(0,18).map(n=>'H'+n).join(' → ')+(headings.length>18?' …':'');
    add(jump>0?'review':'info',tr('Heading order','Headings ki tarteeb'),outline||'—',jump>0?tr('A heading level was skipped. Check whether a subsection is missing.','Heading ka level chhoot gaya hai. Section ki tarteeb dekhein.'):tr('Use headings to describe sections in a logical order.','Har section ki heading munasib tarteeb mein rakhein.'));
    const imgs=q('img'), missing=imgs.filter(i=>!i.hasAttribute('alt')),empty=imgs.filter(i=>i.hasAttribute('alt')&&!i.alt.trim());
    add(missing.length?'review':imgs.length?'ok':'info',tr('Image alternatives','Tasveeron ka alt text'),tr(imgs.length+' images · '+missing.length+' missing alt · '+empty.length+' empty alt',imgs.length+' tasveerein · '+missing.length+' mein alt nahi · '+empty.length+' khaali alt'),tr('Describe meaningful images. An empty alt is appropriate for purely decorative images.','Zaroori tasveer ko alfaaz mein samjhaein. Sajawati tasveer ka alt khaali reh sakta hai.'));
    const links=q('a[href]').filter(a=>/^(?!#|javascript:|data:|mailto:|tel:)\S/i.test(a.getAttribute('href').trim()));
    add('info',tr('Page links','Page links'),String(links.length),tr('Check that the important destinations have clear labels. No links were opened.','Aham links ke naam check karein. Koi link khola nahi gaya.'));
    let invalid=0;
    const blocks=q('script[type="application/ld+json" i]');
    for(const block of blocks)try{JSON.parse(block.textContent);}catch{invalid++;}
    add(invalid?'review':'info','JSON-LD',tr(blocks.length+' blocks · '+invalid+' invalid JSON',blocks.length+' blocks · '+invalid+' mein JSON ki ghalti'),tr('Only JSON syntax is checked. Compare any markup with visible facts on the page.','Sirf JSON ki likhawat check hui hai. Asal page se har baat milayein.'));
    const count=findings.filter(f=>f.status==='review').length;
    el('summary').textContent=tr(count===1?'1 area to review':count+' areas to review',count===1?'1 cheez check karein':count+' cheezen check karein');
    for(const f of findings){
      const row=document.createElement('div'),flag=document.createElement('span'),box=document.createElement('div');
      row.className='finding';flag.className='flag '+f.status;
      flag.textContent={review:tr('Review','Dekhein'),ok:tr('Present','Mojood'),info:tr('Note','Note')}[f.status];
      for(const [tag,text] of [['h3',f.title],['small',f.value],['p',f.advice]]){
        const item=document.createElement(tag);item.textContent=text;box.append(item);
      }
      row.append(flag,box);el('findings').append(row);
    }
    report.hidden=false;
    if(focus){el('summary').focus({preventScroll:true});report.scrollIntoView();}
  }
  el('run').onclick=()=>run();
  el('print').onclick=()=>window.print();
  el('export').onclick=()=>{
    const fileText='Nataq Ali | HTML review\n'+el('summary').textContent+'\n\n'+el('findings').innerText;
    const url=URL.createObjectURL(new Blob([fileText],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='seo-page-review.txt';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  document.addEventListener('hub-language',()=>{if(!report.hidden)run(false);});
})();
