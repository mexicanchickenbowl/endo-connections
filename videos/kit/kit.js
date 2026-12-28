// Injects the shared Night cut-paper furniture into .frame: gradient background, navy headline sheet,
// gold caption sheet, paper grain, and the SVG filters used by .sheet / .sheet-s.
(function(){
const f=document.querySelector('.frame');
const top=+(f.dataset.top||520), gold=+(f.dataset.gold||1385);
const S=(cls,inner)=>`<svg class="layer ${cls}" viewBox="0 0 1080 1920">${inner}</svg>`;
f.insertAdjacentHTML('afterbegin',
`<svg width="0" height="0" style="position:absolute"><defs>
 <filter id="cut" x="-10%" y="-10%" width="120%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d"/><feDropShadow in="d" dx="6" dy="16" stdDeviation="14" flood-color="#040a1e" flood-opacity=".5"/></filter>
 <filter id="cut-s" x="-20%" y="-20%" width="140%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feDropShadow in="d" dx="4" dy="9" stdDeviation="7" flood-color="#040a1e" flood-opacity=".5"/></filter>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0"/></filter>
 <filter id="fibre"><feTurbulence type="fractalNoise" baseFrequency=".012 .35" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0"/></filter>
 <linearGradient id="bggrad" x1="0" y1="0" x2=".25" y2="1"><stop offset=".25" stop-color="#1f3f7a"/><stop offset="1" stop-color="#e8b33a"/></linearGradient>
</defs></svg>`+
S('bg',`<rect width="1080" height="1920" fill="url(#bggrad)"/>`));
f.insertAdjacentHTML('beforeend',
S('plates',`<g class="sheet"><path fill="#f2bf47" d="M-40,${gold+35} C180,${gold-25} 420,${gold+65} 640,${gold+15} S960,${gold-25} 1120,${gold+25} V2000 H-40Z"/></g>
 <g class="sheet"><path fill="#14213f" d="M-40,-40 H1120 V${top} C900,${top+80} 760,${top} 560,${top+50} S220,${top+110} -40,${top+30}Z"/></g>`)+
S('grain" style="mix-blend-mode:soft-light',`<rect width="1080" height="1920" filter="url(#fibre)"/>`)+
S('grain" style="mix-blend-mode:overlay;opacity:.55',`<rect width="1080" height="1920" filter="url(#grain)"/>`));
// deterministic seek used by the renderer; in a normal browser the CSS animations simply play.
window.seek=t=>{for(const a of document.getAnimations()){a.pause();a.currentTime=t*1000}};
})();
