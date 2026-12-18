/* نافذة المصطلح: البطاقة كلّها تفتحها، وفيها السابق والتالي وصفحة المصطلح */
var sheet=$("sheet"),shP="",shCards=[],shIdx=-1,WIDE=window.matchMedia?window.matchMedia("(min-width:1100px)"):{matches:false};
function shSync(){var isOn=picks.indexOf(shP)>-1;$("shAdd").classList.toggle("on",isOn);$("shAdd").textContent=isOn?"في طلبي":"أضِف إلى طلبي";}
function shName(c){var a=c.querySelector("h4 a.tl"),h=c.querySelector("h4");return a?a.textContent:(h&&h.firstChild?h.firstChild.textContent:"");}
function shOk(c){var b=c.querySelector(".board");return !!b&&!b.classList.contains("ui")&&!!c.querySelector("h4");}
function openSheet(card,auto){
  var bd=card.querySelector(".board").cloneNode(true);bd.removeAttribute("id");$$("[id]",bd).forEach(function(n){n.removeAttribute("id");});
  var dp=card.querySelector(".meta p"),a=card.querySelector("h4 a.tl");
  $("shStage").innerHTML="";$("shStage").appendChild(bd);$("shT").innerHTML=card.querySelector("h4").innerHTML;$("shD").textContent=dp?dp.textContent:"";
  shP=card.getAttribute("data-p")||"";$("shP").textContent=shP;shSync();
  shCards=$$(".grid .card").filter(function(c){return !c.closest(".sheet")&&shOk(c);});shIdx=shCards.indexOf(card);
  if($("shI")){$("shI").textContent=shIdx+1;$("shN").textContent=shCards.length;}
  var pv=shCards[shIdx-1],nx=shCards[shIdx+1],bp=$("shPrev"),bn=$("shNext"),mo=$("shMore");
  if(bp){bp.style.visibility=pv?"":"hidden";bp.querySelector("span").textContent=pv?shName(pv):"";}
  if(bn){bn.style.visibility=nx?"":"hidden";bn.querySelector("span").textContent=nx?shName(nx):"";}
  if(mo){mo.hidden=!a;if(a)mo.href=a.href;}
  $$(".card.picked").forEach(function(c){c.classList.remove("picked");});card.classList.add("picked");
  if(!auto&&a&&typeof markTerm==="function")markTerm(a);
  sheet.hidden=false;document.body.classList.add("dt-open");if(!WIDE.matches)document.body.style.overflow="hidden";
  var si=sheet.querySelector(".sheet-in");if(si)si.scrollTop=0;
  if(WIDE.matches&&!auto&&card.scrollIntoView)card.scrollIntoView({block:"nearest"});
}
function closeSheet(){sheet.hidden=true;document.body.style.overflow="";document.body.classList.remove("dt-open");$$(".card.picked").forEach(function(c){c.classList.remove("picked");});}
function shStep(d){var c=shCards[shIdx+d];if(c)openSheet(c);}
$$(".grid .card").forEach(function(c){if(shOk(c)&&!c.closest(".sheet")){c.setAttribute("tabindex","0");c.setAttribute("role","button");}});
document.addEventListener("click",function(e){
  var c=e.target.closest(".grid .card");if(!c||c.closest(".sheet")||!shOk(c))return;
  if(e.target.closest("button,input,label,.act"))return;
  var l=e.target.closest("a");if(l&&!l.classList.contains("tl"))return;
  e.preventDefault();openSheet(c);
});
on(sheet,"click",function(e){if(e.target===sheet||e.target.closest("#shX"))closeSheet();});
on($("shCopy"),"click",function(){copyText(shP);});
on($("shAdd"),"click",function(){var i=picks.indexOf(shP);if(i>-1)picks.splice(i,1);else picks.push(shP);save();sync();shSync();});
on($("shPrev"),"click",function(){shStep(-1);});
on($("shNext"),"click",function(){shStep(1);});
on(document,"keydown",function(e){
  if(sheet.hidden){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("card")&&shOk(e.target)){e.preventDefault();openSheet(e.target);}return;}
  if(e.key==="Escape")closeSheet();
  var rtl=document.documentElement.dir==="rtl";
  if(e.key==="ArrowLeft")shStep(rtl?1:-1);if(e.key==="ArrowRight")shStep(rtl?-1:1);
});

/* التفاصيل عند الطلب: شرح عناصر القوائم ومقدّمات اللوحات */
document.addEventListener("click",function(e){
  if(e.target.closest("button,a,input,label"))return;
  var pp=e.target.closest(".pp");if(pp){copyText(pp.textContent.trim());return;}
  var li=e.target.closest(".terms li,.steps li,.guide li");if(li){li.classList.toggle("open");return;}
  var p=e.target.closest(".panel>p");if(p)p.classList.toggle("open");
});
