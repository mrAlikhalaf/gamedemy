/* ---------- اختبار ---------- */
var qCards=$$("#main .card").filter(function(c){return c.querySelector(".board")&&c.querySelector("h4");}),qScore=0,qTotal=0,qStarted=false;
function nextQ(){
  qStarted=true;var pool=qCards.slice(),pick=function(){return pool.splice(Math.floor(Math.random()*pool.length),1)[0];},right=pick(),opts=[right,pick(),pick(),pick()];
  opts.sort(function(){return Math.random()-.5;});
  var st=$("quizStage"),ob=$("quizOpts"),bd=right.querySelector(".board").cloneNode(true);
  bd.removeAttribute("id");$$("[id]",bd).forEach(function(n){n.removeAttribute("id");});
  st.innerHTML="";st.appendChild(bd);ob.innerHTML="";$("quizFb").textContent="";$("quizNext").hidden=true;
  opts.forEach(function(c){var b=document.createElement("button");b.type="button";b.innerHTML=c.querySelector("h4").innerHTML;
    on(b,"click",function(){if(ob.classList.contains("done"))return;ob.classList.add("done");qTotal++;
      $$("button",ob).forEach(function(x){x.disabled=true;});
      if(c===right){qScore++;b.classList.add("ok");$("quizFb").textContent="إجابة صحيحة. "+right.querySelector(".meta p").textContent;}
      else{b.classList.add("no");ob.children[opts.indexOf(right)].classList.add("ok");$("quizFb").textContent="الصحيح: "+right.querySelector("h4").textContent.replace(/\s+/g," ").trim()+". "+right.querySelector(".meta p").textContent;}
      $("quizScore").textContent="النتيجة: "+qScore+" من "+qTotal;$("quizNext").hidden=false;});
    ob.appendChild(b);});
  ob.classList.remove("done");
}
on($("quizNext"),"click",nextQ);

/* ---------- التنقّل والبحث ---------- */
var chs=$$(".ch"),content=chs.filter(function(c){return !c.classList.contains("util");}),main=$("main"),q=$("q"),tabs=$$(".tabbar [data-t]"),cur="home";
function chName(c){return c.querySelector("h2").firstChild.textContent.trim();}
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;");}

/* الفهرس الأبجدي */
var TERMS=[];
content.forEach(function(c){
  var seen={};
  function add(en,ar,el){en=en.replace(/\s+/g," ").trim();ar=ar.replace(/\s+/g," ").trim();var k=en.toLowerCase();if(!en||seen[k]||en.charAt(0)==="#"||!/[a-z]/i.test(en))return;seen[k]=1;TERMS.push({en:en,ar:ar,ch:c,el:el.closest(".card,.panel")||el});}
  $$(".en",c).forEach(function(s){if(s.closest("h2"))return;var host=s.parentNode,ar;
    if(host.tagName==="LI"){var b=host.querySelector("b");ar=b?b.textContent:"";}else ar=host.textContent.replace(s.textContent,"");
    add(s.textContent,ar,host);});
  $$(".chip small, .opt small",c).forEach(function(s){add(s.textContent,s.parentNode.textContent.replace(s.textContent,""),s.parentNode);});
});
TERMS.sort(function(a,b){var x=a.en.toLowerCase(),y=b.en.toLowerCase();return x<y?-1:x>y?1:0;});
(function(){var letters=[],html="",last="";
  TERMS.forEach(function(t,i){var L1=/^[a-z]/i.test(t.en)?t.en.charAt(0).toUpperCase():"#",key=L1==="#"?"num":L1;
    if(L1!==last){last=L1;letters.push([L1,key]);html+='<li class="az-l" id="azl-'+key+'">'+L1+"</li>";}
    html+='<li><button type="button" data-i="'+i+'"><b>'+esc(t.ar||t.en)+'</b><span class="en">'+esc(t.en)+"</span><small>"+esc(chName(t.ch))+"</small></button></li>";});
  $("azList").innerHTML=html;
  $("azBar").innerHTML=letters.map(function(k){return '<button type="button" data-l="'+k[1]+'">'+k[0]+"</button>";}).join("");
  var sn=$("statN");if(sn)sn.textContent=TERMS.length+" مصطلحًا";})();
on($("azBar"),"click",function(e){var b=e.target.closest("button");if(!b)return;var t=$("azl-"+b.getAttribute("data-l"));if(t)t.scrollIntoView({block:"start"});});
on($("azList"),"click",function(e){var b=e.target.closest("button[data-i]");if(!b)return;var t=TERMS[+b.getAttribute("data-i")];show(t.ch.id,false);
  setTimeout(function(){t.el.scrollIntoView({block:"center"});t.el.classList.add("az-flash");setTimeout(function(){t.el.classList.remove("az-flash");},1800);},60);});

content.forEach(function(c,i){
  var n=document.createElement("nav"),pv=content[i-1],nx=content[i+1];n.className="chnav";n.setAttribute("aria-label","الفصل السابق والتالي");
  n.innerHTML=(pv?'<a href="#'+pv.id+'"><small>السابق</small>'+esc(chName(pv))+"</a>":'<a href="#home"><small>رجوع</small>كل الفصول</a>')+(nx?'<a class="nx" href="#'+nx.id+'"><small>التالي</small>'+esc(chName(nx))+"</a>":'<a class="nx" href="#quiz"><small>انتهت الفصول</small>اختبر نفسك</a>');
  c.appendChild(n);
  var cnt=TERMS.filter(function(t){return t.ch===c;}).length,tile=document.querySelector('.tile[data-ch="'+c.id+'"]');
  if(tile){tile.querySelector("i").textContent=cnt+" مصطلحًا";var cv=c.querySelector(".card .board")||c.querySelector(".board");
    if(cv){cv=cv.cloneNode(true);cv.removeAttribute("id");$$("[id]",cv).forEach(function(n){n.removeAttribute("id");});tile.replaceChild(cv,tile.querySelector(".cover"));}}
});

function show(id,scroll){
  if(!$(id)||!$(id).classList.contains("ch"))id="home";cur=id;
  chs.forEach(function(c){c.classList.toggle("on",c.id===id);});
  tabs.forEach(function(a){a.classList.toggle("on",a.getAttribute("data-t")===id);});
  document.body.classList.toggle("at-home",id==="home");
  if(id==="quiz"&&!qStarted)nextQ();
  if(scroll)window.scrollTo(0,0);
}
function doSearch(){
  var v=norm(q.value.trim()),isOn=v.length>0,n=0;main.classList.toggle("searching",isOn);document.body.classList.toggle("is-search",isOn);
  items.forEach(function(el){var m=!isOn||el._t.indexOf(v)>-1;el.hidden=!m;if(isOn&&m)n++;});
  chs.forEach(function(c){c.classList.toggle("nomatch",isOn&&!c.querySelector(".card:not([hidden]),.panel:not([hidden])"));});
  var f=$("found");f.hidden=!isOn;if(isOn)f.textContent=n?("عدد النتائج: "+n):"لا توجد نتائج. جرِّب كلمة أخرى بالعربية أو الإنجليزية.";
}
on(q,"input",doSearch);
document.addEventListener("click",function(e){
  var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute("href").slice(1);if(!$(id)||!$(id).classList.contains("ch"))return;
  if(q.value){q.value="";doSearch();}show(id,true);
});
on($("tabSearch"),"click",function(){window.scrollTo(0,0);q.focus();});
on(window,"hashchange",function(){var id=location.hash.slice(1)||"home";if(id!==cur)show(id,false);});

/* في النسخ غير العربية: الاسم العربي يظهر بجانب المصطلح */
if(window.GMR_ALT&&!window.GMR_PRERENDER)$$(".en, .chip small, .opt small",main).forEach(function(s){
  if(s.closest("h2")||s.closest(".util"))return;var a=window.GMR_ALT[s.textContent.replace(/\s+/g," ").trim().toLowerCase()];
  if(a){s.textContent=a;s.setAttribute("lang","ar");s.setAttribute("dir","rtl");}});

sync();
show(location.hash.slice(1)||"home",false);
