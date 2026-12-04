[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float multiplier=1; float kind=0; float oldM=-9; float oldK=-1; string info=""; string caption="";
new UI {type=slider; label="Множитель a"; variable=multiplier; min=-3; max=3; step=0.5; default=1}
new UI {type=button; label="Прямая: Y = aX"; action="kind=0"}
new UI {type=button; label="Парабола: Y = aX²"; action="kind=1"}
new UI {type=button; label="Постоянная Y = 2"; action="kind=2"}
draw Graph {name="axes"; graph="axesGraph"; nodeRadius=0; edgeWidth=2; interactive=false}
draw Graph {name="dots"; graph="pointGraph"; nodeColor=#2563eb; nodeRadius=8; labels=false; interactive=false}
draw Graph {name="centered"; graph="areaGraph"; nodeRadius=0; edgeWidth=2; interactive=false}
draw Text {name="stat"; pos=(0,-4.65); text=caption; size=0.77}
Function yValue(x) {
 if(kind == 1){return multiplier*x*x;}
 if(kind == 2){return 2;}
 return multiplier*x;
}
Function num(v,n){if(abs(v)<0.00001){return format(0,n);} if(v<0){return "−"+format(-v,n);}return format(v,n);}
Update{
 float aveY=0;float varY=0;float cov=0;float kY=1;
 repeat(5){float y=yValue(i-2); aveY=aveY+y/5; kY=max(kY,abs(y)/3.45);}
 repeat(5){float x=i-2;float dy=yValue(x)-aveY;varY=varY+dy*dy/5;cov=cov+x*dy/5;}
 if(oldM!=multiplier || oldK!=kind){
   axesGraph=newGraph(); areaGraph=newGraph(); pointGraph=newGraph();
   addNode(axesGraph,"a",[-6,0],"");addNode(axesGraph,"b",[6,0],"");addEdge(axesGraph,"a","b",1,"#64748b");
   addNode(axesGraph,"c",[0,-3.9],"");addNode(axesGraph,"d",[0,3.9],"");addEdge(axesGraph,"c","d",1,"#64748b");
   addNode(axesGraph,"e",[-5.7,aveY/kY],"");addNode(axesGraph,"f",[5.7,aveY/kY],"");addEdge(axesGraph,"e","f",1,"#16a34a");
   repeat(5){
      float x=i-2;float y=yValue(x);float scaled=y/kY;float xx=x*2.35;float centeredMean=aveY/kY;string suf=format(i,0);
      addNode(pointGraph,"p"+suf,[xx,scaled],"");
      float product=x*(y-aveY);string ink="#ea580c";if(product>0){ink="#2563eb";}
      if(abs(product)>0.00001){
         addNode(areaGraph,"a"+suf,[0,centeredMean],"");addNode(areaGraph,"b"+suf,[xx,centeredMean],"");
         addNode(areaGraph,"c"+suf,[xx,scaled],"");addNode(areaGraph,"d"+suf,[0,scaled],"");
         addEdge(areaGraph,"a"+suf,"b"+suf,1,ink);addEdge(areaGraph,"b"+suf,"c"+suf,1,ink);
         addEdge(areaGraph,"c"+suf,"d"+suf,1,ink);addEdge(areaGraph,"d"+suf,"a"+suf,1,ink);
      }
   }
   oldM=multiplier;oldK=kind;
 }
 caption="E(Y) = "+num(aveY,2)+"; D(Y) = "+num(varY,2);
 info="Cov(X,Y) = "+num(cov,2)+". "+caption+".";
 if(varY<0.00000001){info=info+" ρ не определён: Y постоянна.";}
 else {info=info+" ρ = "+num(cov/sqrt(2*varY),2)+".";}
 if(kind == 1 && multiplier!=0){info=info+" Корреляция нулевая, но Y зависит от X.";}
 info=info+" Корреляция безразмерна; её знак меняется при умножении Y на отрицательное число.";
 info=info+" На рисунке ось Y сжата в "+num(kY,2)+" раза; расчёт использует исходные значения.";
}
]
