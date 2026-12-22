# Models the working end of the boat headlessly: rail, winch, lantern, bell, wireless set. y is up, -z is out to sea.
import bpy, bmesh, math, json, base64, sys
import numpy as np
from mathutils import Vector, Matrix
OUT=sys.argv[sys.argv.index('--')+1]
PI=math.pi
parts={}
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
reset()
def tomesh(bm,mat,grain,smooth=40,uvf=None):
    """triangulate, split normals by angle, uv = (along the grain, across it) in metres"""
    bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.normal_update()
    P=[];N=[];UV=[]
    cs=math.cos(math.radians(smooth))
    for f in bm.faces:
        for l in f.loops:
            n=Vector((0,0,0))
            for g in l.vert.link_faces:
                if g.normal.dot(f.normal)>cs: n+=g.normal*g.calc_area()
            n.normalize(); p=l.vert.co
            P.append(tuple(p));N.append(tuple(n))
            if uvf: UV.append(uvf(p,f.normal))
            else:
                a=grain; b,c=[i for i in range(3) if i!=a]; fn=f.normal
                if abs(fn[a])>.8: UV.append((math.atan2(p[b],p[c])*.05,math.hypot(p[b]*1.3+.013,p[c]+.02)))
                elif abs(fn[b])>abs(fn[c]): UV.append((p[a],p[c]))
                else: UV.append((p[a],p[b]+.37))
    return P,N,UV
def add(name,bm,mat,M=None,grain=0,smooth=40,uvf=None):
    P,N,UV=tomesh(bm,mat,grain,smooth,uvf); M=M or Matrix(); R=M.to_3x3()
    q=parts.setdefault(name,{}).setdefault(mat,[[],[],[]])
    q[0]+=[tuple(M@Vector(p)) for p in P]; q[1]+=[tuple((R@Vector(n)).normalized()) for n in N]; q[2]+=UV
    bm.free()
def T_(x=0,y=0,z=0,rx=0,ry=0,rz=0): return Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Z')
def box(sx,sy,sz,bev=.004,seg=2,jit=0,cuts=0,axis=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    if cuts:
        ed=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co)[axis])>1e-5]; bmesh.ops.subdivide_edges(bm,edges=ed,cuts=cuts)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.5],offset=bev,segments=seg,affect='EDGES',profile=.6)
    return bm
def lathe(prof,n=28,axis=1,cap=True):
    """profile: list of (radius, height)"""
    bm=bmesh.new(); rings=[]
    for r,h in prof:
        ring=[]
        for i in range(n):
            a=2*PI*i/n; c,s=math.cos(a)*r,math.sin(a)*r
            ring.append(bm.verts.new((h,c,s) if axis==0 else (s,h,c) if axis==1 else (c,s,h)))
        rings.append(ring)
    for a,b in zip(rings,rings[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if cap:
        if prof[0][0]>1e-4: bm.faces.new(rings[0][::-1])
        if prof[-1][0]>1e-4: bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    L=[0]
    for (r0,h0),(r1,h1) in zip(prof,prof[1:]): L.append(L[-1]+math.hypot(r1-r0,h1-h0))
    def uvf(p,n_):
        h=p[axis]; o=[p[i] for i in range(3) if i!=axis]; r=math.hypot(*o); return (math.atan2(o[1],o[0])*max(.02,.05),h+.8*r)
    return bm,uvf
def tube(path,rad,n=10,closed=False):
    bm=bmesh.new(); P=[Vector(p) for p in path]; rings=[]; up=Vector((0,1,.13)).normalized()
    m=len(P); L=0; al=[]
    for i,p in enumerate(P):
        a=P[(i-1)%m] if (i or closed) else p; b=P[(i+1)%m] if (i<m-1 or closed) else p; t=(b-a).normalized(); x=t.cross(up).normalized() if abs(t.dot(up))<.98 else t.cross(Vector((1,0,0))).normalized(); y=x.cross(t)
        r=rad(i/(m-1)) if callable(rad) else rad
        rings.append([bm.verts.new(p+(x*math.cos(2*PI*k/n)+y*math.sin(2*PI*k/n))*r) for k in range(n)]); al.append(L); 
        if i<m-1: L+=(P[i+1]-p).length
    idx=list(zip(range(m-1),range(1,m)))+([(m-1,0)] if closed else [])
    for i,j in idx:
        for k in range(n): bm.faces.new((rings[i][k],rings[i][(k+1)%n],rings[j][(k+1)%n],rings[j][k]))
    if not closed: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    def uvf(p,n_):
        b=min(range(m),key=lambda i:(P[i]-p).length_squared); return (math.atan2(n_.y,n_.x)*.03,al[b]+(p-P[b]).dot((P[min(m-1,b+1)]-P[max(0,b-1)]).normalized()))
    return bm,uvf
def prism(poly,t,bev=.0015):
    """2D outline (y,z) extruded along x"""
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((-t/2,a,b)) for a,b in poly]); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(t,0,0),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.9],offset=bev,segments=1,affect='EDGES')
    return bm
# ---- the rail: a heavy bent capping plank, a rubbing strake under it, ribs and inner boards
def bend(bm,k=.15,ky=.035,z0=0):
    for v in bm.verts: x=v.co.x; v.co.z+=k*x*x+z0; v.co.y+=ky*x*x
def swept(sx,sy,sz,y,z,bev,mat,name,k=.15):
    bm=box(sx,sy,sz,0); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if abs(e.verts[0].co.x-e.verts[1].co.x)>.5],cuts=26)
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.5],offset=bev,segments=2,affect='EDGES')
    rng=np.random.default_rng(int(abs(y*1e4))+7)
    for v in bm.verts: v.co.y+=y+.0022*math.sin(v.co.x*17+y*40); v.co.z+=z
    base=[(v.co.copy()) for v in bm.verts]; bend(bm,k); add(name,bm,mat,grain=0)
swept(3.4,.052,.135,.640,0,.010,'wood','rail')
swept(3.4,.060,.040,.572,-.050,.006,'wood','rail')
swept(3.4,.150,.022,.520,.052,.004,'wood','rail')
swept(3.4,.150,.022,.362,.075,.004,'wood','rail')
for x in (-1.12,-.36,.40,1.15): add('rail',box(.055,.42,.06,.006),'wood',T_(x,.43+.035*x*x,.075+.15*x*x,.05),grain=1)
for x in (-1.45,-.86,-.62,.12,.66,.93,1.38):
    bm,u=lathe([(.0001,.0065),(.006,.0060),(.0095,.0030),(.0100,0),(.0100,-.004)],10); add('rail',bm,'iron',T_(x,.666+.035*x*x,.018*math.sin(x*9)+.15*x*x),uvf=u)
# fairlead: two worn horns the rope runs between
for s in (-1,1):
    bm,u=tube([(s*.052,.655,.0),(s*.050,.690,-.004),(s*.040,.716,-.010),(s*.022,.727,-.014),(s*.012,.724,-.016)],lambda t:.0145-.006*t*t,10); add('rail',bm,'iron',uvf=u,smooth=70)
bm=box(.150,.016,.070,.005); add('rail',bm,'iron',T_(0,.668,0))
bm,u=lathe([(.010,-.044),(.0125,-.03),(.0095,0),(.0125,.03),(.010,.044)],14,axis=0); add('rail',bm,'iron',T_(0,.682,0),uvf=u,smooth=70)
# ---- winch
def cheek(x):
    poly=[(-.205,-.070),(-.205,.070),(-.06,.056),(.035,.046),(.062,.026),(.070,0),(.062,-.026),(.035,-.046),(-.06,-.056)]; add('winch',prism(poly,.030,.005),'wood',T_(x),grain=1)
    for y,z in ((-.165,.038),(-.165,-.038)):
        bm,u=lathe([(.0001,.007),(.008,.006),(.011,0),(.011,-.003)],8,axis=0); add('winch',bm,'iron',T_(x+(.015 if x>0 else -.015),y,z,0,0 if x>0 else PI),uvf=u)
    bm,u=lathe([(.0125,-.004),(.026,-.004),(.026,.004),(.0125,.004)],20,axis=0); add('winch',bm,'iron',T_(x+(.017 if x>0 else -.017)),uvf=u)
cheek(-.118); cheek(.118)
add('winch',box(.330,.034,.190,.006),'wood',T_(0,-.222,0),grain=0)
add('winch',box(.205,.022,.022,.004),'wood',T_(0,-.10,.050),grain=0)
bm,u=lathe([(.0,-.100),(.098,-.100),(.102,-.096),(.102,-.088),(.098,-.084),(.058,-.082),(.054,-.06),(.054,.06),(.058,.082),(.098,.084),(.102,.088),(.102,.096),(.098,.100),(.0,.100)],36,axis=0); add('drum',bm,'iron',uvf=u)
for i in range(5):
    a=2*PI*i/5
    for s in (-1,1):
        bm,u=lathe([(.0001,.0045),(.0065,.004),(.0085,0),(.0085,-.002)],8,axis=0); add('drum',bm,'iron',T_(s*.1005,math.cos(a)*.074,math.sin(a)*.074,0,0 if s>0 else PI),uvf=u)
bm,u=lathe([(.0125,-.215),(.0125,.172)],14,axis=0); add('drum',bm,'iron',uvf=u)
nt=16; poly=[]
for i in range(nt):
    a=2*PI*i/nt; poly+=[(math.cos(a)*.078,math.sin(a)*.078),(math.cos(a+.05)*.062,math.sin(a+.05)*.062)]
add('drum',prism(poly[::-1],.013,.001),'iron',T_(.150))
bm,u=lathe([(.0125,-.011),(.024,-.011),(.024,.011),(.0125,.011)],16,axis=0); add('drum',bm,'iron',T_(.156),uvf=u)
# crank: flat iron arm with a turned grip
arm=[(-.022,-.014),(-.022,.014),(.0,.019),(.080,.012),(.158,.0125),(.170,0),(.158,-.0125),(.080,-.012),(.0,-.019)]
add('drum',prism(arm,.012,.002),'iron',T_(-.200))
bm,u=lathe([(.0085,.008),(.0085,-.112),(.013,-.114),(.013,-.120),(.0001,-.122)],12,axis=0); add('drum',bm,'iron',T_(-.200,.152),uvf=u)
bm,u=lathe([(.0125,-.012),(.0165,-.018),(.0195,-.045),(.0205,-.070),(.0175,-.096),(.0125,-.104)],16,axis=0); add('drum',bm,'wood',T_(-.200,.152),uvf=u,smooth=60)
# pawl
poly=[(-.010,-.010),(-.012,.004),(-.004,.012),(.010,.010),(.014,-.004),(-.010,-.052),(-.026,-.060),(-.022,-.048)]
add('pawl',prism(poly,.011,.0015),'iron')
bm,u=lathe([(.0001,.012),(.007,.011),(.007,-.034),(.0001,-.034)],10,axis=0); add('pawl',bm,'iron',uvf=u)
# rope on the drum: one turn, instanced by scaling in x at run time
prof=[]
for i in range(10):
    c=-.0765+.017*i
    for k in range(7):
        a=PI*(k/6); prof.append((.0535+.0085*math.sin(a)+.0005,c-.0085*math.cos(a)))
bm,u=lathe(prof,30,axis=0,cap=False); add('coil',bm,'rope',uvf=u,smooth=80)
# ---- lantern: square storm lamp with a bull's-eye barrel looking out to sea, open glass to our side
def post(x,z): add('lamp',box(.0085,.128,.0085,.0015,1),'iron',T_(x,0,z),grain=1)
for x in (-.045,.045):
    for z in (-.045,.045): post(x,z)
add('lamp',box(.112,.016,.112,.004),'iron',T_(0,-.070,0)); add('lamp',box(.100,.018,.100,.004),'iron',T_(0,-.086,0))
add('lamp',box(.114,.010,.114,.003),'iron',T_(0,.068,0))
bm,u=lathe([(.078,0),(.080,.004),(.048,.036),(.034,.040),(.034,.056),(.040,.058),(.040,.064),(.012,.078),(.0001,.079)],4,axis=1); add('lamp',bm,'iron',T_(0,.072,0,0,PI/4),uvf=u,smooth=25)
bm,u=tube([(.052*math.cos(a),.150+.040*math.sin(a),0) for a in np.linspace(-.35,PI+.35,18)],.0035,8); add('lamp',bm,'iron',uvf=u)
bm,u=lathe([(.036,.0),(.040,.004),(.044,.040),(.052,.058),(.052,.064),(.046,.064),(.040,.044)],24,axis=2,cap=False); add('lamp',bm,'iron',T_(0,0,-.045,0,PI),uvf=u)
add('lamp',box(.094,.128,.004,0),'iron',T_(0,0,-.046)); 
for s in (-1,1): add('lamp',box(.004,.044,.088,0),'iron',T_(s*.046,-.040,0))
bm,u=lathe([(.026,-.060),(.028,-.056),(.028,-.040),(.010,-.034),(.0001,-.034)],14); add('lamp',bm,'iron',uvf=u)
# iron arm the lantern hangs from, bolted to the rail
bm,u=tube([(-.105,-.80,.02),(-.105,.10,.02),(-.100,.185,.015),(-.076,.232,.005),(-.040,.236,0),(-.012,.214,0),(0,.196,0)],.0085,10); add('hook',bm,'iron',uvf=u,smooth=70)
# ---- bell
bm,u=lathe([(.0001,.052),(.014,.051),(.024,.044),(.028,.030),(.031,.008),(.037,-.014),(.049,-.034),(.053,-.040),(.0525,-.044),(.047,-.043),(.034,-.014),(.027,.010),(.022,.036),(.0001,.040)],30); add('bell',bm,'brass',uvf=u,smooth=50)
bm,u=tube([(.012*math.cos(a),.058+.013*math.sin(a),0) for a in np.linspace(-.3,PI+.3,12)],.0038,8); add('bell',bm,'iron',uvf=u)
bm,u=tube([(0,.036,0),(0,-.040,0)],.0024,6); add('clapper',bm,'iron',uvf=u)
bm,u=lathe([(.0001,.010),(.008,.006),(.0105,0),(.008,-.007),(.0001,-.010)],12); add('clapper',bm,'iron',T_(0,-.044),uvf=u,smooth=80)
bm,u=tube([(0,-.044,0),(.002,-.085,.002),(-.002,-.130,.004)],.0032,6); add('clapper',bm,'rope',uvf=u)
bm,u=tube([(.078,-.30,.0),(.078,.050,.0),(.070,.092,0),(.040,.108,0),(.008,.098,0),(0,.080,0)],.0075,10); add('bracket',bm,'iron',uvf=u,smooth=70)
bm,u=lathe([(.022,-.306),(.024,-.300),(.014,-.292),(.008,-.288)],14); add('bracket',bm,'iron',T_(.078),uvf=u)
# ---- wireless set
add('radio',box(.200,.128,.095,.008,3),'wood',grain=0)
add('radio',box(.206,.012,.100,.003),'wood',T_(0,-.066,0),grain=0)
bm,u=lathe([(.0001,.0),(.040,.0),(.043,.003),(.043,.007),(.039,.007)],28,axis=2,cap=False); add('radio',bm,'iron',T_(-.044,.004,.0475),uvf=u)
for i in range(-3,4): 
    w=2*math.sqrt(max(0,.036**2-(i*.0105)**2)); add('radio',box(w,.0036,.004,0),'iron',T_(-.044,.004+i*.0105,.0530))
for x,y in ((.036,-.028),(.070,-.028)):
    bm,u=lathe([(.0125,.0),(.0125,.010),(.0105,.013),(.0001,.013)],16,axis=2); add('radio',bm,'iron',T_(x,y,.0475),uvf=u)
add('radio',box(.062,.030,.004,.002,1),'iron',T_(.053,.024,.0485))
bm,u=tube([(.078,.060,-.02),(.080,.20,-.03),(.083,.36,-.045)],lambda t:.0022-.0012*t,6); add('radio',bm,'iron',uvf=u)
bm,u=tube([(-.070+.0,.064,0),(-.068,.088,0),(-.045,.094,0),(.045,.094,0),(.068,.088,0),(.070,.064,0)],.005,8); add('radio',bm,'iron',uvf=u)
# ---- write: int16 positions, int8 normals, int16 uv
out={}; tot=0
for name,mats in parts.items():
    out[name]={}
    for mat,(P,N,UV) in mats.items():
        P=np.array(P,'f4');N=np.array(N,'f4');UV=np.array(UV,'f4')
        key=np.round(np.concatenate([P*2e4,N*60,UV*2e3],1)).astype('i4'); u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
        P,N,UV=P[first],N[first],UV[first]; m=float(np.abs(P).max()); mu=float(max(.01,np.abs(UV).max()))
        b=(P/m*32767).round().astype('<i2').tobytes()+(UV/mu*32767).round().astype('<i2').tobytes()+inv.astype('<u2').tobytes()+(N*127).round().astype('i1').tobytes()
        out[name][mat]=[len(P),len(inv),round(m,6),round(mu,6),base64.b64encode(b).decode()]; tot+=len(inv)//3; print(name,mat,len(P),len(inv)//3)
open(OUT,'w').write('// The working end of the boat, modelled for this game. Generated by tools/boat.py in Blender: positions, grain coordinates, indices, normals.\nconst WRIGHT='+json.dumps(out,separators=(',',':'))+';\n')
print('TOTAL tris',tot)
