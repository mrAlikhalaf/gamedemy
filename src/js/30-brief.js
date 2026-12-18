/* ---------- الطلب ---------- */
var KEY="gvg-brief-v1",picks=[];
try{var sv=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(sv))picks=sv.filter(function(x){return typeof x==="string"&&x;});}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(picks));}catch(e){}}
var acts=[];
$$("[data-p]").forEach(function(el){
  var li=el.tagName==="LI",act=document.createElement("div"),add=document.createElement("button");act.className="act";
  var c=document.createElement("button");c.type="button";c.className="cp";c.textContent="انسخ الجملة";act.appendChild(c);
  add.type="button";add.className="add";act.appendChild(add);
  if(li)el.insertBefore(act,el.querySelector(".d"));else(el.classList.contains("card")?el.querySelector(".meta"):el).appendChild(act);
  acts.push({el:el,add:add,li:li});
});
var ASSET={char:"رسم شخصية",env:"رسم خلفية وبيئة",ui:"تصميم واجهة",icons:"طقم أيقونات",game:"التصميم البصري الكامل"};
function renderBrief(){
  var ul=$("briefList"),tn=$("tabN");$$(".bn").forEach(function(b){b.textContent=picks.length;b.hidden=!picks.length;});if(!ul){if(tn){tn.textContent=picks.length;tn.hidden=!picks.length;}return;}ul.innerHTML="";
  picks.forEach(function(p,i){var li=document.createElement("li"),s=document.createElement("span"),b=document.createElement("button");s.textContent=p;b.type="button";b.textContent="حذف";b.setAttribute("data-rm",i);li.appendChild(s);li.appendChild(b);ul.appendChild(li);});
  var has=picks.length>0,a=(document.querySelector('input[name="bAsset"]:checked')||{}).value||"char";
  $("briefEmpty").hidden=has;$("briefOut").hidden=!has;$("briefCopy").hidden=!has;$("briefClear").hidden=!has;$("briefStart").hidden=has;
  $("briefOut").textContent=["أريد "+ASSET[a]+" للعبة هاتف، بالمواصفات الآتية:"].concat(picks.map(function(p){return "- "+p;}),["التزم بالنمط والألوان نفسها في كل العناصر، وابدأ بنموذج واحد أعتمده قبل إكمال البقية."]).join("\n");
  var tn=$("tabN");tn.textContent=picks.length;tn.hidden=!picks.length;
}
function sync(){acts.forEach(function(a){var p=a.el.getAttribute("data-p"),isOn=!!p&&picks.indexOf(p)>-1;a.add.classList.toggle("on",isOn);a.add.textContent=isOn?"في طلبي":"أضِف إلى طلبي";a.add.setAttribute("aria-pressed",isOn?"true":"false");});renderBrief();}
document.addEventListener("click",function(e){
  var b=e.target.closest(".act button");if(!b)return;var el=b.closest("[data-p]"),p=el&&el.getAttribute("data-p");if(!p)return;
  if(b.classList.contains("add")){var i=picks.indexOf(p);if(i>-1){picks.splice(i,1);say("حُذفت من طلبك");}else{picks.push(p);say("أُضيفت إلى طلبك");}save();sync();}
  else copyText(p);
});
on($("briefList"),"click",function(e){var b=e.target.closest("[data-rm]");if(!b)return;picks.splice(+b.getAttribute("data-rm"),1);save();sync();});
on($("briefCopy"),"click",function(){copyText($("briefOut").textContent);});
on($("briefClear"),"click",function(){picks=[];save();sync();});
on($("briefStart"),"click",function(){["t-outline","t-side","p-limited","p-contrast","p-uirules","lab-ease","p-btn"].forEach(function(id){var el=$(id),p=el&&el.getAttribute("data-p");if(p&&picks.indexOf(p)<0)picks.push(p);});save();sync();});
$$('input[name="bAsset"]').forEach(function(i){on(i,"change",renderBrief);});
