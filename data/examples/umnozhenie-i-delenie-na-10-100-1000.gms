[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
float n=307;float k=2;float mode=0;string info="";string captionText="";
string aD0="";string bD0="";
string aD1="";string bD1="";
string aD2="";string bD2="";
string aD3="";string bD3="";
string aD4="";string bD4="";
string aD5="";string bD5="";
new UI {type=slider; label="Исходное число"; variable=n; min=0; max=999; step=1; default=307}
new UI {type=slider; label="Сколько переходов по разрядам"; variable=k; min=1; max=3; step=1; default=2}
new UI {type=button; label="Умножить"; action="mode=0"}
new UI {type=button; label="Разделить без остатка"; action="mode=1"}
new UI {type=button; label="Разделить с остатком"; action="mode=2"}

draw Text {name="top0"; pos=(6.65,1.55); text=aD0; size=0.93; color=#2563eb}
draw Text {name="bottom0"; pos=(6.65,-0.8); text=bD0; size=0.93; color=#16a34a}

draw Text {name="top1"; pos=(4.2,1.55); text=aD1; size=0.93; color=#2563eb}
draw Text {name="bottom1"; pos=(4.2,-0.8); text=bD1; size=0.93; color=#16a34a}

draw Text {name="top2"; pos=(1.75,1.55); text=aD2; size=0.93; color=#2563eb}
draw Text {name="bottom2"; pos=(1.75,-0.8); text=bD2; size=0.93; color=#16a34a}

draw Text {name="top3"; pos=(-0.7000000000000002,1.55); text=aD3; size=0.93; color=#2563eb}
draw Text {name="bottom3"; pos=(-0.7000000000000002,-0.8); text=bD3; size=0.93; color=#16a34a}

draw Text {name="top4"; pos=(-3.1500000000000004,1.55); text=aD4; size=0.93; color=#2563eb}
draw Text {name="bottom4"; pos=(-3.1500000000000004,-0.8); text=bD4; size=0.93; color=#16a34a}

draw Text {name="top5"; pos=(-5.6,1.55); text=aD5; size=0.93; color=#2563eb}
draw Text {name="bottom5"; pos=(-5.6,-0.8); text=bD5; size=0.93; color=#16a34a}
draw Text {name="topTitle"; pos=(0,3.8); text="До действия"; size=0.8}
draw Text {name="bottomTitle"; pos=(0,-2.5); text="Результат"; size=0.8}
draw Text {name="calcaption"; pos=(0,-4.05); text=captionText; size=0.76}
Update {
 float p=pow(10,k);float shownFirst=n;float shownLast=n*p;
 if(mode == 1){shownFirst=n*p;shownLast=n;}
 if(mode == 2){shownFirst=n*p+1;shownLast=n;}
  aD0=""; bD0="";
 if(shownFirst >= 1 || 0==0){aD0=format(floor(shownFirst/1)%10,0);}
 if(shownLast >= 1 || 0==0){bD0=format(floor(shownLast/1)%10,0);}
 
 aD1=""; bD1="";
 if(shownFirst >= 10 || 1==0){aD1=format(floor(shownFirst/10)%10,0);}
 if(shownLast >= 10 || 1==0){bD1=format(floor(shownLast/10)%10,0);}
 
 aD2=""; bD2="";
 if(shownFirst >= 100 || 2==0){aD2=format(floor(shownFirst/100)%10,0);}
 if(shownLast >= 100 || 2==0){bD2=format(floor(shownLast/100)%10,0);}
 
 aD3=""; bD3="";
 if(shownFirst >= 1000 || 3==0){aD3=format(floor(shownFirst/1000)%10,0);}
 if(shownLast >= 1000 || 3==0){bD3=format(floor(shownLast/1000)%10,0);}
 
 aD4=""; bD4="";
 if(shownFirst >= 10000 || 4==0){aD4=format(floor(shownFirst/10000)%10,0);}
 if(shownLast >= 10000 || 4==0){bD4=format(floor(shownLast/10000)%10,0);}
 
 aD5=""; bD5="";
 if(shownFirst >= 100000 || 5==0){aD5=format(floor(shownFirst/100000)%10,0);}
 if(shownLast >= 100000 || 5==0){bD5=format(floor(shownLast/100000)%10,0);}
 
 captionText=format(n,0)+" × "+format(p,0)+" = "+format(n*p,0);
 if(mode == 1){captionText=format(shownFirst,0)+" : "+format(p,0)+" = "+format(n,0);}
 if(mode == 2){captionText=format(shownFirst,0)+" = "+format(p,0)+" × "+format(n,0)+" + 1";}
 info=captionText+". Число переходов по разрядам: "+format(k,0)+".";
 if(mode == 2){info=captionText+". Частное "+format(n,0)+", остаток 1. Деление не нацело.";}
}
]
