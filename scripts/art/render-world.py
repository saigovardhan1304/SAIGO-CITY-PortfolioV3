"""Render a transparent plate of the interactive city exported by export-world.mjs."""
import bpy
import gzip
import json
import sys
from mathutils import Vector
import os
import tempfile

args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
path=args[0] if args else os.path.join(tempfile.gettempdir(),"saigo-city-mesh.json.gz")
dest=args[1] if len(args)>1 else os.path.join(tempfile.gettempdir(),"saigo-city.png")
points_for_frame=[]
def triples(it):
    return zip(it[::3],it[1::3],it[2::3])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
with gzip.open(path,"rt") as f: groups=json.load(f)
for idx,g in enumerate(groups):
    mesh=bpy.data.meshes.new("Original city geometry")
    pts=list(triples(g["points"]))
    mesh.from_pydata(pts,[],list(triples(g["triangles"])))
    mesh.update()
    obj=bpy.data.objects.new("Original world batch %02d"%idx,mesh);scene.collection.objects.link(obj)
    p=g["params"]
    attr=mesh.color_attributes.new("Surface color",'FLOAT_COLOR','POINT')
    values=[v for rgb in triples(g["colors"]) for v in (*rgb,1)]
    attr.data.foreach_set('color',values)
    material=bpy.data.materials.new("City surface %02d"%idx);material.use_nodes=True;nodes=material.node_tree.nodes;links=material.node_tree.links
    prop=nodes.get("Principled BSDF")
    info=nodes.new("ShaderNodeVertexColor");info.layer_name="Surface color"
    hue=nodes.new('ShaderNodeHueSaturation')
    hue.inputs['Saturation'].default_value=1.38
    links.new(info.outputs['Color'],hue.inputs['Color'])
    links.new(hue.outputs['Color'],prop.inputs['Base Color'])
    prop.inputs['Roughness'].default_value=min(.78,max(.22,p["rough"]))
    prop.inputs['Metallic'].default_value=min(.69,p['metal'])
    if p['flat']:
        links.new(hue.outputs['Color'],prop.inputs['Emission Color'])
        prop.inputs['Emission Strength'].default_value=2.6
    else:
        prop.inputs['Emission Color'].default_value=(*p['glow'],1)
        prop.inputs['Emission Strength'].default_value=p['power']
    prop.inputs['Alpha'].default_value=p['opacity']
    mesh.materials.append(material)
    if p['opacity']>=.18:points_for_frame.extend(pts)

world=bpy.data.worlds.new("Blue hour");scene.world=world;world.use_nodes=True
color=world.node_tree.nodes.get("Background")
color.inputs[0].default_value=(.31,.35,.66,1);color.inputs[1].default_value=.23

def area(name,pos,energy,color,size):
    light=bpy.data.lights.new(name,"AREA");light.shape="DISK";light.size=size;light.color=color;light.energy=energy
    o=bpy.data.objects.new(name,light);scene.collection.objects.link(o);o.location=pos
    o.rotation_euler=(Vector((0,0,1.7))-o.location).to_track_quat('-Z','Y').to_euler()
area("Warm dusk key",(-11,-14,21),4800,(.96,.77,1),13)
area("Aqua bounce",(13,-5,11),4500,(.20,.63,1.0),10)
area("Violet rim",(-6,13,15),11500,(1,.25,.74),9)
area("Amber edge",(3,9,7),2900,(1,.5,.2),7)

cam=bpy.data.cameras.new("City orthographic lens");o=bpy.data.objects.new("City panorama",cam);scene.collection.objects.link(o);scene.camera=o
# Map Three's right-handed Y-up coordinates to Blender's Z-up coordinates.
target=Vector((0,0,2.5));off=Vector((23,-28,19))-target
o.location=target+off;rot=(-off).to_track_quat('-Z','Y');o.rotation_euler=rot.to_euler();cam.type="ORTHO"
right=rot@Vector((1,0,0));up=rot@Vector((0,1,0))
screen=[(Vector(pt).dot(right),Vector(pt).dot(up)) for pt in points_for_frame]
xmin,xmax=min(t[0] for t in screen),max(t[0] for t in screen)
ymin,ymax=min(t[1] for t in screen),max(t[1] for t in screen)
frame_path=args[2] if len(args)>2 else None
if frame_path:
    if os.path.exists(frame_path):
        with open(frame_path) as f: xmin,xmax,ymin,ymax=json.load(f)
    else:
        with open(frame_path,'w') as f: json.dump([xmin,xmax,ymin,ymax],f)
o.location+=right*((xmin+xmax)/2-target.dot(right))+up*((ymin+ymax)/2-target.dot(up))
ratio=1.55
cam.ortho_scale=max(xmax-xmin,(ymax-ymin)*ratio)*1.035
scene.render.engine="CYCLES";scene.cycles.samples=26;scene.cycles.use_denoising=False;scene.cycles.max_bounces=3
scene.render.resolution_x=1350;scene.render.resolution_y=round(1350/ratio);scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.render.filepath=dest
if len(args)<4 or args[3]!="orbit":
    bpy.ops.render.render(write_still=True)
    print("Rendered city atlas",dest,flush=True)
else:
    import math
    import numpy as np
    from mathutils import Matrix
    from bpy_extras.object_utils import world_to_camera_view
    orbit_dir=args[4]
    os.makedirs(orbit_dir,exist_ok=True)
    markers={'ai':(-.32,3.58,6.35),'cloud':(-6.21,3.66,3.25),'dev':(-6.27,-2.95,2.34),
             'cyber':(5.56,3.39,2.55),'knowledge':(-.40,-3.11,2.08),'career':(5.26,-2.70,3.00)}
    scene.render.resolution_x=960;scene.render.resolution_y=round(960/ratio)
    scene.cycles.samples=15;scene.render.use_persistent_data=True
    start_camera=o.location.copy()
    anchors=[]
    all_points=np.asarray(points_for_frame,dtype=float)
    for i in range(24):
        spin=Matrix.Rotation(i*math.tau/24,3,'Z')
        o.location=spin@start_camera
        o.rotation_euler=(spin@(-off)).to_track_quat('-Z','Y').to_euler()
        camera_up=spin@up
        height=cam.ortho_scale*scene.render.resolution_y/scene.render.resolution_x
        heights=np.sum(all_points*np.array(camera_up),axis=1)-o.location.dot(camera_up)
        clearance=height*4/scene.render.resolution_y
        nudge=max(0,float(heights.max())-height/2+clearance)+min(0,float(heights.min())+height/2-clearance)
        o.location+=camera_up*nudge
        bpy.context.view_layer.update()
        view={key:world_to_camera_view(scene,o,Vector(pt)) for key,pt in markers.items()}
        anchors.append({key:[round(100*p.x,2),round(100*(1-p.y),2)] for key,p in view.items()})
        if i:
            scene.render.filepath=os.path.join(orbit_dir,f"{i:02d}.png")
            bpy.ops.render.render(write_still=True)
    with open(os.path.join(orbit_dir,"anchors.json"),"w") as f:
        json.dump(anchors,f,separators=(",",":"))
    print("Rendered full orbit with 24 anchor maps",flush=True)
