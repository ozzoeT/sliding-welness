// Vetro cannettato della porta, riportato dal prototipo (const FS).
// Uniform: r risoluzione, t tempo, o apertura 0..1, q densità pixel,
// a/b cielo, u sole, e mare, g vetro, d telaio.

export const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

export const FRAGMENT = `precision highp float;uniform vec2 r;uniform float t,o,q;uniform vec3 a,b,u,e,g,d;
float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 view(vec2 p){float z=.667;vec3 c=mix(a,b,smoothstep(0.,z,p.y));float l=length(vec2(p.x,p.y-.556));c+=u*.22*exp(-max(l-.23,0.)*8.);c=mix(c,u,smoothstep(.233,.227,l));
if(p.y>z){float y=(p.y-z)/(1.-z),w=.2+.12*y;c=mix(mix(e,b,.28),e*.8,y);float k=sin(y*52.-y*y*14.-t*1.1+sin(p.x*7.+t*.5)*.9);c=mix(c,u,smoothstep(-.1,.9,k)*smoothstep(w,w*.35,abs(p.x+.012*sin(p.y*50.+t)))*.7*(1.-y*.55));}return c;}
void main(){vec2 f=gl_FragCoord.xy/r;f.y=1.-f.y;float A=r.x/r.y,m=min(f.x,1.-f.x),k=f.x<.5?1.:-1.,x=(m+o*.47)/.5;vec2 p=vec2((f.x-.5)*A,f.y);vec3 c;
if(x>1.){c=view(p);c*=1.-.28*exp(-(x-1.)*26.);}
else{float w=7.*q/(r.x*.5),v=7.*q/r.y,R=13.,i=fract(x*R)-.5,n=i*2.;c=vec3(0.);for(int j=0;j<7;j++){float s=(float(j)-3.)/3.;c+=view(vec2(p.x+k*(i*.34+s*.035)*A*.5,p.y+s*.012));}c/=7.;c=mix(c,g,.34);
c*=1.-.3*smoothstep(.55,1.,abs(n));c+=.2*pow(max(0.,1.-abs(n+.45)*2.6),2.);c+=.05*(1.-f.y);
if(x>1.-w||x<w||f.y<v||f.y>1.-v)c=d*(1.+.25*smoothstep(1.-w*.35,1.,x));
if(x>1.-w*1.9&&x<1.-w*1.35&&f.y>.4&&f.y<.62)c=u;}
c+=(N(gl_FragCoord.xy)-.5)*.03;gl_FragColor=vec4(c,1.);}`

/** Colori presi dalle variabili CSS dello stile attivo. */
export const COLORI = { a: '--sky1', b: '--sky2', u: '--sun', e: '--sea', g: '--glass', d: '--deep' } as const

export interface Vetro {
  gl: WebGLRenderingContext
  loc: Record<string, WebGLUniformLocation | null>
}

export function creaVetro(canvas: HTMLCanvasElement): Vetro | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null
  const prog = gl.createProgram()
  if (!prog) return null
  for (const [tipo, src] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const sh = gl.createShader(tipo)
    if (!sh) return null
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    gl.attachShader(prog, sh)
  }
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const loc: Vetro['loc'] = {}
  for (const n of 'rtoqabuegd') loc[n] = gl.getUniformLocation(prog, n)
  return { gl, loc }
}

function rgb(hex: string): [number, number, number] {
  let x = hex.trim().replace('#', '')
  if (x.length === 3) x = [...x].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255) as [number, number, number]
}

export function impostaColori(v: Vetro, stile: CSSStyleDeclaration) {
  for (const [n, varCss] of Object.entries(COLORI)) v.gl.uniform3fv(v.loc[n], rgb(stile.getPropertyValue(varCss)))
}

export function disegna(v: Vetro, canvas: HTMLCanvasElement, apertura: number, tempo: number) {
  const q = Math.min(devicePixelRatio || 1, 2)
  const w = Math.round(canvas.clientWidth * q)
  const h = Math.round(canvas.clientHeight * q)
  if (!w || !h) return
  const { gl, loc } = v
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
  }
  gl.uniform2f(loc.r, w, h)
  gl.uniform1f(loc.t, tempo)
  gl.uniform1f(loc.o, apertura)
  gl.uniform1f(loc.q, q)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}
