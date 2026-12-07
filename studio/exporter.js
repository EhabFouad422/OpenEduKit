// Standalone lesson generator: all authored content is data, never executable markup.
export function validateStudioLesson(value) {
  if (!value || !['ar','en'].includes(value.locale) || typeof value.title!=='string' || !value.title.trim() || value.title.length>160 || !Array.isArray(value.items) || !value.items.length || value.items.length>50) throw new TypeError('Invalid lesson');
  const str=(s,max)=>typeof s==='string' && s.trim().length>0 && s.length<=max;
  return {locale:value.locale,title:value.title,items:value.items.map(i=>{
    if(!i || !str(i.text,2000) || !['text','quiz'].includes(i.type)) throw new TypeError('Invalid activity');
    const out={type:i.type,text:i.text};
    if(i.image!==undefined && i.image!==''){if(typeof i.image!=='string'||i.image.length>2000000||!/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(i.image))throw new TypeError('Invalid image');out.image=i.image;}
    if(i.type==='quiz'){if(!Array.isArray(i.options)||i.options.length<2||i.options.length>6||i.options.some(o=>!str(o,250))||new Set(i.options).size!==i.options.length||!Number.isInteger(i.answer)||i.answer<0||i.answer>=i.options.length)throw new TypeError('Invalid quiz');out.options=[...i.options];out.answer=i.answer;}
    return out;
  })};
}
function player(){
  const data=JSON.parse(document.getElementById('lesson-data').textContent);
  const ar=data.locale==='ar', t=(en,arabic)=>ar?arabic:en;
  document.title=data.title;document.getElementById('title').textContent=data.title;
  let index=0, score=0, answered=false;
  const main=document.getElementById('activity'), status=document.getElementById('status'), next=document.getElementById('next');
  function render(){
    main.replaceChildren();answered=false;next.hidden=false;next.disabled=false;status.textContent='';
    const item=data.items[index];document.getElementById('progress').textContent=String(Math.min(index+1,data.items.length))+' / '+data.items.length;
    if(!item){const h=document.createElement('h2');h.textContent=t('Lesson complete!','انتهى الدرس!');main.append(h);status.textContent=t('Score: ','النتيجة: ')+score+' / '+data.items.filter(x=>x.type==='quiz').length;next.textContent=t('Restart','إعادة الدرس');return;}
    next.textContent=t('Next','التالي');const p=document.createElement('p');p.className='content';p.textContent=item.text;main.append(p);
    if(item.image){const img=document.createElement('img');img.src=item.image;img.alt=t('Lesson illustration','صورة توضيحية للدرس');main.append(img);}
    if(item.type==='quiz'){next.disabled=true;const group=document.createElement('div');group.className='choices';item.options.forEach((option,i)=>{const b=document.createElement('button');b.textContent=option;b.addEventListener('click',()=>{if(answered)return;answered=true;const correct=i===item.answer;score+=Number(correct);status.textContent=correct?t('Correct!','إجابة صحيحة!'):t('Correct answer: ','الإجابة الصحيحة: ')+item.options[item.answer];for(const c of group.children)c.disabled=true;next.disabled=false;next.focus();});group.append(b);});main.append(group);}
  }
  next.addEventListener('click',()=>{if(index>=data.items.length){index=0;score=0;}else index++;render();main.focus();});render();
}
export function buildStandaloneHTML(input){
 const lesson=validateStudioLesson(input);
 const json=JSON.stringify(lesson).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const dir=lesson.locale==='ar'?'rtl':'ltr';
 return '<!doctype html><html lang="'+lesson.locale+'" dir="'+dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'"><title>OpenEduKit lesson</title><style> *{box-sizing:border-box}body{margin:0;background:#f2f5f8;color:#182638;font:18px/1.7 system-ui,sans-serif}main{max-width:760px;margin:auto;padding:24px}header{display:flex;justify-content:space-between;align-items:center;gap:16px;font-size:14px;color:#486178}section{background:white;border:1px solid #dce4eb;border-radius:20px;padding:clamp(20px,5vw,40px);margin:24px 0}h1{line-height:1.2;overflow-wrap:anywhere}.content{white-space:pre-wrap;overflow-wrap:anywhere;font-size:22px}img{max-width:100%;max-height:420px;object-fit:contain;display:block;margin:16px auto;border-radius:12px}.choices{display:grid;gap:10px;margin-top:24px}button{font:inherit;text-align:start;padding:12px 20px;border:1px solid #b9c7d5;border-radius:10px;background:white;color:#182638;cursor:pointer;overflow-wrap:anywhere}button:disabled{opacity:.6;cursor:default}button:focus-visible{outline:3px solid #347bc1}#next{background:#175b91;color:white;border:0;min-width:120px}footer{font-size:13px;color:#526579} </style></head><body><main><header><strong>OpenEduKit</strong><span id="progress"></span></header><h1 id="title"></h1><section id="activity" tabindex="-1"></section><p role="status" id="status"></p><button id="next">Next</button><footer>OpenEduKit • Offline lesson</footer></main><script type="application/json" id="lesson-data">'+json+'</script><script>('+player.toString()+')();</script></body></html>';
}
