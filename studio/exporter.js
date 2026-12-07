// Standalone lesson generator: all authored content is data, never executable markup.
export function validateStudioLesson(value) {
  if (!value || !['ar','en'].includes(value.locale) || typeof value.title!=='string' || !value.title.trim() || value.title.length>160 || !Array.isArray(value.items) || !value.items.length || value.items.length>50) throw new TypeError('Invalid lesson');
  const str=(s,max)=>typeof s==='string' && s.trim().length>0 && s.length<=max;
  let total=0;
  const theme=value.theme??{};
  const color=/^#[0-9a-f]{6}$/i;
  const style={accent:color.test(theme.accent??'')?theme.accent:'#175b91',background:color.test(theme.background??'')?theme.background:'#f2f5f8',font:['system','serif','mono'].includes(theme.font)?theme.font:'system'};
  return {locale:value.locale,title:value.title,theme:style,items:value.items.map(i=>{
    if(!i || !str(i.text,2000) || !['text','quiz','match','memory','sort','trace'].includes(i.type)) throw new TypeError('Invalid activity');
    const out={type:i.type,text:i.text};
    if(i.image!==undefined && i.image!==''){if(typeof i.image!=='string'||i.image.length>2000000||!/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(i.image))throw new TypeError('Invalid image');out.image=i.image;}
    if(i.type==='quiz'){if(!Array.isArray(i.options)||i.options.length<2||i.options.length>6||i.options.some(o=>!str(o,250))||new Set(i.options).size!==i.options.length||!Number.isInteger(i.answer)||i.answer<0||i.answer>=i.options.length)throw new TypeError('Invalid quiz');out.options=[...i.options];out.answer=i.answer;}
    if(i.type==='match'||i.type==='memory'){if(!Array.isArray(i.pairs)||i.pairs.length<2||i.pairs.length>8||i.pairs.some(p=>!Array.isArray(p)||p.length!==2||!p.every(x=>str(x,120)))||new Set(i.pairs.map(p=>p[0])).size!==i.pairs.length||new Set(i.pairs.map(p=>p[1])).size!==i.pairs.length)throw new TypeError('Invalid pairs');out.pairs=i.pairs.map(p=>[...p]);}
    if(i.type==='sort'){if(!Array.isArray(i.order)||i.order.length<2||i.order.length>8||!i.order.every(x=>str(x,120))||new Set(i.order).size!==i.order.length)throw new TypeError('Invalid order');out.order=[...i.order];}
    if(i.type==='trace'){if(!str(i.letter,8))throw new TypeError('Invalid tracing target');out.letter=i.letter;}
    if(i.media){if(typeof i.media!=='string'||i.media.length>8000000||!/^data:(?:audio\/(?:mpeg|mp4|wav|ogg|webm)|video\/(?:mp4|webm|ogg));base64,[A-Za-z0-9+/]+={0,2}$/.test(i.media))throw new TypeError('Invalid media');out.media=i.media;}
    total+=(out.media?.length??0)+(out.image?.length??0);if(total>18000000)throw new TypeError('Lesson media too large');
    return out;
  })};
}
function player(){
  const data=JSON.parse(document.getElementById('lesson-data').textContent);
  const ar=data.locale==='ar', t=(en,arabic)=>ar?arabic:en;
  const theme=data.theme;document.body.style.backgroundColor=theme.background;document.body.style.fontFamily={system:'system-ui,sans-serif',serif:'Georgia,serif',mono:'monospace'}[theme.font];document.getElementById('next').style.backgroundColor=theme.accent;
  document.title=data.title;document.getElementById('title').textContent=data.title;
  const resume=typeof window.openEduKitResume==='function'?window.openEduKitResume():{index:0,score:0};
  let index=Math.min(Math.max(0,resume.index||0),data.items.length), score=resume.score||0, answered=false;
  const main=document.getElementById('activity'), status=document.getElementById('status'), next=document.getElementById('next');
  function render(){
    main.replaceChildren();answered=false;next.hidden=false;next.disabled=false;status.textContent='';
    const item=data.items[index];if(typeof window.openEduKitProgress==='function')window.openEduKitProgress(index,score);document.getElementById('progress').textContent=String(Math.min(index+1,data.items.length))+' / '+data.items.length;
    if(!item){const h=document.createElement('h2');h.textContent=t('Lesson complete!','انتهى الدرس!');main.append(h);status.textContent=t('Score: ','النتيجة: ')+score+' / '+data.items.filter(x=>['quiz','match','memory','sort'].includes(x.type)).length;next.textContent=t('Restart','إعادة الدرس');if(typeof window.openEduKitComplete==='function')window.openEduKitComplete(score,data.items.filter(x=>['quiz','match','memory','sort'].includes(x.type)).length);return;}
    next.textContent=t('Next','التالي');const p=document.createElement('p');p.className='content';p.textContent=item.text;main.append(p);
    if(item.image){const img=document.createElement('img');img.src=item.image;img.alt=t('Lesson illustration','صورة توضيحية للدرس');main.append(img);}
    if(item.type==='quiz'){next.disabled=true;const group=document.createElement('div');group.className='choices';item.options.forEach((option,i)=>{const b=document.createElement('button');b.textContent=option;b.addEventListener('click',()=>{if(answered)return;answered=true;const correct=i===item.answer;score+=Number(correct);if(typeof window.openEduKitProgress==='function')window.openEduKitProgress(index,score);status.textContent=correct?t('Correct!','إجابة صحيحة!'):t('Correct answer: ','الإجابة الصحيحة: ')+item.options[item.answer];for(const c of group.children)c.disabled=true;next.disabled=false;next.focus();});group.append(b);});main.append(group);}
    if(item.media){const media=document.createElement(item.media.startsWith('data:audio/')?'audio':'video');media.controls=true;media.preload='metadata';media.src=item.media;media.style.maxWidth='100%';main.append(media);}
    const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
    const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
    function complete(){if(answered)return;answered=true;score++;if(typeof window.openEduKitProgress==='function')window.openEduKitProgress(index,score);status.textContent=t('Well done!','أحسنت!');next.disabled=false;next.focus();}
    if(item.type==='match'){
      next.disabled=true;const box=make('div');box.className='choices';const selects=[];
      const answers=shuffle(item.pairs.map(p=>p[1]));
      for(const [left,right] of item.pairs){const label=make('label',left+' — ');const select=make('select');select.append(make('option',t('Choose','اختر')));select.firstChild.value='';for(const a of answers){const opt=make('option',a);opt.value=a;select.append(opt);}label.append(select);box.append(label);selects.push([select,right]);}
      const check=make('button',t('Check matches','تحقق من المطابقة'));check.onclick=()=>{if(selects.every(([x,y])=>x.value===y)){selects.forEach(([x])=>x.disabled=true);check.disabled=true;complete();}else status.textContent=t('Try again','حاول مرة أخرى');};box.append(check);main.append(box);
    }
    if(item.type==='memory'){
      next.disabled=true;const grid=make('div');grid.className='memory-grid';let opened=[],matched=0,locked=false;
      const cards=shuffle(item.pairs.flatMap((p,id)=>p.map((label,side)=>({label,id,side}))));
      for(const card of cards){const b=make('button','?');b.setAttribute('aria-label',t('Reveal card','اكشف البطاقة'));b.onclick=()=>{if(locked||b.disabled||opened.some(x=>x.b===b))return;b.textContent=card.label;b.setAttribute('aria-label',card.label);opened.push({b,card});if(opened.length===2){const [a,c]=opened;if(a.card.id===c.card.id&&a.card.side!==c.card.side){a.b.disabled=c.b.disabled=true;opened=[];matched++;if(matched===item.pairs.length)complete();}else{locked=true;setTimeout(()=>{for(const x of opened){x.b.textContent='?';x.b.setAttribute('aria-label',t('Reveal card','اكشف البطاقة'));}opened=[];locked=false;},800);}}};grid.append(b);}main.append(grid);
    }
    if(item.type==='sort'){
      next.disabled=true;let order=shuffle(item.order);if(order.every((x,i)=>x===item.order[i]))order.reverse();
      const list=make('div');let dragIndex=null;
      function paint(){list.replaceChildren();order.forEach((value,i)=>{const row=make('div');row.className='sort-row';row.draggable=!answered;row.ondragstart=e=>{dragIndex=i;e.dataTransfer.setData('text/plain',String(i));};row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();if(!answered&&dragIndex!==null){const [v]=order.splice(dragIndex,1);order.splice(i,0,v);dragIndex=null;paint();}};row.append(make('span',value));for(const [symbol,delta] of [['↑',-1],['↓',1]]){const b=make('button',symbol);b.disabled=answered||i+delta<0||i+delta>=order.length;b.setAttribute('aria-label',t('Move ','حرّك ')+value+' '+symbol);b.onclick=()=>{[order[i],order[i+delta]]=[order[i+delta],order[i]];paint();};row.append(b);}list.append(row);});}
      paint();const check=make('button',t('Check order','تحقق من الترتيب'));check.onclick=()=>{if(order.every((x,i)=>x===item.order[i])){complete();check.disabled=true;paint();}else status.textContent=t('Try again','حاول مرة أخرى');};main.append(list,check);
    }
    if(item.type==='trace'){
      const canvas=make('canvas');canvas.width=600;canvas.height=320;canvas.setAttribute('aria-label',t('Freehand tracing practice','تدريب تتبع حر'));const ctx=canvas.getContext('2d');let active=false;
      function clear(){ctx.clearRect(0,0,600,320);ctx.font='180px '+({system:'sans-serif',serif:'serif',mono:'monospace'}[theme.font]);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d4dce5';ctx.fillText(item.letter,300,160);ctx.strokeStyle=theme.accent;ctx.lineWidth=6;ctx.lineCap='round';}
      function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*320/r.height];}
      canvas.onpointerdown=e=>{active=true;canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e));};canvas.onpointermove=e=>{if(active){ctx.lineTo(...point(e));ctx.stroke();}};canvas.onpointerup=canvas.onpointercancel=()=>active=false;clear();const reset=make('button',t('Clear','مسح'));reset.onclick=clear;main.append(canvas,reset,make('p',t('Freehand practice; not automatically graded.','تدريب حر دون تقييم آلي.')));
    }

  }
  next.addEventListener('click',()=>{if(index>=data.items.length){index=0;score=0;}else index++;render();main.focus();});render();
}
export function buildStandaloneHTML(input){
 const lesson=validateStudioLesson(input);
 const json=JSON.stringify(lesson).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const dir=lesson.locale==='ar'?'rtl':'ltr';
 return '<!doctype html><html lang="'+lesson.locale+'" dir="'+dir+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; base-uri \'none\'; form-action \'none\'"><title>OpenEduKit lesson</title><style> *{box-sizing:border-box}body{margin:0;background:#f2f5f8;color:#182638;font:18px/1.7 system-ui,sans-serif}main{max-width:760px;margin:auto;padding:24px}header{display:flex;justify-content:space-between;align-items:center;gap:16px;font-size:14px;color:#486178}section{background:white;border:1px solid #dce4eb;border-radius:20px;padding:clamp(20px,5vw,40px);margin:24px 0}h1{line-height:1.2;overflow-wrap:anywhere}.content{white-space:pre-wrap;overflow-wrap:anywhere;font-size:22px}img{max-width:100%;max-height:420px;object-fit:contain;display:block;margin:16px auto;border-radius:12px}.choices{display:grid;gap:10px;margin-top:24px}button{font:inherit;text-align:start;padding:12px 20px;border:1px solid #b9c7d5;border-radius:10px;background:white;color:#182638;cursor:pointer;overflow-wrap:anywhere}button:disabled{opacity:.6;cursor:default}button:focus-visible{outline:3px solid #347bc1}#next{background:#175b91;color:white;border:0;min-width:120px}footer{font-size:13px;color:#526579}select{font:inherit;max-width:100%;padding:8px}.memory-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:10px}.memory-grid button{min-height:85px;text-align:center}.sort-row{display:flex;align-items:center;gap:8px;border:1px solid #ccd5dd;padding:8px;margin:6px 0;border-radius:8px}.sort-row span{flex:1}canvas{display:block;width:100%;max-width:600px;touch-action:none;border:1px solid #ccd5dd;border-radius:8px;margin:12px 0}audio,video{display:block;width:100%;margin:12px 0} </style></head><body><main><header><strong>OpenEduKit</strong><span id="progress"></span></header><h1 id="title"></h1><section id="activity" tabindex="-1"></section><p role="status" id="status"></p><button id="next">Next</button><footer>OpenEduKit • Offline lesson</footer></main><script type="application/json" id="lesson-data">'+json+'</script><script>('+player.toString()+')();</script></body></html>';
}
