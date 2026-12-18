/* ---------- هيكل الموقع متعدّد الصفحات ---------- */
var HT=document.documentElement,ROOTP=HT.getAttribute("data-root")||"",LP=ROOTP+HT.lang+"/",q=$("q"),res=$("results"),mainEl=$("main"),termsLoading=false,termsWait=[];
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function loadTerms(cb){
  if(window.GMR_TERMS){cb();return;}
  termsWait.push(cb);if(termsLoading)return;termsLoading=true;
  var s=document.createElement("script");s.src=LP+"search.js"+(HT.getAttribute("data-v")?"?v="+HT.getAttribute("data-v"):"");s.onload=function(){termsWait.splice(0).forEach(function(f){f();});};document.head.appendChild(s);
}
/* البحث: نتائج بصور مصغّرة، ترتيب بالأقرب، واقتراحات قبل الكتابة */
var VQ=HT.getAttribute("data-v")?"?v="+HT.getAttribute("data-v"):"",TH=null,thLoading=false,thWait=[],SITE_AR=HT.lang==="ar",
  TRY=["Prompt","Pixel Art","HUD","Hitbox","Texture","Rigging","Parallax","Agent","Bug","Level"];
function keyOf(path){return path.replace(/\/index\.html$/,"");}
function loadThumbs(cb){
  var done=function(){if(!TH){TH={};(window.GMR_CARDS||[]).forEach(function(c){TH[keyOf(c[3])]=c[2];});}thWait.splice(0).forEach(function(f){f();});};
  thWait.push(cb);
  if(TH||window.GMR_CARDS){done();return;}
  if(thLoading)return;thLoading=true;
  var s=document.createElement("script");s.src=LP+"cards.js"+VQ;s.onload=done;document.head.appendChild(s);
}
function prep(){var T=window.GMR_TERMS;if(T.ok)return;T.ok=1;T.forEach(function(t){t.a=norm(t[1]||"");t.e=norm(t[0]||"");t.x=norm(t[4]||"");t.al=(t[5]||[]).map(norm);});}
function wordAt(s,w){s=" "+s;return s.indexOf(" "+w)>-1||s.indexOf(" \u0627\u0644"+w)>-1;}
function rank(t,w,ws){
  /* الأسماء الثلاثة ثم المرادفات (أسماء أخرى شائعة للمصطلح، لا تظهر في الصفحة) */
  var N=[t.a,t.e,t.x].concat(t.al),all=N.join(" "),i,b=4,r,n;
  for(i=0;i<ws.length;i++)if(all.indexOf(ws[i])<0)return -1;
  for(i=0;i<N.length;i++){n=N[i];if(!n)continue;r=n===w?0:n.indexOf(w)===0?1:wordAt(n,w)?2:n.indexOf(w)>-1?3:4;if(i>2&&r<1)r=1;if(r<b)b=r;}
  return b;
}
/* تظليل ما طابق الكتابة، مع تجاهل التشكيل واختلاف الألف والياء والهاء */
function reOf(ws){
  var DI="[\\u064B-\\u0652\\u0640]*",p=ws.map(function(w){return w.split("").map(function(ch){
    if(ch==="\u0627")return "[\\u0627\\u0623\\u0625\\u0622]";
    if(ch==="\u064A")return "[\\u064A\\u0649]";
    if(ch==="\u0647")return "[\\u0647\\u0629]";
    if(ch===" ")return "\\s+";
    return ch.replace(/[.*+?^${}()|[\]\\\/-]/g,"\\$&");}).join(DI);}).filter(Boolean);
  try{return p.length?new RegExp(p.join("|"),"gi"):null;}catch(e){return null;}
}
function hi(s,re){
  if(!re)return esc(s);
  var out="",last=0,m;re.lastIndex=0;
  while((m=re.exec(s))){
    if(!m[0]){re.lastIndex++;continue;}
    var a=m.index,z=a+m[0].length;
    /* الكلمة العربية تُظلَّل كاملة: قطعها بعنصر يفصل حروفها في بعض المتصفّحات */
    if(/[\u0600-\u06FF]/.test(m[0])){while(a>last&&!/\s/.test(s.charAt(a-1)))a--;while(z<s.length&&!/\s/.test(s.charAt(z)))z++;re.lastIndex=z;}
    out+=esc(s.slice(last,a))+"<mark>"+esc(s.slice(a,z))+"</mark>";last=z;
  }
  return out+esc(s.slice(last));
}
/* «هل تقصد؟»: عدد الحروف المختلفة بين ما كُتب وبين الاسم أو إحدى كلماته، ويُقبل الخطأ الصغير فقط */
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  var pp=null,p=[],c,i,j,v;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){c=[i];
    for(j=1;j<=b.length;j++){
      v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
      /* حرفان متبادلان يُحسبان خطأً واحدًا */
      if(pp&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))v=Math.min(v,pp[j-2]+1);
      c[j]=v;}
    pp=p;p=c;}
  return p[b.length];
}
function nearOf(t,w,max){
  var best=max+1,N=[t.a,t.e,t.x].concat(t.al),i,k,ws,d;
  for(i=0;i<N.length;i++){if(!N[i])continue;
    d=lev(w,N[i],max);if(d<best)best=d;
    if(w.indexOf(" ")<0){ws=N[i].split(" ");if(ws.length>1)for(k=0;k<ws.length;k++){
      d=lev(w,ws[k],max);if(d<best)best=d;
      if(ws[k].indexOf("\u0627\u0644")===0){d=lev(w,ws[k].slice(2),max);if(d<best)best=d;}}}
  }
  return best;
}
function rowOf(t,re){
  var th=(TH&&TH[keyOf(t[3])])||(window.GMR_CH&&window.GMR_CH[t[2]])||"",n=t[1]||t[0],o=SITE_AR?t[0]:t[4];
  return '<li><a class="sr" href="'+LP+t[3]+'"><span class="sr-th" aria-hidden="true">'+th+'</span><span class="sr-tx"><b>'+hi(n,re)+"</b>"+
    (o&&norm(o)!==norm(n)?'<span class="sr-o"><bdi>'+hi(o,re)+"</bdi></span>":"")+"<small>"+esc(t[2])+"</small></span></a></li>";
}
function tryHtml(){
  var byE={};window.GMR_TERMS.forEach(function(t){if(!byE[t.e])byE[t.e]=t;});
  return '<p class="sr-h">'+"جرِّب أحد هذه المصطلحات¦Try one of these terms"+'</p><div class="sr-try">'+
    TRY.map(function(n){return byE[norm(n)];}).filter(Boolean).slice(0,8).map(function(t){return '<a href="'+LP+t[3]+'">'+esc(t[1]||t[0])+"</a>";}).join("")+"</div>";
}
function showRes(h,idleMode){res.innerHTML=h;res.hidden=false;res.classList.toggle("idle",!!idleMode);mainEl.hidden=!idleMode;}
function hideRes(){res.hidden=true;res.classList.remove("idle");mainEl.hidden=false;}
function thumbsThen(){
  if(TH)return;
  loadThumbs(function(){if(res.hidden)return;if(q.value.trim())doSearch(true);else if(res.classList.contains("idle"))idle(true);});
}
function doSearch(keep){
  var v=norm(q.value.trim());
  if(!v){if(document.activeElement===q)idle();else hideRes();return;}
  loadTerms(function(){
    var w=norm(q.value.trim());if(!w)return;prep();
    var T=window.GMR_TERMS,ws=w.split(" ").sort(function(a,b){return b.length-a.length;}),re=reOf(ws),hits=[],h;
    T.forEach(function(t,i){var r=rank(t,w,ws);if(r>-1&&(w.length>2||r<3))hits.push([r,(t[1]||t[0]).length,i,t]);});
    hits.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2];});
    if(hits.length){
      h='<p class="found">'+"عدد النتائج: "+hits.length+(hits.length>60?" · "+"تظهر أوّل 60 نتيجة. اكتب أكثر لتضييق البحث.¦Showing the first 60. Type more to narrow it down.":"")+'</p><ul class="sr-list">'+
        hits.slice(0,60).map(function(x){return rowOf(x[3],re);}).join("")+"</ul>";
    }else{
      var max=w.length<4?0:w.length<8?1:2,near=[];
      if(max)T.forEach(function(t,i){var k=nearOf(t,w,max);if(k<=max)near.push([k,i,t]);});
      near.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
      h='<p class="found">'+"لا توجد نتائج. جرِّب كلمة أخرى بالعربية أو الإنجليزية."+"</p>"+
        (near.length?'<p class="sr-h">'+"هل تقصد أحد هذه؟¦Did you mean one of these?"+'</p><ul class="sr-list">'+near.slice(0,6).map(function(x){return rowOf(x[2],null);}).join("")+"</ul>":tryHtml());
    }
    showRes(h);if(keep!==true)window.scrollTo(0,0);
    thumbsThen();
  });
}
/* قبل الكتابة: مصطلحات مقترحة وآخر ما قرأه الزائر، والصفحة تبقى ظاهرة تحتها */
function idle(again){
  loadTerms(function(){
    if(q.value.trim()||(again!==true&&document.activeElement!==q))return;prep();
    var T=window.GMR_TERMS,byP={},rec=[];
    T.forEach(function(t){byP[keyOf(t[3])]=t;});
    ((seen&&seen.t)||[]).slice(-4).reverse().forEach(function(k){if(byP[k])rec.push(byP[k]);});
    showRes(tryHtml()+
      (rec.length?'<p class="sr-h">'+"آخر ما قرأت¦Recently read"+'</p><ul class="sr-list">'+rec.map(function(t){return rowOf(t,null);}).join("")+"</ul>":""),true);
    if(rec.length)thumbsThen();
  });
}
on(q,"input",doSearch);
on(q,"focus",function(){if(q.value.trim())loadTerms(function(){});else idle();});
on(q,"blur",function(e){var r=e.relatedTarget;if(r&&res.classList.contains("idle")&&!res.contains(r)&&!$("bar").contains(r))hideRes();});
on(document,"pointerdown",function(e){if(res.hidden||!res.classList.contains("idle"))return;if(res.contains(e.target)||$("bar").contains(e.target))return;hideRes();});
on(q,"keydown",function(e){
  var a;
  if(e.key==="Enter"){a=res.querySelector("a.sr");if(a&&q.value.trim()&&!res.hidden){e.preventDefault();location.href=a.href;}}
  else if(e.key==="ArrowDown"){a=res.hidden?null:res.querySelector("a");if(a){e.preventDefault();a.focus();}}
  else if(e.key==="Escape"){q.value="";hideRes();q.blur();}
});
on(res,"keydown",function(e){
  var L=$$("a",res),i=L.indexOf(document.activeElement);if(i<0)return;
  if(e.key==="ArrowDown"){if(L[i+1]){e.preventDefault();L[i+1].focus();}}
  else if(e.key==="ArrowUp"){e.preventDefault();(L[i-1]||q).focus();}
  else if(e.key==="Escape"){q.value="";hideRes();}
});
on(document,"keydown",function(e){
  if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey)return;
  var t=e.target,n=t&&t.tagName;if(n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||(t&&t.isContentEditable))return;
  e.preventDefault();openSearch();
});
/* تبديل الوضع الفاتح والداكن: الاختيار يُحفَظ، وإن طابق وضع الجهاز عاد الموقع إلى اتّباع الجهاز */
function sysDark(){return !!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);}
function themeUi(){
  var set=HT.getAttribute("data-theme"),dark=set?set==="dark":sysDark();
  $$("[data-thm]").forEach(function(b){b.setAttribute("aria-pressed",dark?"true":"false");});
  $$('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",set?(dark?"#4A2140":"#FFCFA8"):(/dark/.test(m.getAttribute("media")||"")?"#4A2140":"#FFCFA8"));});
}
$$("[data-thm]").forEach(function(b){on(b,"click",function(){
  var set=HT.getAttribute("data-theme"),dark=set?set==="dark":sysDark(),nx=dark?"light":"dark";
  try{
    if((nx==="dark")===sysDark()){HT.removeAttribute("data-theme");localStorage.removeItem("gmr-theme");}
    else{HT.setAttribute("data-theme",nx);localStorage.setItem("gmr-theme",nx);}
  }catch(e){HT.setAttribute("data-theme",nx);}
  themeUi();
});});
themeUi();
var barEl=$("bar");
function openSearch(){barEl.classList.add("open");window.scrollTo(0,0);q.focus();}
on($("tabSearch"),"click",openSearch);
on($("sBtn"),"click",function(){if(barEl.classList.contains("open")&&!q.value){barEl.classList.remove("open");}else openSearch();});



/* اختبار */
if($("quizStage")&&window.GMR_CARDS){
  var qScore=0,qTotal=0;
  var nextQ=function(){
    var pool=window.GMR_CARDS.slice(),pick=function(){return pool.splice(Math.floor(Math.random()*pool.length),1)[0];},right=pick(),opts=[right,pick(),pick(),pick()];
    opts.sort(function(){return Math.random()-.5;});
    var ob=$("quizOpts");$("quizStage").innerHTML=right[2];ob.innerHTML="";$("quizFb").textContent="";$("quizNext").hidden=true;$("quizMore").hidden=true;
    opts.forEach(function(c){var b=document.createElement("button");b.type="button";b.textContent=c[0];
      on(b,"click",function(){if(ob.classList.contains("done"))return;ob.classList.add("done");qTotal++;
        $$("button",ob).forEach(function(x){x.disabled=true;});
        if(c===right){qScore++;b.classList.add("ok");$("quizFb").textContent="إجابة صحيحة. "+right[1];}
        else{b.classList.add("no");ob.children[opts.indexOf(right)].classList.add("ok");$("quizFb").textContent="الصحيح: "+right[0]+". "+right[1];}
        $("quizScore").textContent="النتيجة: "+qScore+" من "+qTotal;$("quizNext").hidden=false;$("quizMore").href=LP+right[3];$("quizMore").hidden=false;});
      ob.appendChild(b);});
    ob.classList.remove("done");
  };
  on($("quizNext"),"click",nextQ);nextQ();
}

/* اختيارات مقترحة في صفحة «طلبي» */
if($("briefStart")&&window.GMR_SUGGEST)on($("briefStart"),"click",function(){window.GMR_SUGGEST.forEach(function(p){if(picks.indexOf(p)<0)picks.push(p);});save();sync();});

sync();

/* التقدّم: ما زاره القارئ يُحفَظ على جهازه فقط */
var PK="gmr-seen-v1",seen={c:[],t:[],l:""},BD=document.body,CH=BD.getAttribute("data-ch"),TM=BD.getAttribute("data-term");
try{var sp=JSON.parse(localStorage.getItem(PK)||"{}");if(sp&&Array.isArray(sp.c))seen.c=sp.c;if(sp&&Array.isArray(sp.t))seen.t=sp.t;if(sp&&typeof sp.l==="string")seen.l=sp.l;}catch(e){}
function slugOf(a){return (a.getAttribute("href")||"").replace(/index\.html$/,"").replace(/\/$/,"").split("/").pop();}
function markSeen(k,v){if(v&&seen[k].indexOf(v)<0){seen[k].push(v);try{localStorage.setItem(PK,JSON.stringify(seen));}catch(e){}}}
function markTerm(a){if(!CH)return;markSeen("t",CH+"/"+slugOf(a));paintChapter();}
function isDone(id){return seen.c.indexOf(id)>-1;}
function paintSide(){
  $$("[data-wd]").forEach(function(b){b.textContent=b.getAttribute("data-wd").split(",").filter(isDone).length;});
  $$(".wc a[data-ch]").forEach(function(a){a.classList.toggle("d",isDone(a.getAttribute("data-ch")));});
}
function paintHome(){
  var nodes=$$("#map .node");if(!nodes.length)return;
  var cur=null,done=0;
  /* «أنت هنا» = آخر محطّة فتحها القارئ، وإن لم يفتح شيئًا فالمحطّة الأولى */
  var first=null;
  nodes.forEach(function(n){var id=n.getAttribute("data-ch"),d=isDone(id);n.classList.toggle("done",d);n.classList.remove("now");if(d)done++;else if(!first)first=n;if(id===seen.l)cur=n;});
  cur=cur||first;
  if(cur)cur.classList.add("now");
  $$("#map .r2 path").forEach(function(p,i){p.classList.toggle("d",nodes[i].classList.contains("done")&&nodes[i+1].classList.contains("done"));});
  var last=cur||nodes[nodes.length-1],w=last.closest(".wrow");
  $("goN").textContent=last.getAttribute("data-no");$("goT").textContent=last.getAttribute("data-title");$("goA").href=last.getAttribute("href");
  $("goC").innerHTML=last.querySelector(".board").outerHTML;$("goB").style.width=Math.round(done/nodes.length*100)+"%";
  $$(".wjump a").forEach(function(a){a.classList.toggle("on",!!w&&a.getAttribute("href")==="#"+w.id);});
}
function paintChapter(){
  if(!CH||TM)return;var n=0;
  $$("main .grid .card").forEach(function(c){var a=c.querySelector("a.tl");if(!a)return;var i=c.querySelector(".rdc");if(!i){i=document.createElement("i");i.className="rdc";c.appendChild(i);}i.classList.toggle("on",seen.t.indexOf(CH+"/"+slugOf(a))>-1);});
  $$(".tlist a").forEach(function(a){var r=seen.t.indexOf(CH+"/"+slugOf(a))>-1;a.classList.toggle("rd",r);if(r)n++;});
  if($("seenN"))$("seenN").textContent=n;
  $$(".stops a").forEach(function(a){if(!a.classList.contains("n"))a.classList.toggle("d",isDone(a.getAttribute("data-ch")));});
}
if(CH){markSeen("c",CH);if(seen.l!==CH){seen.l=CH;try{localStorage.setItem(PK,JSON.stringify(seen));}catch(e){}}}
if(CH&&TM)markSeen("t",CH+"/"+TM);
if(seen.c.length)BD.classList.add("started");
paintSide();paintHome();paintChapter();
/* المشاهد الحيّة ثلاثية الأبعاد: يُجلَب ملفّها حين يقترب أوّل مشهد من الشاشة فقط */
(function(){
  var hosts=$$(".scene3d");if(!hosts.length||!("IntersectionObserver" in window))return;
  var started=false,io=new IntersectionObserver(function(es){
    if(started||!es.some(function(e){return e.isIntersecting;}))return;started=true;io.disconnect();
    var s=document.createElement("script"),v=HT.getAttribute("data-v");s.type="module";s.src=ROOTP+"assets/scenes.js"+(v?"?v="+v:"");document.head.appendChild(s);
  },{rootMargin:"400px"});
  hosts.forEach(function(h){io.observe(h);});
})();
/* فهرس الفصل: مفتوح على الشاشات الواسعة، ومطويّ على الهاتف */
if(typeof WIDE!=="undefined"&&WIDE.matches)$$(".cidx").forEach(function(d){d.open=true;});
/* على الشاشة الواسعة تبقى تفاصيل أوّل بطاقة ظاهرة بجانب الشبكة */
if(CH&&!TM&&typeof WIDE!=="undefined"&&WIDE.matches&&shCards){var fc=$$("main .grid .card").filter(shOk)[0];if(fc)openSheet(fc,true);}
