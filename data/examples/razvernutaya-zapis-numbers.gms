[
description = "{info}"
field width = 14; field height = 7; camera type = fixed; drag smoothing = 0;
show axes = false; show grid = false;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float h=3; float t=2; float u=5; float n=325;
string mode="small"; string a=""; string b=""; string c="";
new UI { type = slider; label = "Сотни (для трёхзначного)"; variable = h; min = 1; max = 9; step = 1; default = 3 }
new UI { type = slider; label = "Десятки (для трёхзначного)"; variable = t; min = 0; max = 9; step = 1; default = 2 }
new UI { type = slider; label = "Единицы (для трёхзначного)"; variable = u; min = 0; max = 9; step = 1; default = 5 }
new UI {type=select; label="Число"; variable=mode; options=("small","thousand","large","million"); labels=("Трёхзначное по ползункам","1 000","504 209","1 000 000"); default="small"}
draw Text {name="whole"; text=a; pos=(0,2); size=1.15; color=#1d4ed8}
draw Text {name="all"; text=b; pos=(0,0); size=0.72; color=#334155}
draw Text {name="nonzero"; text=c; pos=(0,-2); size=0.85; color=#14703b}
Update {
 n=100*h+10*t+u;
 if(mode=="thousand"){n=1000;}
 if(mode=="large"){n=504209;}
 if(mode=="million"){n=1000000;}
 a=format(n,0); b=""; c="";
 float started=0;
 repeat(7) {
    float power=pow(10,6-i); float digit=floor(n/power)%10;
    if(digit>0){started=1;}
    if(started==1){
      if(b!=""){b=b+" + ";}
      b=b+format(digit*power,0);
    }
    if(digit>0){
      if(c!=""){c=c+" + ";}
      c=c+format(digit*power,0);
    }
 }
 info=a+" = "+b+"; без нулевых слагаемых: "+c+".";
 if(mode=="small"){
   info=a+" = "+format(h,0)+"×100 + "+format(t,0)+"×10 + "+format(u,0)+" = "+b+"; без нулевых слагаемых: "+c+".";
 }
}
]
