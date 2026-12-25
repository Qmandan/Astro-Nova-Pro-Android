function r40Paint(svg,st,rows,shapes,all=rows){
 svg.querySelector("[data-r40-overlay]")?.remove();
 svg.querySelectorAll("[data-r40-highlight]").forEach(g=>g.removeAttribute("data-r40-highlight"));
 svg.querySelectorAll("[data-r40-ordinary]").forEach(g=>g.style.display=st.open&&!st.ordinary?"none":"");
 if(!rows.length&&!shapes.length)return;
 const result=renderPatternOverlay(st,rows,shapes,all,{escape:esc,palette:R40_PALETTE,minor:R40_MINOR});
 for(const p of result.highlights)svg.querySelectorAll('[data-i="'+p.i+'"]').forEach(el=>{if((+(el.dataset.track??0))===p.track){const g=el.closest("g[data-lon]");if(g)g.setAttribute("data-r40-highlight","1");}});
 svg.insertAdjacentHTML("beforeend",result.svg);
}
