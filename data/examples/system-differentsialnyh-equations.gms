[
description = "{info}"
field width = 6; field height = 6; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float h=0.3; float target=1; float sample=-1;
string info="";
Function num(v,d){if(v<0 && abs(v)>0.5*pow(10,-d)){return "−"+format(-v,d);}return format(abs(v),d);}
func up(x)=sqrt(1-x*x);
func down(x)=-sqrt(1-x*x);
draw Function { name = "upper"; f = "up"; xmin = -1; xmax = 1; segments = 100; color = #2563eb; thickness = 3 }
draw Function { name = "lower"; f = "down"; xmin = -1; xmax = 1; segments = 100; color = #2563eb; thickness = 3 }
draw Graph { name = "path"; graph = "gpath"; nodeColor = #f97316; edgeColor = #f97316; edgeWidth = 3; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
new UI { type = slider; label = "желаемый шаг h"; variable = h; min = 0.1; max = 1.5; step = 0.05; default = 0.3 }
new UI { type = slider; label = "цель T"; variable = target; min = 0; max = 2; step = 0.5; default = 1 }
Update {
 float key = h*1000+target;
 if(key != sample){
  sample=key; gpath=newGraph();
  float t=0; float u=1; float v=0; float last=0; float n=0;
  addNode(gpath,"p0",[1,0]);
  repeat(25){
   float remain=target-t;
   if(remain>0.000000001){
    float delta=min(h,remain); last=delta;
    float nextu=u+delta*v; float nextv=v-delta*u;
    u=nextu; v=nextv;
    if(remain<=h+0.000000001){t=target;} else {t=t+delta;}
    n=n+1; string key1=num(n,0); string prev=num(n-1,0);
    addNode(gpath,"p"+key1,[u,v]); addEdge(gpath,"p"+prev,"p"+key1);
   }
  }
  float ue=cos(t); float ve=-sin(t); float err=sqrt(pow(u-ue,2)+pow(v-ve,2)); float radius=sqrt(u*u+v*v);
  info="Достигнуто t = "+num(t,2)+", шагов "+num(n,0)+", последний δ = "+num(last,2)+". Эйлер: ("+num(u,6)+"; "+num(v,6)+"), радиус "+num(radius,6)+". Точное: ("+num(ue,6)+"; "+num(ve,6)+"), радиус 1. Ошибка по расстоянию "+num(err,6)+".";
 }
}
]