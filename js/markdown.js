/* ============ Markdown to safe HTML ============
   marked (js/vendor/marked.umd.js) turns markdown into HTML, then DOMPurify
   (js/vendor/purify.min.js) strips scripts and event handlers, because notes
   can come from an imported file. Both are local copies, so the page still
   works opened straight from disk. If either is missing, the text is shown
   as it was typed instead of a blank. */
function mdHTML(src){
 const s=String(src??"");
 if(!window.marked||!window.DOMPurify)return `<pre class="md-plain">${esc(s)}</pre>`;
 return DOMPurify.sanitize(marked.parse(s,{gfm:true,breaks:true}));
}
