/** Validate and normalize a lesson before rendering. */
export function validateLesson(lesson) {
  if (!lesson || !['ar','en'].includes(lesson.locale) || !Array.isArray(lesson.questions) || !lesson.questions.length) throw new TypeError('Invalid lesson');
  const ids = new Set();
  for (const q of lesson.questions) {
    if (!q || typeof q.id !== 'string' || !q.id.trim() || ids.has(q.id) || typeof q.prompt !== 'string' || !q.prompt.trim() || !Array.isArray(q.options) || q.options.length < 2 || q.options.some(x => typeof x !== 'string' || !x.trim()) || new Set(q.options).size !== q.options.length || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) throw new TypeError('Invalid question');
    ids.add(q.id);
  }
  return {locale:lesson.locale, questions:lesson.questions.map(q=>({id:q.id,prompt:q.prompt,options:[...q.options],answer:q.answer}))};
}
export function createSession(lesson) {
  const data = validateLesson(lesson); let index=0, score=0;
  return {
    get state(){return {index,total:data.questions.length,score,done:index===data.questions.length,locale:data.locale,question:index<data.questions.length?{id:data.questions[index].id,prompt:data.questions[index].prompt,options:[...data.questions[index].options]}:null}},
    answer(choice){if(index===data.questions.length)throw new Error('Session complete');const q=data.questions[index];if(!Number.isInteger(choice)||choice<0||choice>=q.options.length)throw new RangeError('Invalid choice');const correct=choice===q.answer;score+=Number(correct);index++;return {correct,answer:q.answer};},
    reset(){index=0;score=0;}
  };
}
/** Sample an ordered trace against a normalized reference polyline. Not handwriting recognition. */
export function evaluateTrace(reference, trace, {tolerance=.12,samples=32}={}) {
  const valid=p=>Array.isArray(p)&&p.length>=2&&p.every(v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
  if(!valid(reference)||!valid(trace)||!Number.isFinite(tolerance)||tolerance<=0||tolerance>1||!Number.isInteger(samples)||samples<2||samples>1024)throw new TypeError('Invalid trace');
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function resample(p){const lengths=[0];for(let i=1;i<p.length;i++)lengths.push(lengths[i-1]+dist(p[i-1],p[i]));const total=lengths.at(-1);if(!total) return null;let j=1;return Array.from({length:samples},(_,i)=>{const t=total*i/(samples-1);while(j<p.length-1&&lengths[j]<=t)j++;const span=lengths[j]-lengths[j-1];const f=span?(t-lengths[j-1])/span:0;return p[j-1].map((v,k)=>v+(p[j][k]-v)*f);});}
  const a=resample(reference),b=resample(trace);if(!a||!b)return {score:0,matched:false};const fraction=a.filter((p,i)=>dist(p,b[i])<=tolerance).length/samples;return {score:fraction,matched:fraction>=.8};
}
