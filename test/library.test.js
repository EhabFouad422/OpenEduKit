import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessonLibrary} from '../studio/lesson-library.js';
import {validateStudioLesson} from '../studio/exporter.js';

test('lesson library contains six valid bilingual starter lessons',()=>{
  assert.equal(lessonLibrary.length,6);
  for(const lesson of lessonLibrary){
    const valid=validateStudioLesson(lesson);
    assert.ok(valid.title.length>0);
    assert.ok(valid.items.length>=2);
    assert.ok(['ar','en'].includes(valid.locale));
  }
});
test('lesson library identifiers are unique and every lesson has a graded activity',()=>{
  assert.equal(new Set(lessonLibrary.map(x=>x.id)).size,lessonLibrary.length);
  for(const lesson of lessonLibrary)assert.ok(lesson.items.some(x=>['quiz','match','memory','sort'].includes(x.type)));
});
