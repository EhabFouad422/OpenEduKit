# OpenEduKit
A small, dependency-free JavaScript toolkit for bilingual Arabic/English educational activities. It provides a validated JSON quiz engine and ordered path-matching primitives for browser-based tracing exercises. This initial prototype is inspired by earlier educational experiments on this GitHub account, but is independently implemented; no earlier repository code or assets are included.

## Install

```sh
npm install @ehab.f.42/open-edu-kit
```

[Package on npm](https://www.npmjs.com/package/@ehab.f.42/open-edu-kit) · [Interactive demo](https://ehabfouad422.github.io/OpenEduKit/demo/)

## OpenEduKit Studio

[Open the lesson builder](https://ehabfouad422.github.io/OpenEduKit/studio/) · [Browse the interactive lesson library](https://ehabfouad422.github.io/OpenEduKit/studio/library.html). Create Arabic or English lessons with content slides, multiple-choice quizzes and optional local raster images. Preview the lesson, save or reopen an editable JSON project, and export a single HTML file that runs offline in a browser. No account or server upload is required. The exported file contains all answers and is for practice, not secure examinations. Studio is currently a website feature, not included in the published npm 0.1.0 package.

Studio also includes a curated six-lesson Arabic/English starter library, searchable by topic, with one-click preview or editing. The redesigned responsive workspace supports matching, memory, ordering, freehand tracing, local audio/video, editable themes and starter templates. Draft edits are recovered from browser-local storage; use Save JSON for a portable backup. Experimental SCORM 1.2 ZIP export includes a single SCO, learner location and score persistence, and pass/fail reporting (70% mastery threshold) through the SCORM 1.2 LMS API. Automated package tests do not replace a real Moodle import and learner-session test; LMS compatibility remains unverified until that test is completed. PDF text import uses a pinned PDF.js parser loaded from jsDelivr on demand, with document processing in the browser. Requires internet for parser loading; scanned PDFs, OCR, layout preservation and automatic question generation are not supported. Exported HTML remains standalone.

## Quick start
Node.js 20+ is required for tests. From the repository root:

```sh
npm test
python -m http.server 8000
```
Open http://localhost:8000/demo/ in a modern browser. No account, remote API, analytics, or child data collection is implemented. The demonstration supports English and Arabic (RTL), keyboard-operable quizzes, and an optional pointer tracing exercise. It has not been independently accessibility audited.

## Developer API
```js
import { createSession, evaluateTrace } from '@ehab.f.42/open-edu-kit';
const session = createSession({locale:'en', questions:[{id:'a',prompt:'First letter of Apple?',options:['A','B'],answer:0}]});
console.log(session.state.question);
console.log(session.answer(0));
console.log(evaluateTrace([[0,0],[1,1]],[[0,0],[.5,.5],[1,1]]));
```
`createSession` validates input and exposes progress, score and reset. `evaluateTrace` compares ordered normalized polylines using arc-length resampling. It is not handwriting recognition or an educational assessment of a child's ability. See [lesson format](docs/LESSONS.md).

## Status
Early prototype (0.1.0; next release in preparation). Version 0.1.0 was published to npm. External adoption, school deployment and independent validation have not been established. Planned: reusable UI components, multi-stroke letter templates, accessible alternative activities, educator feedback, and offline installation. The demo can run on GitHub Pages or a local static server; after loading it makes no external requests.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Please report reproducible issues or propose useful lesson examples without personal student information.

## License
MIT license for the new implementation. Third-party or prior project content must be reviewed separately before integration.
