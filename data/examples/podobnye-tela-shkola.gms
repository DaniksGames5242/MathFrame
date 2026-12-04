[
description = "{info}"
field width = 17; field height = 11; field depth = 11;
show grid = false; show axes = false;
camera start rot = (-30, 55);
float kk = 2; string info = "";
new UI { type = slider; label = "коэффициент подобия k"; variable = kk; min = 1; max = 3; step = 0.25; default = 2 }
new Point3D {name = "L0"; pos = (-4,-0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L1"; pos = (-2,-0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L2"; pos = (-2,0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L3"; pos = (-4,0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L4"; pos = (-4,-0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L5"; pos = (-2,-0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L6"; pos = (-2,0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "L7"; pos = (-4,0.5,0.5); dynamic = false; collision = false; active = false;}
new Line3D {name = "Ledge0"; pos = (L0,L1); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge1"; pos = (L1,L2); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge2"; pos = (L2,L3); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge3"; pos = (L3,L0); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge4"; pos = (L4,L5); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge5"; pos = (L5,L6); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge6"; pos = (L6,L7); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge7"; pos = (L7,L4); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge8"; pos = (L0,L4); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge9"; pos = (L1,L5); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge10"; pos = (L2,L6); color = #2563eb; thickness = 3; interact = false;}
new Line3D {name = "Ledge11"; pos = (L3,L7); color = #2563eb; thickness = 3; interact = false;}
new Point3D {name = "R0"; pos = (2,-0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R1"; pos = (4,-0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R2"; pos = (4,0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R3"; pos = (2,0.5,-0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R4"; pos = (2,-0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R5"; pos = (4,-0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R6"; pos = (4,0.5,0.5); dynamic = false; collision = false; active = false;}
new Point3D {name = "R7"; pos = (2,0.5,0.5); dynamic = false; collision = false; active = false;}
new Line3D {name = "Redge0"; pos = (R0,R1); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge1"; pos = (R1,R2); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge2"; pos = (R2,R3); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge3"; pos = (R3,R0); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge4"; pos = (R4,R5); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge5"; pos = (R5,R6); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge6"; pos = (R6,R7); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge7"; pos = (R7,R4); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge8"; pos = (R0,R4); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge9"; pos = (R1,R5); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge10"; pos = (R2,R6); color = #f59e0b; thickness = 3; interact = false;}
new Line3D {name = "Redge11"; pos = (R3,R7); color = #f59e0b; thickness = 3; interact = false;}
Update {
R0.pos.x = 3 + -1 * kk; R0.pos.y = -0.5 * kk; R0.pos.z = -0.5 * kk;
R1.pos.x = 3 + 1 * kk; R1.pos.y = -0.5 * kk; R1.pos.z = -0.5 * kk;
R2.pos.x = 3 + 1 * kk; R2.pos.y = 0.5 * kk; R2.pos.z = -0.5 * kk;
R3.pos.x = 3 + -1 * kk; R3.pos.y = 0.5 * kk; R3.pos.z = -0.5 * kk;
R4.pos.x = 3 + -1 * kk; R4.pos.y = -0.5 * kk; R4.pos.z = 0.5 * kk;
R5.pos.x = 3 + 1 * kk; R5.pos.y = -0.5 * kk; R5.pos.z = 0.5 * kk;
R6.pos.x = 3 + 1 * kk; R6.pos.y = 0.5 * kk; R6.pos.z = 0.5 * kk;
R7.pos.x = 3 + -1 * kk; R7.pos.y = 0.5 * kk; R7.pos.z = 0.5 * kk;
info = "Коэффициент подобия k = " + format(kk,2) + ". У синей коробки S = 10 и V = 2. У оранжевой длины умножены на k. Площадь поверхности S = " + format(10*kk*kk,2) + " (в " + format(kk*kk,2) + " раза больше исходной при k > 1), объём V = " + format(2*kk*kk*kk,2) + " (в " + format(kk*kk*kk,2) + " раза больше).";
}
]
