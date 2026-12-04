[
description = "{info}"
field width = 8; field height = 8; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info="";
Function num(v,d){if(v<0 && abs(v)>0.5*pow(10,-d)){return "−"+format(-v,d);}return format(abs(v),d);}

float theta=45; float pointx=0; float pointy=0; float last=-1000;
string mode="circle"; string was="";
Function level(x){return pointx+pointy-x;}
func lev(x)=level(x);
draw Function { name = "levline"; f = "lev"; xmin = -2; xmax = 2; color = #16a34a; thickness = 2 }
draw Graph { name = "allowed"; graph = "gallowed"; nodeColor = #2563eb; edgeColor = #2563eb; nodeRadius = 0; edgeWidth = 3; labels = false; interactive = false; showWeights = false }
draw Graph { name = "cursor"; graph = "gpoint"; nodeColor = #f97316; edgeColor = #f97316; nodeRadius = 7; edgeWidth = 3; labels = false; interactive = false; showWeights = false }
new UI { type = select; label = "допустимое множество"; variable = mode; options = ("circle", "line", "point"); labels = ("Окружность x²+y²=1", "Прямая x=0", "Единственная точка x²+y²=0"); default = "circle" }
new UI { type = slider; label = "параметр θ"; variable = theta; min = 0; max = 360; step = 15; default = 45 }

Update {
 if(last!=theta || was!=mode) {
  was=mode; last=theta;
  gallowed=newGraph(); gpoint=newGraph();
  if(mode=="circle"){
    repeat(73){float a=i*pi/36; string q=num(i,0); addNode(gallowed,"a"+q,[cos(a),sin(a)]); if(i>0){addEdge(gallowed,"a"+num(i-1,0),"a"+q);}}
    pointx=cos(theta*pi/180); pointy=sin(theta*pi/180);
    float tang=pointx-pointy;
    info="Окружность: f = x+y, θ = "+num(theta,0)+"°. f = "+num(pointx+pointy,4)+". Производная по θ (в радианах) = "+num(tang,4)+". Ранг ограничения = 1. ";
    if(abs(tang)<0.0000001){
      float lambda=(pointx+pointy)/2;
      if(pointx+pointy>0){info=info+"Максимум; λ = "+num(lambda,4)+".";}else{info=info+"Минимум; λ = "+num(lambda,4)+".";}
    } else {info=info+"Не кандидат Лагранжа: наклон вдоль окружности отличен от нуля.";}
  }
  if(mode=="line"){
   addNode(gallowed,"a",[0,-3]);addNode(gallowed,"b",[0,3]);addEdge(gallowed,"a","b");
   pointx=0;pointy=(theta-180)/90;
   info="Прямая x = 0: f = y = "+num(pointy,4)+". Ранг ограничения = 1. Вдоль прямой f растёт без границы и убывает без границы; экстремумов нет.";
  }
  if(mode=="point"){
   pointx=0;pointy=0;
   info="Ограничение x²+y²=0 оставляет только (0; 0), f = 0. Это и минимум, и максимум. Ранг ограничения = 0; обычное условие Лагранжа неприменимо.";
  }
  addNode(gpoint,"here",[pointx,pointy]);
 }
}
]