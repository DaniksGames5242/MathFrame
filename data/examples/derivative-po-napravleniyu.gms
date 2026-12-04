[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float vx=1;float vy=0;
new UI { type = slider; label = "первая координата направления"; variable = vx; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "вторая координата направления"; variable = vy; min = -3; max = 3; step = 1; default = 0 }
draw Graph { name = "Grad"; graph = "gradG"; nodeColor = #3b82f6; nodeRadius = 5; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "Dir"; graph = "dirG"; nodeColor = #22c55e; nodeRadius = 6; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "P"; pos = (1,2); color = #f97316; dynamic = false; collision = false; text = true("P") }
string last="";
Update {
 string key=xy(vx,vy);
 if(key!=last){last=key;gradG=newGraph();dirG=newGraph();
 addNode(gradG,"a",[1,2]);addNode(gradG,"b",[2,4]);addEdge(gradG,"a","b",1,"#3b82f6");
 float norm=sqrt(vx*vx+vy*vy);
 if(norm==0){info="v = (0; 0): направление не определено.";}
 else {
  float ux=vx/norm;float uy=vy/norm;float d=2*ux+4*uy;
  addNode(dirG,"a",[1,2]);addNode(dirG,"b",[1+2*ux,2+2*uy]);addEdge(dirG,"a","b",1,"#22c55e");
  info="v = "+xy(vx,vy)+". Единичное u = "+xy(ux,uy)+". Производная по направлению = "+ns(d,3)+".";
 }
 }
}
]