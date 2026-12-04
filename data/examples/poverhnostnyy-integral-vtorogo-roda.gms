[
description="{info}"
field width=14; field height=11; camera type=fixed; show grid=false; show axes=false;
float h=0; float dir=1; float oldH=-1; float oldDir=0;
new UI {type=slider;label="Высота правого края h";variable=h;min=0;max=3;step=1;default=0}
new UI {type=button;label="Развернуть нормаль";action="dir=-dir"}
string info=""; string line1=""; string line2="";
draw Graph {name="Projection";graph="geom";nodeRadius=0;edgeWidth=4;labels=false;interactive=false;showWeights=false;}
draw Text {name="Orientation";pos=(0,-2.7);text=line1;size=0.95;color=#cbd5e1}
draw Text {name="Result";pos=(0,-3.55);text=line2;size=1.1;color=#22c55e}
Update {
if(oldH!=h || oldDir!=dir){
 geom=newGraph();
 addNode(geom,"a",[-3,-1.5],""); addNode(geom,"b",[0,h-1.5],""); addNode(geom,"c",[2,h-0.3],""); addNode(geom,"d",[-1,-0.3],"");
 addEdge(geom,"a","b",1,"#38bdf8"); addEdge(geom,"b","c",1,"#38bdf8"); addEdge(geom,"c","d",1,"#38bdf8"); addEdge(geom,"d","a",1,"#38bdf8");
 addNode(geom,"cs",[0.5,h-1.2],""); addNode(geom,"ds",[-2.5,-1.2],""); addEdge(geom,"cs","ds",1,"#0e7490");
 addNode(geom,"cm",[1,h-0.9],""); addNode(geom,"dm",[-2,-0.9],""); addEdge(geom,"cm","dm",1,"#0e7490");
 addNode(geom,"ct",[1.5,h-0.6],""); addNode(geom,"dt",[-1.5,-0.6],""); addEdge(geom,"ct","dt",1,"#0e7490");
 float cx=-0.5; float cy=h/2-0.9; float nx=-0.75*h; float ny=1; float scale=1.45/sqrt(nx*nx+ny*ny);
 float ux=dir*nx*scale; float uy=dir*ny*scale;
 addNode(geom,"center",[cx,cy],""); addNode(geom,"tip",[cx+ux,cy+uy],"");
 addNode(geom,"wingL",[cx+0.74*ux-0.17*uy,cy+0.74*uy+0.17*ux],"");
 addNode(geom,"wingR",[cx+0.74*ux+0.17*uy,cy+0.74*uy-0.17*ux],"");
 addEdge(geom,"center","tip",1,"#c084fc"); addEdge(geom,"tip","wingL",1,"#c084fc"); addEdge(geom,"tip","wingR",1,"#c084fc");
 oldH=h; oldDir=dir;
}
line1="Нормаль с положительной z-составляющей";
if(dir<0){line1="Нормаль с отрицательной z-составляющей";}
float value=dir*(4-2*h);
string val=format(abs(value),0);
if(value<0){val="−"+val;}
line2="h = "+format(h,0)+"; поток = "+val;
info=line1+". "+line2+".";
}
]
