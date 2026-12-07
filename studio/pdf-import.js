// PDF.js is loaded only on explicit PDF import. The document bytes stay local.
// Version pinned; the online import tool requires network access for the parser.
const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
export async function importPDF(file,{locale='en',maxPages=20}={}){
 if(!file||file.size>15000000)throw new Error('PDF size exceeds 15 MB');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw new Error('Invalid PDF');
 const pdfjs=await import(base+'pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';
 const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false,stopAtErrors:true});
 try{const pdf=await task.promise;if(pdf.numPages>maxPages)throw new Error('Maximum '+maxPages+' pages');const items=[];for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const content=await page.getTextContent();const text=content.items.map(i=>typeof i.str==='string'?i.str+(i.hasEOL?'\n':' '):'').join('').trim();if(!text)throw new Error('Page '+p+' has no extractable text; OCR is not supported');let rest=text;while(rest){if(items.length>=50)throw new Error('Maximum 50 content slides');let end=Math.min(rest.length,1900);if(end<rest.length){const space=rest.lastIndexOf(' ',end);if(space>1000)end=space;}const chunk=rest.slice(0,end).trim();if(chunk)items.push({type:'text',text:chunk});rest=rest.slice(end).trimStart();}page.cleanup();}return {locale,title:file.name.replace(/\.pdf$/i,'').slice(0,160)||'PDF lesson',items};}finally{await task.destroy();}
}
