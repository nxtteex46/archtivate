# ลดเม็ดด้วย OpenImageDenoise ผ่าน compositor ของ Blender
import bpy,sys,numpy as np,time
a=sys.argv[sys.argv.index('--')+1:]; sc=bpy.context.scene
for src in a:
    x=np.load(src).astype(np.float32); h,w=x.shape[:2]; im=bpy.data.images.new('i',w,h,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'
    p=np.ones((h,w,4),np.float32); p[...,:3]=x[::-1]; im.pixels.foreach_set(p.ravel()); im.update(); f=src.replace('.npy','.in.exr'); im.filepath_raw=f; im.file_format='OPEN_EXR'; im.save()
    g=bpy.data.node_groups.new('c','CompositorNodeTree'); g.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); n=g.nodes
    i=n.new('CompositorNodeImage'); i.image=bpy.data.images.load(f); i.image.colorspace_settings.name='Non-Color'; d=n.new('CompositorNodeDenoise'); o=n.new('NodeGroupOutput'); g.links.new(i.outputs[0],d.inputs[0]); g.links.new(d.outputs[0],o.inputs[0]); sc.compositing_node_group=g
    sc.render.use_compositing=True; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100; sc.view_settings.view_transform='Raw'; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='16'; sc.render.filepath=src.replace('.npy','.dn.exr'); sc.render.engine='BLENDER_WORKBENCH'
    if not sc.camera: c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera=c
    t=time.time(); bpy.ops.render.render(write_still=True); r=bpy.data.images.load(sc.render.filepath); r.colorspace_settings.name='Non-Color'; q=np.empty(w*h*4,np.float32); r.pixels.foreach_get(q); y=q.reshape(h,w,4)[::-1,:,:3]; np.save(src.replace('.npy','.dn.npy'),y.astype(np.float16)); print('DENOISED',src,round(time.time()-t,1),'s mean',float(x.mean()),float(y.mean()))
