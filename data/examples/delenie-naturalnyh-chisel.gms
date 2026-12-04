[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float gg=3;float qq=4;float lastKey=-1;
new UI { type = slider; label = "число равных групп"; variable = gg; min = 1; max = 5; step = 1; default = 3 }
new UI { type = slider; label = "фишек в каждой группе"; variable = qq; min = 0; max = 10; step = 1; default = 4 }

draw Graph {name="Trays";graph="trays";edgeColor=#64748b;nodeRadius=0;edgeWidth=3;interactive=false;labels=false;showWeights=false}
draw Graph {name="Tokens";graph="tokens";nodeColor=#f97316;nodeRadius=6;interactive=false;labels=false;showWeights=false}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,3.8899999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,2.78); text = row2; size = 1.15; color = #22c55e }
Update {

float nn=gg*qq;
row0="Делимое: "+ns(nn,0)+". Делитель: "+ns(gg,0)+". Частное: "+ns(qq,0)+".";
row1=ns(nn,0)+" : "+ns(gg,0)+" = "+ns(qq,0)+".";
row2="Проверка умножением: "+ns(gg,0)+" × "+ns(qq,0)+" = "+ns(nn,0)+".";
float key=gg*100+qq;
if(lastKey!=key){
 lastKey=key; trays=newGraph(); tokens=newGraph();
 repeat(gg){
  float group=i;float xc=(group-(gg-1)/2)*3;float yy=-0.3;
  string an="a"+ns(group,0);string bn="b"+ns(group,0);string cn="c"+ns(group,0);string dn="d"+ns(group,0);
  addNode(trays,an,[xc-1.22,yy+0.65]);addNode(trays,bn,[xc+1.22,yy+0.65]);addNode(trays,cn,[xc+1.22,yy-2.2]);addNode(trays,dn,[xc-1.22,yy-2.2]);
  addEdge(trays,an,bn,1);addEdge(trays,bn,cn,1);addEdge(trays,cn,dn,1);addEdge(trays,dn,an,1);
  repeat(qq){float j=i; addNode(tokens,"t"+ns(group,0)+"_"+ns(j,0),[xc+(j-2*floor(j/2)-0.5)*0.74,yy+0.3-floor(j/2)*0.51]);}
 }
}

info=row0+" "+row1+" "+row2;
}
]