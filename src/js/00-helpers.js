function $(id){return document.getElementById(id);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function on(el,ev,fn){if(el)el.addEventListener(ev,fn);}
var reduce=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function replay(el,cls){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);}
function chips(id,fn){var box=$(id);on(box,"click",function(e){var b=e.target.closest(".chip");if(!b||!box.contains(b))return;$$(".chip",box).forEach(function(c){c.classList.toggle("on",c===b);});fn(b.getAttribute("data-v"),b);});}
function norm(s){return s.toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ");}
