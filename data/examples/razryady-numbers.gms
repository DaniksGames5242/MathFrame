[
description="{info}"
field width=16;field height=9;camera type=fixed;
float tier=0;float low=42;float mid=405;float thousands=3;float top=0;float digit=2;float lastN=-1;float lastTier=-1;string info="";
new UI {type=button;label="До 100";action="tier=0"}
new UI {type=button;label="До 1000";action="tier=1"}
new UI {type=button;label="До миллиона";action="tier=2"}
new UI {type=slider;label="Число до 100";variable=low;min=0;max=100;step=1;default=42}
new UI {type=slider;label="Число до 1000";variable=mid;min=0;max=1000;step=1;default=405}
new UI {type=slider;label="Тысячи (в третьем режиме)";variable=thousands;min=0;max=999;step=1;default=3}
new UI {type=slider;label="Остаток после тысяч";variable=digit;min=0;max=999;step=1;default=2}
new UI {type=button;label="Ровно миллион";action="tier=3"}
new UI {type=button;label="Вернуть число из тысяч и остатка";action="tier=2"}
draw Graph {name="blocks";graph="g";nodeRadius=0;edgeWidth=6;labels=false;interactive=false}
float d0=0;string q0="";string lab0="";
draw Text {name="num0";pos=(-6,1.7);text=q0;size=1.2}
draw Text {name="lbl0";pos=(-6,-1.6);text=lab0;size=0.63}
float d1=0;string q1="";string lab1="";
draw Text {name="num1";pos=(-4,1.7);text=q1;size=1.2}
draw Text {name="lbl1";pos=(-4,-1.6);text=lab1;size=0.63}
float d2=0;string q2="";string lab2="";
draw Text {name="num2";pos=(-2,1.7);text=q2;size=1.2}
draw Text {name="lbl2";pos=(-2,-1.6);text=lab2;size=0.63}
float d3=0;string q3="";string lab3="";
draw Text {name="num3";pos=(0,1.7);text=q3;size=1.2}
draw Text {name="lbl3";pos=(0,-1.6);text=lab3;size=0.63}
float d4=0;string q4="";string lab4="";
draw Text {name="num4";pos=(2,1.7);text=q4;size=1.2}
draw Text {name="lbl4";pos=(2,-1.6);text=lab4;size=0.63}
float d5=0;string q5="";string lab5="";
draw Text {name="num5";pos=(4,1.7);text=q5;size=1.2}
draw Text {name="lbl5";pos=(4,-1.6);text=lab5;size=0.63}
float d6=0;string q6="";string lab6="";
draw Text {name="num6";pos=(6,1.7);text=q6;size=1.2}
draw Text {name="lbl6";pos=(6,-1.6);text=lab6;size=0.63}
Function cell(gr,k,x,color,shown) {
 if(shown>0){addNode(gr,k+"a",[x-.73,.7],"");addNode(gr,k+"b",[x+.73,.7],"");addEdge(gr,k+"a",k+"b",1,color);}
}
Update{
 float n=low;if(tier==1){n=mid;}if(tier==2){n=1000*thousands+digit;}if(tier==3){n=1000000;}
 if(n!=lastN || tier!=lastTier){
   lastN=n;lastTier=tier;g=newGraph();
   string s="";float remains=n;float started=0;
   d0=floor(remains/1000000);remains=remains-d0*1000000;q0="";lab0="";
   if(d0>0 || started==1 || 0==6){started=1;q0=format(d0,0);lab0="млн";cell(g,"a0",-6,"#2563eb",1);}
   if(d0>0){if(s!=""){s=s+" + ";}s=s+format(d0*1000000,0);}
   d1=floor(remains/100000);remains=remains-d1*100000;q1="";lab1="";
   if(d1>0 || started==1 || 1==6){started=1;q1=format(d1,0);lab1="сот. тыс.";cell(g,"a1",-4,"#ea580c",1);}
   if(d1>0){if(s!=""){s=s+" + ";}s=s+format(d1*100000,0);}
   d2=floor(remains/10000);remains=remains-d2*10000;q2="";lab2="";
   if(d2>0 || started==1 || 2==6){started=1;q2=format(d2,0);lab2="дес. тыс.";cell(g,"a2",-2,"#2563eb",1);}
   if(d2>0){if(s!=""){s=s+" + ";}s=s+format(d2*10000,0);}
   d3=floor(remains/1000);remains=remains-d3*1000;q3="";lab3="";
   if(d3>0 || started==1 || 3==6){started=1;q3=format(d3,0);lab3="тыс.";cell(g,"a3",0,"#ea580c",1);}
   if(d3>0){if(s!=""){s=s+" + ";}s=s+format(d3*1000,0);}
   d4=floor(remains/100);remains=remains-d4*100;q4="";lab4="";
   if(d4>0 || started==1 || 4==6){started=1;q4=format(d4,0);lab4="сот.";cell(g,"a4",2,"#2563eb",1);}
   if(d4>0){if(s!=""){s=s+" + ";}s=s+format(d4*100,0);}
   d5=floor(remains/10);remains=remains-d5*10;q5="";lab5="";
   if(d5>0 || started==1 || 5==6){started=1;q5=format(d5,0);lab5="дес.";cell(g,"a5",4,"#ea580c",1);}
   if(d5>0){if(s!=""){s=s+" + ";}s=s+format(d5*10,0);}
   d6=floor(remains/1);remains=remains-d6*1;q6="";lab6="";
   if(d6>0 || started==1 || 6==6){started=1;q6=format(d6,0);lab6="ед.";cell(g,"a6",6,"#2563eb",1);}
   if(d6>0){if(s!=""){s=s+" + ";}s=s+format(d6*1,0);}
   if(n==0){s="0";}
   info="Число "+format(n,0)+" = "+s+". Цифра десятков: "+format(d5,0)+". Полных десятков: "+format(floor(n/10),0)+".";
 }
}
]
