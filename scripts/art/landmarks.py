"""Render the original district miniatures. Run with Blender 4.3+ in background mode."""
import bpy
import math
import os
import sys
from mathutils import Vector

OUT = os.environ.get("SAIGO_ART_TMP", "/tmp/saigo-atlas")
os.makedirs(OUT, exist_ok=True)
TAU = 2 * math.pi
COLORS = {
    "ai": ("39F6F2", "5099EC"), "cloud": ("C198FF", "FA9EDE"),
    "dev": ("5EFEBC", "59AAEE"), "cyber": ("FF577E", "FFAA78"),
    "knowledge": ("FFD270", "FF986E"), "career": ("84BDFF", "A78AFA"),
}

def rgb(color):
    srgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c/12.92 if c < 0.04045 else ((c+0.055)/1.055)**2.4 for c in srgb)

def mat(name, hexcolor, metal=.3, gloss=.35, strength=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader=m.node_tree.nodes.get("Principled BSDF")
    rgba=(*rgb(hexcolor),1)
    shader.inputs["Base Color"].default_value=rgba
    shader.inputs["Metallic"].default_value=metal
    shader.inputs["Roughness"].default_value=gloss
    shader.inputs["Emission Color"].default_value=rgba
    shader.inputs["Emission Strength"].default_value=strength
    return m

def finish(m, bevel=0):
    obj=bpy.context.object
    obj.data.materials.append(m)
    if bevel:
        mod=obj.modifiers.new("Rounded edges","BEVEL")
        mod.width=bevel
        mod.segments=2
        n=obj.modifiers.new("Corner normals","WEIGHTED_NORMAL")
        n.keep_sharp=True
    return obj

def box(x,y,z,sx,sy,sz,m,bevel=.04,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.dimensions=(sx,sy,sz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=rot
    return finish(m, min(bevel,sx*.2,sy*.2,sz*.2))

def cylinder(x,y,z,r,h,m,n=24,r_top=None,bevel=.025,angle=0):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r_top is None else r_top,
        depth=h,location=(x,y,z),rotation=(0,0,angle))
    return finish(m,bevel)

def sphere(x,y,z,r,m,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=(x,y,z))
    o=finish(m)
    o.scale=scale
    for p in o.data.polygons:p.use_smooth=True
    return o

def ring(x,y,z,r,t,m,rot=(0,0,0),n=48):
    bpy.ops.mesh.primitive_torus_add(major_segments=n,minor_segments=8,major_radius=r,
        minor_radius=t,location=(x,y,z),rotation=rot)
    return finish(m)

def strut(a,b,r,m):
    vec=Vector(b)-Vector(a)
    mid=(Vector(a)+Vector(b))/2
    ob=cylinder(*mid,r,vec.length,m,10,bevel=min(.015,r*.12))
    ob.rotation_euler=vec.to_track_quat('Z','Y').to_euler()
    return ob

def plaque(x,y,r=.7):
    cylinder(x,y,.08,r,.22,gun,8)
    cylinder(x,y,.18,r*.97,.07,pale,8)
    cylinder(x,y,.23,r*.85,.04,accent,8)
    cylinder(x,y,.26,r*.77,.06,tile,8)

def base():
    for z,r,h,m,top in [(-.38,2.93,.42,gun,3.13),(-.15,3.12,.09,accent,3.13),
                           (-.07,3.15,.13,edge,3.15),(.01,3.04,.08,tile,3.04)]:
        cylinder(0,0,z,r,h,m,8,top,angle=math.pi/8)
    # Port lights, side conduits and four miniature stairwells.
    for i in range(8):
        a=TAU*i/8
        x,y=2.88*math.cos(a),2.88*math.sin(a)
        for j in (-.2,.1):
            box(x-math.sin(a)*j,y+math.cos(a)*j,.061,.29,.035,.025,soft,0,a+math.pi/2)
    for x,y in [(-1.65,-1.62),(1.5,-1.88),(-1.9,1.25),(1.8,.95)]:
        box(x,y,.10,.57,.45,.12,edge)
        for k in range(3):
            box(x-.18+.17*k,y,.172,.055,.32,.025,soft,.005)
    # Light poles, slight variations make scale legible.
    for x,y in [(-2.0,-1.16),(2.10,-1.00),(1.44,1.93)]:
        cylinder(x,y,.12,.20,.13,gun,8)
        cylinder(x,y,.44,.045,.57,pale,8)
        box(x,y,.75,.24,.11,.10,accent,.027)

def glass_box(x,y,w,d,h,bottom,face=0):
    box(x,y,bottom+h/2,w,d,h,glass,.065)
    # Pale mullions, illuminated bands and slats wrap the street-facing facades.
    for side in [-1,1]:
        for off in [-1,1]:
            box(x+side*(w/2-.06),y+off*(d/2-.05),bottom+h/2,.095,.11,h,pale,.021)
    floors=max(2,round(h/.39))
    for k in range(1,floors):
        z=bottom+h*k/floors
        box(x,y,z,w+.025,d+.025,.055,edge,.011)
        for col in range(max(2,round(w/.32))):
            cnt=max(2,round(w/.32))
            if (col+k+face)%5==0:continue
            box(x-w/2+w*(col+.5)/cnt,y-d/2-.012,z+.09,w/cnt*.60,.021,.085,
                accent if (col+k)%4 else soft,.003)
        if k%2:
            box(x+w/2+.008,y,z+.09,.018,d*.67,.067,soft,.002)
    box(x,y,bottom+h+.06,w+.14,d+.14,.14,pale,.032)
    box(x,y,bottom+h+.14,w*.82,d*.81,.09,gun,.02)
    for off in [-.22,.22]:
        box(x+off*w,y,bottom+h+.23,.20,.42,.11,edge,.021)

def ai():
    plaque(0,0,1.65)
    cylinder(0,0,.54,1.47,.6,gun,8,1.20,angle=math.pi/8)
    cylinder(0,0,.82,1.24,.08,accent,8,angle=math.pi/8)
    cylinder(0,0,2.60,1.13,3.50,glass,8,.71,angle=math.pi/8)
    for k in range(13):
        z=.90+k*.265
        r=1.15-k*.0318
        cylinder(0,0,z,r,.045,soft if k%3 else accent,8,angle=math.pi/8)
    for k in range(8):
        a=TAU*(k+.5)/8
        ux,uy=math.cos(a),math.sin(a)
        strut((1.23*ux,1.23*uy,.73),(.74*ux,.74*uy,4.40),.077,pale)
        if k%2==0:
            strut((1.33*ux,1.33*uy,1.30),(.80*ux,.80*uy,4.63),.032,accent)
    for z,r,m in [(4.36,.78,pale),(4.49,.66,gun),(4.60,.53,accent)]:
        cylinder(0,0,z,r,.13,m,8)
    sphere(0,0,5.04,.29,accent)
    ring(0,0,5.05,.60,.027,soft,(.22,.57,.11))
    ring(0,0,5.05,.53,.022,accent,(1.11,-.4,.15))
    for x,y,h in [(-1.60,.32,1.2),(1.66,.23,.92),(-1.23,-1.17,.65)]:
        glass_box(x,y,.61,.67,h,.17)

def cloud():
    for x,y,h in [(-.75,.14,2.66),(.68,.27,3.60)]:
        cylinder(x,y,h/2,.39,h,gun,8,.27)
        cylinder(x,y,1.24,.51,.25,pale,8)
        for z in [.28,.57,.86,1.15]:
            ring(x,y,z,.41,.038,accent)
    for x,y,z,r in [(-.74,-.12,1.64,1.40),(.60,.30,2.74,1.48),(-.43,.45,3.82,1.15)]:
        cylinder(x,y,z,r*.62,.35,edge,8,r)
        cylinder(x,y,z+.20,r,.085,accent,8)
        cylinder(x,y,z+.29,r*1.02,.14,pale,8)
        cylinder(x,y,z+.39,r*.9,.07,tile,8)
        for k in range(3):
            a=TAU*k/3
            box(x+r*.59*math.cos(a),y+r*.59*math.sin(a),z+.52,.31,.29,.18,glass)
        if z<3:glass_box(x,y,.77,.68,.56,z+.42)
    # A rooftop transmitting dish, pointed into the sky.
    p=(-.43,.45,4.28)
    strut(p,(p[0],p[1],4.85),.085,pale)
    dish=sphere(-.43,.46,4.91,.51,pale,(1,1,.24))
    dish.rotation_euler=(.40,-.45,0)
    ring(-.43,.46,4.95,.49,.026,accent,(.40,-.45,0))
    strut((-.43,.46,4.93),(-.55,.28,5.33),.03,accent)
    for x,y,h in [(-1.55,-1.38,.65),(1.42,-.78,.81)]:
        glass_box(x,y,.66,.72,h,.13)

def dev():
    for x,y,w,d,h in [(-1.00,.31,1.33,1.65,3.0),(.98,.32,1.11,1.24,3.8),
                       (.1,-1.18,1.72,.77,.74)]:
        box(x,y,.21,w+.26,d+.23,.32,pale)
        glass_box(x,y,w,d,h,.40)
    for z in (1.43,2.53):
        box(.02,.23,z,1.18,.55,.48,glass)
        box(.02,.23,z-.24,1.26,.64,.08,accent,.018)
        box(.02,.23,z+.24,1.26,.65,.13,pale,.023)
        for t in [-.35,0,.35]:
            box(t,-.08,z,.06,.06,.47,pale,.006)
    # Programmers' terminal marquee, uses simple original code glyphs.
    box(-1,-.56,2.48,1.44,.14,.82,gun,.04)
    for x,sg in [(-1.44,1),(-.59,-1)]:
        strut((x+.12*sg,-.654,2.65),(x,-.654,2.48),.029,accent)
        strut((x,-.654,2.48),(x+.12*sg,-.654,2.30),.029,accent)
    strut((-1.08,-.654,2.29),(-.94,-.654,2.65),.025,accent)
    cylinder(.98,.32,4.62,.032,.84,pale,10)
    sphere(.98,.32,5.01,.07,accent)

def cyber():
    for x,y in [(-1.36,-.95),(1.36,-.95),(-1.36,1),(1.36,1)]:
        for z,r,h,m,top in [(.31,.61,.50,edge,.56),(.87,.55,.68,gun,.47),
                              (1.27,.52,.13,accent,.50),(1.45,.55,.25,pale,.55),(1.66,.45,.18,glass,.38)]:
            cylinder(x,y,z,r,h,m,8,top,angle=math.pi/8)
    for x in [-1.36,1.36]:
        box(x,0,.76,.46,2.0,1.06,edge)
        box(x,0,1.31,.52,2.02,.10,accent)
    for x in [-.83,.83]:
        box(x,-.95,.65,.81,.56,.91,gun)
        box(x,-.95,1.14,.90,.61,.095,accent)
    box(0,.67,.99,1.74,.85,1.78,gun,.13)
    box(0,.67,1.90,1.89,.94,.16,pale)
    cylinder(0,.11,2.14,.83,.23,glass,8)
    ring(0,.11,2.26,.77,.049,accent)
    # The freestanding shield is a thick outlined emblem, not a flat sign texture.
    outer=[(-.95,4.19),(0,4.55),(.95,4.19),(.77,3.40),(.54,2.99),(0,2.62),(-.54,2.99),(-.77,3.40)]
    mesh=bpy.data.meshes.new("Shield crystal")
    pts=[(x,y,z) for y in (-.19,.04) for x,z in outer]
    mesh.from_pydata(pts,[],[tuple(range(7,-1,-1)),tuple(range(8,16))]+[(i,(i+1)%8,8+(i+1)%8,8+i) for i in range(8)])
    ob=bpy.data.objects.new("Shield banner",mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(glass)
    for i,(x,z) in enumerate(outer):
        x2,z2=outer[(i+1)%8];strut((x,-.21,z),(x2,-.21,z2),.063,accent)
    ring(0,-.28,3.78,.19,.048,soft,(math.pi/2,0,0))
    box(0,-.28,3.50,.54,.12,.40,pale,.065)
    sphere(0,-.36,3.53,.055,accent)
    for k in range(4):
        box(0,-1.29-.18*k,.11,.93,.073,.07,accent)

def knowledge():
    cylinder(-.16,.25,.24,1.62,.36,pale,16)
    cylinder(-.16,.25,.81,1.46,.76,glass,20)
    cylinder(-.16,.25,1.24,1.55,.14,accent,24)
    for k in range(16):
        a=k*TAU/16
        cylinder(-.16+1.43*math.cos(a),.25+1.43*math.sin(a),.85,.072,.82,pale,8)
    dome=sphere(-.16,.25,1.37,1.46,metal_accent,(1,1,.86))
    ring(-.16,.25,1.52,1.46,.065,pale)
    for z in [1.83,2.14,2.38]:
        r=1.46*math.sqrt(max(0,1-((z-1.37)/(1.46*.86))**2))
        ring(-.16,.25,z,r,.026,accent)
    # Telescope with alternating housings and an open lens.
    a=Vector((-.23,.35,2.43));b=Vector((.52,-.68,3.72)); axis=b-a
    for t1,t2,r,m in [(0,.97,.31,gun),(.23,.71,.38,pale),(.27,.31,.40,accent),(.73,.93,.39,edge),(.95,1,.45,accent)]:
        strut(a+axis*t1,a+axis*t2,r,m)
    strut(b,b+axis*.035,.35,glass)
    ring(-.16,.25,2.87,.30,.028,soft,(1,.22,.19))
    for x in [-1.68,1.47]:
        glass_box(x,.55,.67,.79,.72,.15)
    for k in range(5):
        box(-.16,-1.15-k*.18,.25-.038*k,1.18,.36,.15,pale,.021)

def career():
    for x,y,w,d,h in [(-1.12,.68,.76,.86,2.58),(-.13,.88,.93,1.03,4.19),
                       (1.04,.64,.72,.77,3.41)]:
        glass_box(x,y,w,d,h,.13,face=2)
        box(x,y,h+.37,w*.62,d*.59,.18,edge)
        cylinder(x,y,h+.65,.033,.43,accent,8)
    for x in (-1.28,1.23):
        box(x,-.80,.54,.27,.32,.98,pale)
    box(0,-.81,1.03,3.92,.76,.23,edge,.055)
    box(0,-1.20,1.05,3.87,.026,.066,accent,.001)
    for x in [-.67,.12,.90]:
        box(x,-.8,1.38,.74,.39,.43,pale,.10)
        box(x,-1.003,1.43,.60,.016,.15,glass,.015)
        for i in [-.19,0,.19]:box(x+i,-1.017,1.43,.019,.016,.16,accent,0)
    for x in [-1.50,1.46]:
        strut((x,-.95,1.18),(x*.8,-.95,2.12),.09,pale)
        box(x*.8,-.95,2.14,.38,.45,.12,accent,.022)
    for k in range(4):box(.14,-1.34-k*.18,.14,.44,.074,.10,soft)

def light(name,pos,energy,color,size):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy;data.shape='DISK';data.size=size;data.color=rgb(color)
    light_obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(light_obj)
    light_obj.location=pos;light_obj.rotation_euler=(Vector((0,0,1.1))-light_obj.location).to_track_quat('-Z','Y').to_euler()

for district in (sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else list(COLORS)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    c1,c2=COLORS[district]
    pale=mat("Pearly alloy","AAC1DD",.60,.28)
    gun=mat("Titanium","304160",.58,.34)
    tile=mat("Indigo ceramic","4C526E",.45,.37)
    edge=mat("Platform edges","526B8A",.55,.36)
    glass=mat("Smoky faceted glass","253C60",.65,.19)
    accent=mat("Luminous trim",c1,.18,.27,1.6)
    soft=mat("Light strips",c2,.22,.28,.64)
    metal_accent=mat("Brushed colored alloy",c1,.76,.28,.10)
    base()
    globals()[district]()
    world=bpy.data.worlds.new("Indigo ambient");scene.world=world;world.use_nodes=True
    bg=world.node_tree.nodes.get("Background");bg.inputs[0].default_value=(*rgb("8393DC"),1);bg.inputs[1].default_value=.62
    light("Pearl key",(-3.5,-6.0,9),1000,"ECF2FF",6)
    light("Sunset rim",(1,5,6),1350,"DDA6FF",5)
    light("Local bounce",(5,-1,4.5),650,c1,4)
    light("Warm bounce",(-5,-1,2),430,"FFBBA1",4)
    cam=bpy.data.cameras.new("Atlas lens");obj=bpy.data.objects.new("Atlas camera",cam);scene.collection.objects.link(obj);scene.camera=obj
    obj.location=(8.2,-11,8.1);look=Vector((0,0,1.85 if district in ["ai","cloud","dev","career"] else 1.35))
    obj.rotation_euler=(look-obj.location).to_track_quat('-Z','Y').to_euler();cam.type='ORTHO';cam.ortho_scale=7.45
    scene.render.engine="CYCLES";scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.cycles.max_bounces=3
    scene.render.film_transparent=True;scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_x=550;scene.render.resolution_y=550;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.render.filepath=os.path.join(OUT,district+".png")
    bpy.ops.render.render(write_still=True)
    print("FINISHED DISTRICT",district,flush=True)
