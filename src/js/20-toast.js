/* ---------- إشعار ونسخ ---------- */
var toast=$("toast"),tt;
function say(m,ms){toast.textContent=m;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove("on");},ms||1700);}
function copyText(t){
  t=String(t).replace(/[\u2066-\u2069]/g,"");
  function fail(){say("تعذّر النسخ هنا. الجملة: "+t,8000);}
  function fallback(){try{var ta=document.createElement("textarea");ta.value=t;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;opacity:0";document.body.appendChild(ta);ta.select();var ok=document.execCommand("copy");ta.remove();if(ok)say("نُسخت الجملة");else fail();}catch(e){fail();}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){say("نُسخت الجملة");},fallback);}else fallback();}catch(e){fallback();}
}
