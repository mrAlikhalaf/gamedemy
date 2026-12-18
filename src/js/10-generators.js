/* ---------- رسوم مولَّدة ---------- */
var PX=["................",".......YY.......",".......KK.......","...TTTTTTTTTT...","...TTTTTTTTTD...","...TWWTTTWWTD...","...TWPTTTWPTD...","...TTTTTTTTTD...","...TTPPPPPTTD...","...DDDDDDDDDD...",".....KKKKKK.....","..T.TTTTTTTD.T..","..T.TTTYYTTD.T..","..D.TTTYYTTD.D..","....DDDDDDDD....",".....KK..KK....."];
var PAL={color:{T:"#2EC4B6",D:"#1B8F86",Y:"#FFC83D",W:"#FFFFFF",K:"#17324D",P:"#17324D"},mono:{T:"#263A2E",D:"#263A2E",Y:"#263A2E",W:"#263A2E",K:"#263A2E"}};
$$("svg[data-px]").forEach(function(sv){var p=PAL[sv.getAttribute("data-px")],s="";
  PX.forEach(function(row,y){for(var x=0;x<16;x++){var c=p[row.charAt(x)];if(c)s+='<rect x="'+(4+x*7)+'" y="'+(4+y*7)+'" width="7.06" height="7.06" fill="'+c+'"/>';}});
  sv.innerHTML=s;});

(function(){var V=[],x,y,z;function add(a,b,c,k){V.push([a,b,c,k]);}
  add(1,1,0,"K");add(3,1,0,"K");
  for(x=1;x<=3;x++)for(y=0;y<=2;y++)for(z=1;z<=2;z++)add(x,y,z,(x===2&&y===2&&z===2)?"Y":"T");
  for(z=1;z<=2;z++){add(0,1,z,"D");add(4,1,z,"D");}
  for(x=1;x<=3;x++)for(y=0;y<=2;y++)for(z=3;z<=5;z++){var k="T";if(y===2&&z===4&&x!==2)k="W";if(y===2&&z===3&&x===2)k="K";add(x,y,z,k);}
  add(2,1,6,"K");add(2,1,7,"Y");
  V.sort(function(a,b){return (a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]);});
  var C={T:["#7DEBDF","#2EC4B6","#1B8F86"],D:["#3FD0C2","#1E9E93","#146F66"],Y:["#FFE89A","#FFC83D","#D99A00"],K:["#2F4E70","#17324D","#0E2236"],W:["#FFFFFF","#EAF2F7","#C5D3DD"]};
  var w=9,h=4.5,zh=9,cx=51,cy=80,o='<ellipse cx="60" cy="111" rx="30" ry="5" fill="rgba(10,20,40,.16)"/>';
  function poly(pts,f){return '<polygon points="'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ")+'" fill="'+f+'" stroke="'+f+'" stroke-width=".5" stroke-linejoin="round"/>';}
  V.forEach(function(v){var X=cx+(v[0]-v[1])*w,Y=cy+(v[0]+v[1])*h-(v[2]+1)*zh,c=C[v[3]];
    o+=poly([[X-w,Y+h],[X,Y+2*h],[X,Y+2*h+zh],[X-w,Y+h+zh]],c[1]);
    o+=poly([[X,Y+2*h],[X+w,Y+h],[X+w,Y+h+zh],[X,Y+2*h+zh]],c[2]);
    o+=poly([[X,Y],[X+w,Y+h],[X,Y+2*h],[X-w,Y+h]],c[0]);});
  $("voxelRobot").innerHTML=o;})();

(function(){var m=["............","......PP....","..PP......GG","GGGG..GGGGDD","DDDDWWDDDDDD"];
  function tile(c,X,Y){var s="";
    if(c==="D"||c==="G"){s+='<rect x="'+X+'" y="'+Y+'" width="20" height="20" fill="#8A5A3C"/><circle cx="'+(X+6)+'" cy="'+(Y+11)+'" r="1.7" fill="#6B432B"/><circle cx="'+(X+14)+'" cy="'+(Y+15)+'" r="1.7" fill="#6B432B"/>';}
    if(c==="G"){s+='<rect x="'+X+'" y="'+Y+'" width="20" height="6" fill="#5DBB63"/><rect x="'+X+'" y="'+(Y+6)+'" width="20" height="2" fill="#3F9A49"/>';}
    if(c==="P"){s+='<rect x="'+X+'" y="'+Y+'" width="20" height="9" fill="#B9783E"/><rect x="'+X+'" y="'+Y+'" width="20" height="3" fill="#E3AC6D"/>';}
    if(c==="W"){s+='<rect x="'+X+'" y="'+Y+'" width="20" height="20" fill="#4D9DE0"/><path d="M'+X+" "+(Y+5)+'q5 -4 10 0t10 0" fill="none" stroke="#CFE8F7" stroke-width="1.6"/>';}
    return s;}
  var o='<rect width="240" height="100" fill="#BFE3F5"/>',g="";
  m.forEach(function(r,y){for(var x=0;x<12;x++){o+=tile(r.charAt(x),x*20,y*20);g+='<rect x="'+(x*20)+'" y="'+(y*20)+'" width="20" height="20" fill="none" stroke="rgba(18,23,43,.16)" stroke-width=".6"/>';}});
  $("tileLevel").innerHTML=o+g+'<use href="#robot" x="2" y="26" width="36" height="36"/>';
  var t="";["G","D","P","W"].forEach(function(c,i){t+=tile(c,i*28,0)+'<rect x="'+(i*28)+'" y="0" width="20" height="20" fill="none" stroke="#12172B" stroke-width=".8"/>';});
  $("tileSet").innerHTML=t;})();
