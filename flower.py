"""A kinetic rose. Python + OpenGL 3.3. All geometry is generated at run time."""

import math
import sys
import numpy as np
import moderngl as gl

# Параметрические лепестки. Одна и та же поверхность задаёт шёлк и пыльцу.
VERT = """#version 330
uniform float t, angle, elevation, scale, cy, opening, show, pulse, px;
in vec3 param;
in vec3 attr;
out vec3 col;
out vec2 uv;
out vec3 position;
out float face;
flat out float obj;
flat out float type;
const float pi=3.14159265;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float stem(float v){return .115*sin(v*4.7)-.135*v+.04*sin(t*.84)*v*v;}
vec3 petal(float u,float v,float id){
    float f=id/26.;
    float k=smoothstep(.04,.93,opening+.22*(.52-f));
    float l=1.-u*u;
    float w=sin(id*73.9);
    float h=cos(id*16.27);
    float a=id*2.399963+angle + u*(1.85-.92*f)*(.81+.19*v)
            +(.62-.41*f)*(v-1.) + .13*h;
    float rim=.48+.08*sin(f*4.)-.36*pow(f,2.4)+w*(.025+.055*f);
    rim-=u*u*(.13+.14*f)+.032*sin(3.*u+id);
    rim+=(.018*cos(7.*u+id*8.)+.009*sin(u*15.-id*2.))*(.15+f);
    float base=-.51+.16*(1.-f);
    float r0=.025+.97*pow(f,1.08);
    float r=r0*(.06+.94*pow(v,.69));
    r+=sin(v*pi)*(.033+.075*f);
    r+=v*(u*(.054+.042*f) + .05*w*f - u*u*(.035+.15*f));
    float curl=pow(v,5.)*k;
    r+=curl*(.05+.19*f)*(.55+.55*l);
    r+=.02*v*sin(u*5.+id*1.78)*f + .012*sin(t*2.+4.*u+id)*f*v*v*v;
    float y=mix(base,rim,v) + .065*f*sin(v*pi);
    y-=.085*f*curl*cos(3.2*u+id*2.2);
    y+=.04*curl*sin(6.6*u-id);
    float bud=(.045+.37*f)*sin(.2+2.25*v)+v*.072*f+u*.039*v;
    r=mix(bud,r,k);
    y=mix(-.51+v*(1.14-.21*f-.23*u*u),y,k);
    return vec3(r*sin(a),y,r*cos(a));
}
vec3 leaf(float u,float v,float id){
    float side=id==0.?1.:-1.;
    float start=id==0.?.598:.815;
    float len=id==0.?.82:.77;
    float wid= .195*pow(max(0.,sin(pi*pow(v,1.08))),1.04);
    wid*=1.+.035*sin(35.*pi*v);
    float d=u*wid;
    float tilt=id==0.?.44:.37;
    float x=stem(start)+side*(v*len-d*tilt);
    float y=-.2-1.6*start+v*tilt+.056*sin(1.7*pi*v)-.02*sin(3.*pi*v)+d*.74+.05*abs(u)*sin(v*pi);
    y+=.036*sin(t*1.9+id)*v*v;
    float z=-.08+d*(-1.+id*2.5)+.095*sin(v*4.);
    return vec3(x,y,z);
}
vec3 calc(float u,float v,float id,float kind){
    vec3 p;
    if(kind==0.){
        p=petal(u,v,id);
        p.yz=rot(elevation)*p.yz;
    }else if(kind==1.){
        float r=.019+.016*(1.-v)+.023*pow(1.-v,18.);
        p=vec3(stem(v)+sin(u*pi)*r,-.2-1.6*v,cos(u*pi)*r-.08);
    }else if(kind==2.){p=leaf(u,v,id);}
    else{
        float a=id*1.25663+angle*.6+u*.24*(1.-v);
        float r=.073+.37*v;
        p=vec3(r*sin(a),-.33+v*.105-.065*sin(pi*v)+.025*u*u,r*cos(a));
        p.yz=rot(elevation)*p.yz;
    }
    return p;
}
void main(){
    float u=param.x,v=param.y,id=param.z,kind=attr.x,mode=attr.y,s=attr.z;
    vec3 p=calc(u,v,id,kind);
    float f=id/26.;
    type=mode;obj=kind;
    uv=param.xy;
    float energy=1.;
    if(kind==0.){
        vec3 base=mix(vec3(.70,.001,.025),vec3(.36,.004,.58),smoothstep(.2,1.2,f+.18*sin(id*92.)+.12*u));
        base=mix(base,vec3(1.,.112,.12),.55*(1.-smoothstep(.0,.45,f)));
        col=mix(base,vec3(1.,.062,.195),.33*pow(v,4.));
        col*=.36+.73*v;
        if(mode>=1.5)col=mix(col,vec3(1.,.51,.45),.37);
        if(mode==3.)col=mix(col,vec3(1.,.8,.56),.60);
        energy*=.6+.4*v;
    }else{
        col=mix(vec3(.007,.15,.23),vec3(.011,.50,.23),v*.7+.25);
        if(mode>=1.5)col=vec3(.08,.61,.34);
        if(kind==1.)col*=.64;
        if(kind==3.)col*=.4;
    }
    face=1.;
    if(mode>0.){
        float a=s*829.;
        float b=fract(s*169.96);
        float sparkle=pow(.5+.5*sin(a+t*4.+p.y*6.),7.);
        float cur=pulse*exp(-16.*pow(abs(p.y-.05),2.));
        float scatter=(1.-show)*(.16+1.6*b);
        if(mode==1.){
            scatter+=.001+.01*pow(b,4.);
            energy*=.27+b*b*.62+sparkle*.64;
        }else if(mode==2.){
            scatter+=.0025+.014*pow(b,4.);
            energy*=.56+.86*b+sparkle*1.15;
        }else if(mode==3.){
            scatter+=.012+.033*b;
            energy*=.5+sparkle*4.5;
        }else{
            energy*=.29+.26*sparkle;
        }
        p+=scatter*vec3(sin(a+t*2.),cos(s*413.+t),sin(s*137.)) ;
        p.z+=mode==1.?.004:.008;
        float size=mode==1.?2.2+b*1.7:mode==2.?3.7+b*1.5:mode==3.?13.+sparkle*52.:2.35;
        gl_PointSize=max(1.,size*px*(.86+.25*scale/380.));
        col*=.70*energy*(1.+cur*1.2)*show;
    }
    position=p;
    float ratio=4.8/(4.8-p.z);
    vec2 scr=vec2(512.,cy)+scale*ratio*p.xy*vec2(1.,-1.);
    gl_Position=vec4(scr.x/540.-1.,1.-scr.y/960.,-.29*p.z,1.);
}
"""
FRAG = """#version 330
in vec3 col;
in vec2 uv;
in vec3 position;
in float face;
flat in float obj;
flat in float type;
uniform float t, show,pulse;
out vec4 outColor;
void main(){
    float u=uv.x,v=uv.y;
    if(type==0.){
        vec3 N=normalize(cross(dFdx(position),dFdy(position)));
        float rim=1.-abs(N.z);
        vec3 L=normalize(vec3(-.72,.66,.42));
        float lit=.2+.8*abs(dot(N,L));
        float wave=sin(56.*u+2.*sin(4.5*u+6.*v)+1.4*sin(u*16.));
        float veins=pow(max(0.,wave),6.);
        float fold=.78+.22*sin(14.*u+v*4.+position.y*12.);
        float lip=smoothstep(.80,1.,v);
        float edge=max(smoothstep(.98,1.,abs(u)),smoothstep(.987,1.,v));
        float strength=(.064+.34*lit+.25*pow(rim,2.))*(.14+.86*v*v)*fold;
        strength+=.27*lip+.04*veins+.48*edge;
        vec3 color=col*strength;
        if(obj==0.){
            color+=vec3(.66,.016,.176)*pow(v,9.)*(.44+rim);
            color+=vec3(.18,.002,.058)*pow(rim,3.);
            color*=.36+.84*smoothstep(-.8,1.,position.z);
        }else if(obj==2.){
            float ribs=pow(max(0.,cos((v-.14*abs(u))*63.)),10.);
            color=col*(.065+.17*lit+.09*ribs+.09*rim+.29*edge+.36*exp(-65.*abs(u)))*(.4+.56*v);
        }else{
            color=col*(.05+.27*lit+.13*rim);
        }
        outColor=vec4(color*.75*show*(1.+.27*pulse),1.);
    }else{
        vec2 d=abs(gl_PointCoord-.5)*2.;
        float r=dot(d,d);
        float br=max(0.,exp(-4.7*r)-.009);
        if(type==3.){
            br=.9*exp(-r*97.)+.08*exp(-5.*r)+.52*(exp(-67.*d.x-3.*d.y)+exp(-78.*d.y-4.*d.x));
        }
        outColor=vec4(col*br,1.);
    }
}
"""

DUST = """#version 330
uniform float t, cy, px, pulse, scale;
in vec4 seed;
out vec3 light;
flat out int kind;
void main(){
    float a=seed.x,b=seed.y,c=seed.z,d=seed.w;
    float ph=a*6.283185;
    float spark=pow(.5+.5*cos(c*17.+3.*t),6.);
    float x,y,z;
    float size;
    kind=0;
    light=mix(vec3(.28,.28,1.),vec3(1.,.11,.36),a);
    if(gl_VertexID<1800){
        x=b*1250.-100.+34.*sin(t*1.1+ph);
        y=2200.*fract(c-.009*t*(1.+d))-160.;
        z=-2.;
        size=1.6+4.1*pow(d,4.);
        light*=.058+pow(d,4.)*(.25+spark*1.2);
        if(gl_VertexID<160){
            size=12.+46.*d;
            light*=.055;
        }
    }else if(gl_VertexID<3200){
        float r= .43+b*1.32;
        x=512.+scale*r*cos(ph+.22*t);
        y=cy+scale*(sin(ph+.22*t)*r-.26*cos(t+c*6.));
        z=c*2.7-1.42;
        size=2.+7.*pow(d,4.);
        light=mix(light,vec3(1.,.59,.23),d*.64)*(.15+spark*1.7)*(.3+.7*d);
        if(gl_VertexID<1890){size=24.+spark*56.;kind=1;}
    }else{
        float m=fract(b+.18*t);
        float h=6.28*(m*1.24-.4+t*.055);
        float q=pow(d,2.)*.13+.009;
        x=512.+scale*(.95+.13*cos(h*1.3))*cos(h)+scale*q*sin(ph);
        y=cy+scale*(1.85-2.95*m+.16*sin(h)+q*cos(ph));
        z=sin(h)*1.46;
        size=2.0+4.3*c;
        light=mix(vec3(1.,.39,.12),vec3(1.,.13,.53),m)*pow(sin(m*3.14159),2.)*(.22+spark+c)*(.24+.87*pulse);
    }
    gl_PointSize=size*px;
    gl_Position=vec4(x/540.-1.,1.-y/960.,-.29*z,1.);
}
"""
SPARK = """#version 330
in vec3 light;
flat in int kind;
out vec4 outColor;
void main(){
    vec2 d=abs(gl_PointCoord-.5)*2.;
    float r=dot(d,d);
    float br=max(0.,exp(-4.7*r)-.009);
    if(kind==1) br=1.2*exp(-r*97.)+.08*exp(-5.*r)+.52*(exp(-67.*d.x-3.*d.y)+exp(-78.*d.y-4.*d.x));
    outColor=vec4(light*br,1.);
}
"""
FULL = """#version 330
out vec2 uv;
void main(){
    uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
    gl_Position=vec4(uv*2.-1.,0.,1.);
}
"""
BLUR = """#version 330
in vec2 uv;
uniform sampler2D screen;
uniform vec2 stepv;
out vec4 outColor;
void main(){
    vec3 c=texture(screen,uv).rgb*.227027;
    c+=.316216*(texture(screen,uv+1.384615*stepv).rgb+texture(screen,uv-1.384615*stepv).rgb);
    c+=.070270*(texture(screen,uv+3.230769*stepv).rgb+texture(screen,uv-3.230769*stepv).rgb);
    outColor=vec4(c,1.);
}
"""
POST = """#version 330
in vec2 uv;
uniform sampler2D hdr, g1,g2,g3,g4, overlay;
uniform float t,cy,pulse;
out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
float noise(vec2 p){
    vec2 a=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);
}
void main(){
    vec2 p=uv*vec2(1.,1.7778)-vec2(.48,(1920.-cy)/1080.);
    float r=dot(p,p);
    float n=noise(p*4.+.15*t)+.55*noise(p*10.-.17*t)+.21*noise(p*28.)+.1*noise(p*59.);
    vec3 bg=vec3(.0015,.0012,.006);
    bg+=mix(vec3(.045,.0009,.031),vec3(.009,.002,.058),smoothstep(-.4,.4,p.x+p.y*.3))*exp(-5.*r)*(.14+n*n);
    vec3 c=texture(hdr,uv).rgb;
    vec3 glow=.24*texture(g1,uv).rgb+.19*texture(g2,uv).rgb+.24*texture(g3,uv).rgb+.33*texture(g4,uv).rgb;
    c=bg+c+glow*vec3(.78,.51,.69)*(1.+pulse*.4);
    c=1.-exp(-c*1.18);
    c=pow(max(c,vec3(0.)),vec3(.67));
    c+=vec3(.014,.009,.025)+.012*(hash(gl_FragCoord.xy)-.5);
    vec4 ink=texture(overlay,vec2(uv.x,1.-uv.y));
    outColor=vec4(mix(c,ink.rgb,ink.a),1.);
}
"""


def geometry():
    rng = np.random.default_rng(42)
    verts, tri, pts = [], [], []
    base = 0
    for kind, count in enumerate([27, 1, 2, 5]):
        for i in range(count):
            nx, ny = [(86, 50), (20, 110), (24, 104), (16, 28)][kind]
            u, v = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny))

            def make(a, b, k):
                return np.column_stack(
                    (
                        a,
                        b,
                        np.full(a.size, i),
                        np.full(a.size, kind),
                        np.full(a.size, k),
                        rng.random(a.size),
                    )
                )

            verts.append(make(u.ravel(), v.ravel(), 0))
            ids = np.arange(nx * ny).reshape(ny, nx)[:-1, :-1].ravel() + base
            tri.append((ids[:, None] + [0, 1, nx, nx, 1, nx + 1]).ravel())
            base += nx * ny
            n = int([1800 + 190 * i, 3300, 10700, 650][kind])
            pts.append(make(rng.uniform(-1, 1, n), rng.random(n) ** 0.75, 1))
            if kind == 0:
                n = 370 + 42 * i
                pts.append(make(rng.uniform(-1, 1, n), 1 - rng.random(n) ** 3 * 0.037, 2))
                n = 8 + i // 3
                pts.append(make(rng.uniform(-1, 1, n), 1 - rng.random(n) ** 5 * 0.7, 3))
                a, b = np.meshgrid(np.linspace(-0.97, 0.97, 37), np.linspace(0.12, 1, 116))
                pts.append(make((a + 0.013 * np.sin(4 * b + a * 10)).ravel(), b.ravel(), 4))
            if kind == 2:
                for s in (-1, 0, 1):
                    pts.append(make(np.full(620, s), rng.random(620), 2))
                pts.append(make(rng.uniform(-1, 1, 18), rng.random(18), 3))
    return np.vstack(verts).astype("f"), np.hstack(tri).astype("i"), np.vstack(pts).astype("f")


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def ease(a, b, t):
    return smooth((t - a) / (b - a))


class Renderer:
    def __init__(self, ctx, width=1080, height=1920):
        self.ctx = ctx
        self.size = width, height
        self.px = width / 1080
        self.scene = ctx.program(vertex_shader=VERT, fragment_shader=FRAG)
        self.dust = ctx.program(vertex_shader=DUST, fragment_shader=SPARK)
        self.blur = ctx.program(vertex_shader=FULL, fragment_shader=BLUR)
        self.post = ctx.program(vertex_shader=FULL, fragment_shader=POST)
        v, ind, p = geometry()
        buf = lambda ar: ctx.buffer(ar.tobytes())

        def vao(arr, ids=None):
            return ctx.vertex_array(self.scene, [(buf(arr), "3f 3f", "param", "attr")], ids)

        self.silk = vao(v, buf(ind))
        self.pts = vao(p)
        d = np.random.default_rng(98).random((4200, 4)).astype("f")
        self.stars = ctx.vertex_array(self.dust, [(buf(d), "4f", "seed")])
        self.full = ctx.vertex_array(self.post, [])
        self.quad = ctx.vertex_array(self.blur, [])

        def surface(size, depth=False, fmt="f2"):
            tx = ctx.texture(size, 4, dtype=fmt)
            tx.repeat_x = tx.repeat_y = False
            return ctx.framebuffer([tx], ctx.depth_renderbuffer(size) if depth else None)

        self.hdr = surface(self.size, True)
        self.pyramid = [
            [surface((width // i, height // i)) for _ in range(2)] for i in (2, 5, 14, 39)
        ]
        self.target = surface(self.size, fmt="f1")
        self.layer = ctx.texture(self.size, 4)
        self.layer.write(bytes(width * height * 4))
        for i, name in enumerate(("hdr", "g1", "g2", "g3", "g4", "overlay")):
            self.post[name] = i
        self.ctx.enable(gl.PROGRAM_POINT_SIZE)

    def render(self, t, ink=None, editor=0.0, play=False):
        ctx = self.ctx
        phase = (t - 4.0) if not play else t
        flash = math.exp(-(((phase - 0.15) / 0.36) ** 2))
        opening = ease(0.10, 3.8, phase) if phase >= 0 else 1.0
        show = ease(-0.15, 0.42, phase) if phase >= 0 else 1.0 - ease(-0.42, -0.01, phase)
        t = t - 12.0 if t >= 4.0 and not play else t
        scale = 338.0 + 16 * math.sin(1.17 * t) + 9 * math.cos(0.7 * t) - 73 * editor
        cy = 704.0 - 130.0 * editor + 20.0 * math.cos(0.95 * t)
        if play:
            scale = 338 + 15 * math.sin(t)
            cy = 704.0
        pars = dict(
            t=t,
            angle=0.46 * t + 0.40 * math.sin(0.69 * t),
            elevation=0.63 + 0.14 * math.cos(0.98 * t),
            scale=scale,
            cy=cy,
            opening=opening,
            show=show,
            pulse=flash,
            px=self.px,
        )
        for prog in (self.scene, self.dust, self.post):
            for key, x in pars.items():
                if key in prog:
                    prog[key] = x
        self.hdr.use()
        self.hdr.clear(0, 0, 0, 0, depth=1.0)
        ctx.enable(gl.DEPTH_TEST)
        ctx.disable(gl.BLEND)
        self.silk.render()
        ctx.enable(gl.BLEND)
        ctx.blend_func = gl.ONE, gl.ONE
        self.hdr.depth_mask = False
        self.pts.render(gl.POINTS)
        self.stars.render(gl.POINTS)
        self.hdr.depth_mask = True
        ctx.disable(gl.BLEND | gl.DEPTH_TEST)
        src = self.hdr
        for pair in self.pyramid:
            w, h = pair[0].size
            for fb, delta in zip(pair, [(1.2 / w, 0.0), (0.0, 1.2 / h)]):
                src.color_attachments[0].use(0)
                fb.use()
                self.blur["stepv"] = delta
                self.quad.render(vertices=3)
                src = fb
        self.target.use()
        self.hdr.color_attachments[0].use(0)
        for i, (_, fb) in enumerate(self.pyramid, 1):
            fb.color_attachments[0].use(i)
        if ink is not None:
            self.layer.write(ink)
        self.layer.use(5)
        self.full.render(vertices=3)
        return self.target


# The live-window timeline from rose/rose.py, without the name overlay.
def render_video():
    import subprocess

    ctx = gl.create_standalone_context(require=330, backend="egl")
    renderer = Renderer(ctx)
    fps = 60
    command = [
        "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba",
        "-s", "1080x1920", "-r", str(fps), "-i", "-", "-vf", "vflip",
        "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "flower.mp4",
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for i in range(12 * fps):
            frame = renderer.render(i / fps, play=True)
            encoder.stdin.write(frame.read(components=4))
            if i % fps == 0:
                print(f"Rose: {i // fps}/12 s", file=sys.stderr, flush=True)
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("Rose video encoding failed")



def preview():
    import glfw
    import time

    if not glfw.init():
        raise RuntimeError("GLFW could not open a display")
    try:
        glfw.window_hint(glfw.CONTEXT_VERSION_MAJOR, 3)
        glfw.window_hint(glfw.CONTEXT_VERSION_MINOR, 3)
        glfw.window_hint(glfw.OPENGL_PROFILE, glfw.OPENGL_CORE_PROFILE)
        glfw.window_hint(glfw.RESIZABLE, False)
        height = glfw.get_video_mode(glfw.get_primary_monitor()).size.height
        unit = min(88, max(24, (height - 140) // 16))
        window = glfw.create_window(9 * unit, 16 * unit, "LOVE.ME", None, None)
        if not window:
            raise RuntimeError("OpenGL 3.3 required")
        glfw.make_context_current(window)
        glfw.swap_interval(1)
        ctx = gl.create_context()
        renderer = Renderer(ctx, *glfw.get_framebuffer_size(window))
        start = time.perf_counter()
        while not glfw.window_should_close(window):
            glfw.poll_events()
            if glfw.get_key(window, glfw.KEY_ESCAPE):
                break
            if glfw.get_key(window, glfw.KEY_SPACE):
                start = time.perf_counter()
            frame = renderer.render(time.perf_counter() - start, play=True)
            ctx.copy_framebuffer(ctx.screen, frame)
            glfw.swap_buffers(window)
    finally:
        glfw.terminate()


if __name__ == "__main__":
    if "--preview" in sys.argv:
        preview()
    else:
        render_video()
