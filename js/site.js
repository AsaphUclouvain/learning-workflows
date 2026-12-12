/* ============ Site texts: header, home texts, footer, sources ============
   From config/site.config.js (or the copy saved in this browser). */
function setText(sel,html){const el=$(sel);if(el)el.innerHTML=html}
function applySite(){
 const S=siteConfig(),H=S.home||{};
 document.title=S.pageTitle||S.title||"";
 setText("#s-title",rich(S.title));setText("#s-kicker",rich(S.kicker));setText("#s-updated",rich(S.updated));setText("#s-lede",rich(S.lede));
 const stuck=$("#s-stuck");stuck.hidden=!H.stuck;stuck.href="#flow/"+encodeURIComponent(H.stuckFlow||defaultFlowId()||"");
 stuck.innerHTML=fmtText(H.stuck||"").replace("→",'<span aria-hidden="true">→</span>');
 setText("#s-flows",esc(H.flowsHeading||""));
 setText("#s-notesh",esc(H.notesHeading||""));$("#s-notesh").hidden=!H.notesHeading;
 setText("#s-notes",(H.notes||[]).map(n=>`<li>${rich(n)}</li>`).join(""));$("#s-notes").hidden=!(H.notes||[]).length;
 setText("#s-foot",rich(S.footer));
 const src=S.sources||{};
 setText("#s-sources",src.items&&src.items.length?`<b>${esc(src.heading||"")}</b><ul>${src.items.map(x=>`<li>${rich(x)}</li>`).join("")}</ul>`:"");
}
/* The line above a flow, by its status */
const flowBannerText=status=>rich(((siteConfig().flowBanner)||{})[status]||"");
