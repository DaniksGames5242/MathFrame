[
description = "{info}"
field width = 8; field height = 16; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float lam = -1; float target = 1; float h = 0.3; float viewMode = 2; float sample = -1;
string eq = "decay"; string info="";
Function num(v,d){if(v<0 && abs(v)>0.5*pow(10,-d)){return "−"+format(-v,d);}return format(abs(v),d);}
Function rhs(t,y){return lam*y;}
func truecurve(z) = exp(lam*z);
draw Function { name = "truth"; f = "truecurve"; xmin = 0; xmax = 2; segments = 100; color = #2563eb; thickness = 3 }
draw Graph { name = "graphEuler"; graph = "ge"; nodeColor = #f97316; edgeColor = #f97316; nodeRadius = 5; edgeWidth = 3; labels = false; interactive = false; showWeights = false; active = viewMode != 2 }
draw Graph { name = "graphRK"; graph = "gr"; nodeColor = #16a34a; edgeColor = #16a34a; nodeRadius = 5; edgeWidth = 3; labels = false; interactive = false; showWeights = false; active = viewMode != 1 }
new UI { type = select; label = "правая часть f(t,y)"; variable = eq; options = ("decay","rise"); labels = ("y′ = −y","y′ = y"); default = "decay" }
new UI { type = slider; label = "желаемый шаг h"; variable = h; min = 0.1; max = 1.5; step = 0.05; default = 0.3 }
new UI { type = slider; label = "цель T"; variable = target; min = 0; max = 2; step = 0.5; default = 1 }
Update {
 lam=-1; if(eq=="rise"){lam=1;}
 float key = (lam+1)*100000+h*1000+target;
 if(key != sample){
   sample=key; ge=newGraph(); gr=newGraph(); addNode(ge,"e0",[0,1]); addNode(gr,"r0",[0,1]);
   float t=0; float e=1; float rk=1; float n=0; float last=0;
   repeat(25){
     float remain = target-t;
     if(remain>0.000000001){
       float delta=min(h,remain); last=delta;
       float k1=rhs(t,rk); float k2=rhs(t+delta/2,rk+delta*k1/2); float k3=rhs(t+delta/2,rk+delta*k2/2); float k4=rhs(t+delta,rk+delta*k3);
       e=e+delta*rhs(t,e); rk=rk+delta*(k1+2*k2+2*k3+k4)/6;
       if(remain<=h+0.000000001){t=target;} else {t=t+delta;}
       n=n+1; string token=num(n,0); string prev=num(n-1,0);
       addNode(ge,"e"+token,[t,e]); addEdge(ge,"e"+prev,"e"+token);
       addNode(gr,"r"+token,[t,rk]); addEdge(gr,"r"+prev,"r"+token);
     }
   }
   float trueEnd=exp(lam*t);
   info="Правая часть f(t,y) = "+(lam<0?"−y":"y")+"; начальное y(0)=1. Цель T = "+num(target,2)+"; достигнуто t = "+num(t,2)+", шагов "+num(n,0)+", последний δ = "+num(last,2)+". Точное y(T) = "+num(trueEnd,6)+".";
   if(viewMode != 2){info=info+" Эйлер: "+num(e,6)+", ошибка "+num(abs(e-trueEnd),6)+".";}
   if(viewMode != 1){info=info+" РК4: "+num(rk,6)+", ошибка "+num(abs(rk-trueEnd),6)+".";}
   info=info+" На графике синяя линия — точное решение; численное вычисление использует правую часть, а не значения синей линии.";
 }
}
]