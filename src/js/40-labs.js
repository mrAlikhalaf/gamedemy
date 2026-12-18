/* ---------- 02 الشخصيات ---------- */
function fig(){
  var n=+$("propN").value,H=120,top=14,hd=H/n,r=hd/2,cx=112,o="",i,f=function(v){return v.toFixed(1);};
  o+='<line x1="34" y1="'+top+'" x2="34" y2="'+(top+H)+'" stroke="#8792AE" stroke-width="1.5"/>';
  for(i=0;i<=n;i++)o+='<line x1="34" y1="'+f(top+i*hd)+'" x2="46" y2="'+f(top+i*hd)+'" stroke="#8792AE" stroke-width="1.5"/>';
  var tw=Math.max(18,Math.min(hd*.78,40)),yB=top+hd,yH=yB+(H-hd)*.5,lw=tw*.36,aw=tw*.26;
  o+='<ellipse cx="'+cx+'" cy="'+(top+H+2)+'" rx="'+f(tw*.95)+'" ry="4" fill="rgba(10,20,40,.16)"/>';
  o+='<rect x="'+f(cx-tw/2+1)+'" y="'+f(yH-4)+'" width="'+f(lw)+'" height="'+f(top+H-yH+4)+'" rx="3" fill="#17324D"/><rect x="'+f(cx+tw/2-lw-1)+'" y="'+f(yH-4)+'" width="'+f(lw)+'" height="'+f(top+H-yH+4)+'" rx="3" fill="#17324D"/>';
  o+='<rect x="'+f(cx-tw/2-aw-1.5)+'" y="'+f(yB+2)+'" width="'+f(aw)+'" height="'+f((yH-yB)*.92)+'" rx="'+f(aw/2)+'" fill="#1B8F86"/><rect x="'+f(cx+tw/2+1.5)+'" y="'+f(yB+2)+'" width="'+f(aw)+'" height="'+f((yH-yB)*.92)+'" rx="'+f(aw/2)+'" fill="#1B8F86"/>';
  o+='<rect x="'+f(cx-tw/2)+'" y="'+f(yB-1)+'" width="'+f(tw)+'" height="'+f(yH-yB+1)+'" rx="6" fill="#2EC4B6"/>';
  o+='<circle cx="'+cx+'" cy="'+f(top+r)+'" r="'+f(r)+'" fill="#FFD3A8" stroke="#C98B5E" stroke-width="1.5"/>';
  var er=Math.max(1.3,r*.13),ex=r*.38,ey=top+r*1.08;
  o+='<circle cx="'+f(cx-ex)+'" cy="'+f(ey)+'" r="'+f(er)+'" fill="#17324D"/><circle cx="'+f(cx+ex)+'" cy="'+f(ey)+'" r="'+f(er)+'" fill="#17324D"/>';
  o+='<path d="M'+f(cx-r*.22)+" "+f(top+r*1.48)+"q"+f(r*.22)+" "+f(r*.2)+" "+f(r*.44)+' 0" fill="none" stroke="#17324D" stroke-width="'+f(Math.max(1,r*.07))+'" stroke-linecap="round"/>';
  $("propFig").innerHTML=o;
  var name=n<=3?"Chibi":n<=5?"Stylized":n===6?"Semi-realistic":"Realistic";
  $("propOut").textContent=n;
  $("p-prop").setAttribute("data-p","نِسَب الشخصية Proportions: نسبة الرأس إلى الطول الكلّي 1:"+n+" (نمط "+name+")"+(n<=3?"، لتظهر الملامح بوضوح على شاشة الهاتف.":"."));
}
on($("propN"),"input",function(){fig();sync();});fig();

/* ---------- 03 البيئة ---------- */
chips("parChips",function(v){var s=$("parScene");s.classList.remove("m-same","m-par");if(v!=="none")s.classList.add("m-"+v);});
on($("parAtm"),"change",function(){$("parScene").classList.toggle("atm",this.checked);});

/* ---------- 04 الإضاءة ---------- */
function light(){
  var deg=+$("lightA").value,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=120,cy=72,R=36,b=a+Math.PI;
  $("lg").setAttribute("fx",(.5+.3*c).toFixed(3));$("lg").setAttribute("fy",(.5-.3*s).toFixed(3));
  $("lSun").setAttribute("cx",(cx+c*66).toFixed(1));$("lSun").setAttribute("cy",(cy-s*58).toFixed(1));
  $("lShadow").setAttribute("cx",(cx-c*22).toFixed(1));
  $("lRim").setAttribute("d","M"+(cx+R*Math.cos(b-1)).toFixed(1)+" "+(cy-R*Math.sin(b-1)).toFixed(1)+"A"+R+" "+R+" 0 0 0 "+(cx+R*Math.cos(b+1)).toFixed(1)+" "+(cy-R*Math.sin(b+1)).toFixed(1));
  $("lightOut").textContent=deg+"°";
  $("lShadow").style.display=$("lt-shadow").checked?"":"none";$("lRim").style.display=$("lt-rim").checked?"":"none";$("lGlow").style.display=$("lt-glow").checked?"":"none";
}
["lightA","lt-shadow","lt-rim","lt-glow"].forEach(function(id){on($(id),"input",light);on($(id),"change",light);});light();

/* ---------- 06 الألوان ---------- */
function hex(h,s,l){h=((h%360)+360)%360;s/=100;l/=100;var a=s*Math.min(l,1-l),f=function(n){var k=(n+h/30)%12,v=l-a*Math.max(-1,Math.min(k-3,Math.min(9-k,1)));return ("0"+Math.round(v*255).toString(16)).slice(-2);};return ("#"+f(0)+f(8)+f(4)).toUpperCase();}
function hsv(){var h=+$("hsvH").value,s=+$("hsvS").value,l=+$("hsvL").value,sc=$("hsvScene");
  sc.style.setProperty("--rb",hex(h,s,l));sc.style.setProperty("--rd",hex(h,s,Math.max(l-14,3)));
  $("hsvHo").textContent=h;$("hsvSo").textContent=s;$("hsvLo").textContent=l;$("hsvHex").textContent=hex(h,s,l);}
["hsvH","hsvS","hsvL"].forEach(function(id){on($(id),"input",hsv);});hsv();

var harMode="comp",HN={mono:["أحادية Monochromatic","درجات مختلفة من لون واحد. هادئة ومتماسكة."],ana:["متجاورة Analogous","ألوان متجاورة على دائرة الألوان. منسجمة وطبيعية."],comp:["متكاملة Complementary","لونان متقابلان على دائرة الألوان. أقوى تباين، والشخصية تبرز بوضوح."],tri:["ثلاثية Triadic","ثلاثة ألوان متباعدة بالتساوي. حيوية ومرِحة."]};
function har(){
  var h=+$("harH").value,c,d;
  if(harMode==="mono"){c=[hex(h,45,20),hex(h,40,33),hex(h,70,62),hex(h,85,82)];d=hex(h,70,48);}
  else if(harMode==="ana"){c=[hex(h-30,45,22),hex(h-10,40,35),hex(h+25,75,60),hex(h+50,88,68)];d=hex(h+25,75,46);}
  else if(harMode==="tri"){c=[hex(h,45,22),hex(h,38,35),hex(h+120,72,58),hex(h+240,82,66)];d=hex(h+120,72,44);}
  else{c=[hex(h,45,22),hex(h,38,35),hex(h+180,82,62),hex(h+180,92,80)];d=hex(h+180,82,48);}
  var sc=$("harScene"),set=function(k,v){sc.style.setProperty(k,v);};
  set("--sky",c[0]);set("--gr",c[1]);set("--rb",c[2]);set("--rd",d);set("--ra",c[3]);set("--cl",c[3]);set("--coin",c[3]);set("--rk",c[0]);
  $("harSw").innerHTML=c.map(function(x){return '<i style="background:'+x+'">'+x+"</i>";}).join("");
  $("harHo").textContent=h;$("harNote").textContent=HN[harMode][0]+": "+HN[harMode][1];
  $("p-harmony").setAttribute("data-p","لوحة ألوان "+HN[harMode][0]+" للعبة كلّها: الخلفية "+c[0]+"، الأرضيات "+c[1]+"، الشخصية "+c[2]+"، العناصر المهمّة "+c[3]+".");
}
chips("harChips",function(v){harMode=v;har();sync();});on($("harH"),"input",function(){har();sync();});har();

/* ---------- 07 الواجهة ---------- */
var hud=$("hud"),hk=$("hudKeys"),HUD0=$("hudCap").textContent;
function hudPick(k){var btn=hk.querySelector('[data-k="'+k+'"]');if(!btn)return;var was=btn.classList.contains("on");
  $$(".chip",hk).forEach(function(c){c.classList.toggle("on",!was&&c===btn);});
  $$(".hot",hud).forEach(function(g){g.classList.toggle("sel",!was&&g.getAttribute("data-k")===k);});
  hud.classList.toggle("pick",!was);
  $("hudCap").textContent=was?HUD0:btn.textContent.replace(/\s+/g," ").trim()+": "+btn.getAttribute("data-d");}
on(hk,"click",function(e){var b=e.target.closest(".chip");if(b)hudPick(b.getAttribute("data-k"));});
on(hud,"click",function(e){var g=e.target.closest(".hot");if(g)hudPick(g.getAttribute("data-k"));});
on($("c-tabs"),"click",function(e){var b=e.target.closest("button");if(!b)return;$$("button",this).forEach(function(x){x.classList.toggle("on",x===b);});});
on($("c-toastBtn"),"click",function(){replay($("c-toast"),"show");});
on($("nineW"),"input",function(){$("nineBox").style.setProperty("--w",this.value+"%");$("nineOut").textContent=this.value+"%";});

/* ---------- 08 الحركة ---------- */
var E={lin:function(t){return t;},"in":function(t){return t*t*t;},out:function(t){return 1-Math.pow(1-t,3);},io:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},
  back:function(t){var c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);},
  bounce:function(t){var n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375;},
  elastic:function(t){return t===0?0:t===1?1:Math.pow(2,-10*t)*Math.sin((t*10-.75)*2.0944)+1;}};
var EN={lin:"ثابت Linear: سرعة واحدة من البداية إلى النهاية. حركة آلية جامدة؛ تصلح لأشرطة التحميل فقط.","in":"تسارُع Ease-in: يبدأ بطيئًا ثم يتسارع. للعناصر الخارجة من الشاشة.",out:"تباطُؤ Ease-out: يبدأ سريعًا ثم يهدأ. الأنسب لدخول عناصر الواجهة.",io:"تسارُع ثم تباطُؤ Ease-in-out: للتنقّل بين موضعين داخل الشاشة.",back:"تجاوُز Overshoot: يتخطّى الهدف قليلًا ثم يعود. للنوافذ والأزرار.",bounce:"ارتداد Bounce: يرتدّ عند الوصول كالكرة. للعناصر الساقطة والجوائز.",elastic:"مرونة Elastic: يهتزّ كالنابض ثم يستقرّ. للتنبيهات اللافتة."};
var eKey="out",eRaf=0;
function eDraw(){var f=E[eKey],d="";for(var i=0;i<=60;i++){var t=i/60;d+=(i?"L":"M")+(14+t*98).toFixed(1)+" "+(100-f(t)*70).toFixed(1);}$("easeCurve").setAttribute("d",d);$("easeNote").textContent=EN[eKey];}
function eSet(t){var e=E[eKey](t),tr=$("easeBall").parentNode,dist=Math.max(0,(tr.clientWidth-30)*.8);
  $("easeBall").style.transform="translateX("+(-dist*e).toFixed(1)+"px)";$("easeBox").style.transform="scale("+Math.max(e,0).toFixed(3)+")";
  $("easeDot").setAttribute("cx",(14+t*98).toFixed(1));$("easeDot").setAttribute("cy",(100-e*70).toFixed(1));}
function ePlay(){cancelAnimationFrame(eRaf);if(reduce){eSet(1);return;}var t0=performance.now();(function step(now){var t=Math.min(Math.max((now-t0)/1000,0),1);eSet(t);if(t<1)eRaf=requestAnimationFrame(step);})(t0);}
chips("easeChips",function(v){eKey=v;eDraw();ePlay();});on($("easeGo"),"click",ePlay);eDraw();

function burst(host,x,y,cols,n){for(var i=0;i<n;i++){var p=document.createElement("i"),a=Math.random()*6.283,d=22+Math.random()*34;
  p.className="pt";p.style.left=(x-3)+"px";p.style.top=(y-3)+"px";p.style.background=cols[i%cols.length];
  p.style.setProperty("--dx",(Math.cos(a)*d).toFixed(1)+"px");p.style.setProperty("--dy",(Math.sin(a)*d).toFixed(1)+"px");
  host.appendChild(p);setTimeout(function(q){q.remove();},600,p);}}
var dc=0,lc=0;
on($("deadBtn"),"click",function(){dc++;$("deadCount").textContent=dc;});
on($("liveBtn"),"click",function(){lc++;$("liveCount").textContent=lc;replay(this,"pop");var pad=$("livePad");burst(pad,pad.clientWidth/2,pad.clientHeight/2,["#FFC83D","#FFFFFF","#7CF0A6"],10);});

function arena(id,juicy){var st=$(id),bar=st.querySelector(".hp i"),foe=st.querySelector(".foe"),v=100;
  on(st,"click",function(){v-=20;if(v<0)v=100;bar.style.width=v+"%";if(!juicy)return;
    var go=function(){if($("fx-shake").checked)replay(st,"shake");
    foe.classList.remove("flash","knock");void foe.getBoundingClientRect();
    if($("fx-flash").checked)foe.classList.add("flash");if($("fx-knock").checked)foe.classList.add("knock");
    if($("fx-part").checked)burst(st,st.clientWidth/2,st.clientHeight/2+4,["#FFC83D","#FF7A59","#FFFFFF"],14);
    if($("fx-text").checked){var d=document.createElement("b");d.className="dmg";d.textContent="-20";st.appendChild(d);setTimeout(function(){d.remove();},720);}};if($("fx-stop").checked){foe.classList.add("stop");setTimeout(function(){foe.classList.remove("stop");go();},120);}else go();
  });}
arena("plainArena",false);arena("juicyArena",true);

chips("stChips",function(v){var r=$("rig"),b=r.classList.contains("show-bones");r.setAttribute("class","rig st-"+v+(b?" show-bones":""));});
on($("rigBones"),"change",function(){$("rig").classList.toggle("show-bones",this.checked);});
on($("fpsN"),"input",function(){$("reel").style.animationDuration=(6/this.value).toFixed(3)+"s";$("fpsOut").textContent=this.value;});

var cv=$("ptCv"),ctx=cv.getContext("2d"),PS=[],ptType="sparkle",ptRaf=0,ptLast=0,dpr=Math.min(window.devicePixelRatio||1,2);
var PT={
  sparkle:{n:16,c:["#FFF6C2","#FFC83D","#FFFFFF"],sp:[70,190],ang:[0,6.283],g:0,life:[.35,.75],sz:[3,6],shape:"star",drag:.9,note:"بريق Sparkle: لمعات قصيرة تنتشر وتختفي. عند جمع العملات والجوائز."},
  dust:{n:9,c:["#D8C9A8","#BFAE8A","#E9DEC6"],sp:[30,90],ang:[3.4,6],g:60,life:[.35,.65],sz:[5,10],shape:"dot",grow:.6,alpha:.7,note:"غبار Dust: نفخة صغيرة عند القفز والهبوط والانزلاق."},
  smoke:{n:10,c:["#C9CEDA","#9AA3B8","#E4E7EE"],sp:[12,40],ang:[4.2,5.2],g:-28,life:[.9,1.6],sz:[9,16],shape:"dot",grow:1.4,alpha:.5,note:"دخان Smoke: سحب تصعد ببطء وتكبر ثم تتلاشى. بعد الانفجارات."},
  fire:{n:20,c:["#FFE27A","#FF9F43","#E5483B"],sp:[20,80],ang:[4.3,5.1],g:-150,life:[.35,.75],sz:[6,12],shape:"dot",grow:-.8,alpha:.9,add:true,note:"نار Fire: ألسنة تصعد وتصغر، من الأصفر إلى الأحمر."},
  confetti:{n:34,c:["#FF5D5D","#FFC83D","#2FBF6B","#4D7CFE","#B06BFF","#FFFFFF"],sp:[150,330],ang:[3.9,5.5],g:520,life:[1.3,2.1],sz:[5,8],shape:"rect",spin:12,drag:.985,note:"قصاصات Confetti: قصاصات ملوّنة تنطلق ثم تتساقط. عند الفوز."},
  coins:{n:9,c:["#FFC83D"],sp:[190,300],ang:[4.1,5.3],g:700,life:[.9,1.3],sz:[7,7],shape:"coin",note:"عملات Coin Burst: عملات تتناثر ثم تسقط. عند فتح الصناديق."}};
function rnd(a){return a[0]+Math.random()*(a[1]-a[0]);}
function ptSize(){var r=cv.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;}}
function emit(x,y){var t=PT[ptType];for(var i=0;i<t.n;i++){var a=rnd(t.ang),s=rnd(t.sp);PS.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,age:0,life:rnd(t.life),sz:rnd(t.sz),c:t.c[i%t.c.length],rot:Math.random()*6.28,vr:(Math.random()-.5)*(t.spin||0),t:t});}
  if(!ptRaf){ptLast=performance.now();ptRaf=requestAnimationFrame(ptStep);}}
function ptStep(now){var dt=Math.min(Math.max((now-ptLast)/1000,0),.05);ptLast=now;ptSize();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  PS=PS.filter(function(p){p.age+=dt;if(p.age>=p.life)return false;var t=p.t,k=p.age/p.life;p.vy+=t.g*dt;if(t.drag){var d=Math.pow(t.drag,dt*60);p.vx*=d;p.vy*=d;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
    var s=Math.max(.5,p.sz*(1+(t.grow||0)*k));ctx.globalAlpha=(t.alpha||1)*(1-k*k);ctx.globalCompositeOperation=t.add?"lighter":"source-over";ctx.fillStyle=p.c;
    ctx.save();ctx.translate(p.x,p.y);
    if(t.shape==="rect"){ctx.rotate(p.rot);ctx.fillRect(-s/2,-s/3,s,s*.66*Math.abs(Math.cos(p.rot*1.7))+1);}
    else if(t.shape==="star"){ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.3,-s*.3);ctx.lineTo(s,0);ctx.lineTo(s*.3,s*.3);ctx.lineTo(0,s);ctx.lineTo(-s*.3,s*.3);ctx.lineTo(-s,0);ctx.lineTo(-s*.3,-s*.3);ctx.closePath();ctx.fill();}
    else if(t.shape==="coin"){ctx.beginPath();ctx.ellipse(0,0,s*Math.abs(Math.cos(p.age*9))+1,s,0,0,6.283);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#D99A00";ctx.stroke();}
    else{ctx.beginPath();ctx.arc(0,0,s,0,6.283);ctx.fill();}
    ctx.restore();return true;});
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  ptRaf=PS.length?requestAnimationFrame(ptStep):0;}
on($("ptPad"),"click",function(e){var r=this.getBoundingClientRect();ptSize();emit(e.clientX-r.left,e.clientY-r.top);});
chips("ptChips",function(v){ptType=v;$("ptNote").textContent=PT[v].note;var r=$("ptPad").getBoundingClientRect();if(r.width){ptSize();emit(r.width/2,r.height*.62);}});
$("ptNote").textContent=PT.sparkle.note;

chips("trChips",function(v){var p=$("trPad");p.className="pad";void p.getBoundingClientRect();p.className="pad tr-"+v;});

var flyV=120;
on($("flyBtn"),"click",function(){
  var pad=$("flyPad"),pr=pad.getBoundingClientRect(),b=this.getBoundingClientRect(),t=$("flyPill").getBoundingClientRect();
  var sx=b.left+b.width/2-pr.left,sy=b.top+b.height/2-pr.top,ex=t.left+14-pr.left,ey=t.top+t.height/2-pr.top,from=flyV,to=(flyV+=50);
  if(reduce||!pad.animate){$("flyNum").textContent=to;return;}
  for(var i=0;i<6;i++){(function(i){var c=document.createElement("i");c.className="fcoin";c.style.left=(sx-8)+"px";c.style.top=(sy-8)+"px";pad.appendChild(c);
    var mx=(Math.random()-.5)*90,my=14+Math.random()*34;
    var an=c.animate([{transform:"translate(0,0) scale(.3)",opacity:0},{transform:"translate("+mx.toFixed(0)+"px,"+my.toFixed(0)+"px) scale(1)",opacity:1,offset:.28},{transform:"translate("+(ex-sx).toFixed(0)+"px,"+(ey-sy).toFixed(0)+"px) scale(.6)",opacity:1}],{duration:650,delay:i*70,easing:"cubic-bezier(.5,0,.3,1)",fill:"both"});
    an.onfinish=function(){c.remove();replay($("flyPill"),"bump");};})(i);}
  var t0=performance.now()+500;(function step(now){var k=Math.min(Math.max((now-t0)/700,0),1);if(flyV===to||k<1)$("flyNum").textContent=Math.round(from+(to-from)*k);if(k<1)requestAnimationFrame(step);})(performance.now());
});

/* ---------- 09 الصوت ---------- */
var AC=null;
function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error("no audio");AC=new C();}if(AC.state==="suspended")AC.resume();return AC;}
function tone(f,t0,d,type,vol,f2){var a=ac(),o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(vol,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+d+.03);}
function noise(d,vol){var a=ac(),n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(var i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource(),g=a.createGain();g.gain.value=vol;s.buffer=b;s.connect(g);g.connect(a.destination);s.start();}
var SND={click:function(){tone(700,0,.05,"square",.07);},coin:function(){tone(988,0,.08,"square",.08);tone(1319,.08,.28,"square",.08);},jump:function(){tone(260,0,.2,"square",.08,620);},hit:function(){noise(.16,.3);tone(170,0,.16,"sawtooth",.14,55);},
  win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*.12,.24,"triangle",.16);});},lose:function(){[392,330,262,196].forEach(function(f,i){tone(f,i*.17,.32,"triangle",.16);});},power:function(){[392,523,659,784,1047].forEach(function(f,i){tone(f,i*.06,.1,"square",.07);});},levelup:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*.09,.14,"triangle",.16);});tone(1319,.36,.5,"triangle",.16);},error:function(){tone(190,0,.12,"sawtooth",.12);tone(140,.15,.22,"sawtooth",.12);},boom:function(){noise(.55,.4);tone(95,0,.5,"sawtooth",.18,30);},tick:function(){tone(1200,0,.035,"square",.06);},whoosh:function(){noise(.28,.16);tone(900,0,.25,"sine",.05,180);},coinv:function(){var k=.88+Math.random()*.3;tone(988*k,0,.08,"square",.08);tone(1319*k,.08,.28,"square",.08);}};
["sndChips","sndChips2","sndPitch"].forEach(function(id){on($(id),"click",function(e){var b=e.target.closest(".chip");if(!b)return;try{SND[b.getAttribute("data-v")]();}catch(err){say("تعذّر تشغيل الصوت في هذا المتصفّح.");}});});

/* ---------- 10 ملفات التسليم ---------- */
(function(){var x=$("rasterCv").getContext("2d");x.fillStyle="#FFC83D";x.strokeStyle="#D99A00";x.lineWidth=3;x.beginPath();x.arc(24,24,20,0,6.3);x.fill();x.stroke();
  x.strokeStyle="#E9A92B";x.lineWidth=2;x.beginPath();x.arc(24,24,13,0,6.3);x.stroke();
  x.fillStyle="rgba(255,255,255,.85)";x.beginPath();x.moveTo(24,13);x.lineTo(31,24);x.lineTo(24,35);x.lineTo(17,24);x.closePath();x.fill();})();
on($("zoomN"),"input",function(){var v=this.value;$$(".zoomv").forEach(function(z){z.style.setProperty("--z",v);});$("zoomOut").textContent=v+"×";});
