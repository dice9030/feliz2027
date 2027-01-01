/* La fiesta: ciudad, reflectores, cuenta regresiva y fuegos artificiales que escriben el saludo.
   Todo depende solo del tiempo t (segundos), así que se puede ver cualquier instante con Fiesta.ver(t).
   Medidas: la altura de la pantalla es 1, x = 0 es el centro y el agua empieza en y = AGUA. */
(() => {
  const raiz = document.documentElement, lienzo = document.querySelector('#cielo')
  const q = new URLSearchParams(location.search), limpiar = (c) => [...(q.get(c) || '').replace(/[\p{Cc}\s]+/gu, ' ').trim()].slice(0, 40).join('')
  const nombre = limpiar('nombre'), de = limpiar('de') || 'Diego Celis Gotia', desea = / (y|e|&) /i.test(de) ? 'te lo desean' : 'te lo desea'
  document.title = `Feliz Año Nuevo 2027, ${desea} ${de}`
  document.querySelector('h1').textContent = `${nombre ? nombre + ', feliz' : 'Feliz'} Año Nuevo 2027. ${desea[0].toUpperCase() + desea.slice(1)} ${de}`
  if (nombre) document.querySelector('#invita').textContent = `${nombre}, ven a recibir el 2027`

  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false })
  if (!gl) { raiz.classList.add('sin-luces'); return }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
  const AGUA = .19, CUENTA = 7, CERO = 17, SALUDO = 23, FIN = 31, LETRA = "'Righteous', 'Trebuchet MS', sans-serif"
  const ORO = [1, .66, .2], BLANCO = [1, .93, .82], ROJO = [1, .16, .26], CIAN = [.14, .8, 1], ROSA = [1, .25, .68], VERDE = [.28, 1, .45], NARANJA = [1, .42, .1]
  const COLORES = [ORO, ROJO, CIAN, ROSA, VERDE, NARANJA]
  const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

  /* ---------- programas ---------- */
  const HASH = 'float az(float n){ return fract(sin(n*12.9898)*43758.5453); } float az2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }\n'
  const VF = `#version 300 es
  out vec2 u; void main(){ u = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(u*2.-1., 0., 1.); }`
  // cielo, reflectores y ciudad
  const F_CIELO = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform float uT, uAsp, uFiesta, uGolpe, uCero, uCierra, uCalma; uniform vec4 uLuz[6]; uniform vec3 uTono[6]; ${HASH}
  float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(az2(i),az2(i+vec2(1,0)),f.x), mix(az2(i+vec2(0,1)),az2(i+vec2(1,1)),f.x), f.y); }
  vec3 tinta(float n){ return n<.25 ? vec3(1.,.55,.16) : n<.5 ? vec3(1.,.2,.5) : n<.75 ? vec3(.1,.7,1.) : vec3(1.,.8,.5); }
  void main(){
    vec2 p = vec2((u.x-.5)*uAsp, u.y); float h = p.y - ${AGUA};
    if (h < -.004) { o = vec4(0.,0.,0.,1.); return; }
    // edificios, del más cercano al más lejano
    for (int k = 0; k < 3; k++) {
      float fk = float(k), an = .062 - fk*.012, cx = p.x/an + fk*17.3 + 200., id = floor(cx), f = fract(cx), r = az(id + fk*71.);
      float alto = (.030 + fk*.024) + r*r*(.062 + fk*.018), m = .04 + .10*az(id*3.1), lado = min(f, 1.-f);
      if (r > .55 && h > alto*.8) m += .14;                                     // remate escalonado
      if (lado > m && h < alto) {
        vec3 c = mix(vec3(.010,.016,.026), vec3(.030,.040,.060), fk*.5) * (1. + .6*(1.-h/alto));
        vec2 g = vec2(f*an, h)/vec2(.0062, .0088) , ce = floor(g), v = abs(fract(g)-.5); float n = az2(ce + id*7.7 + fk*31.);
        float ven = step(v.x,.30)*step(v.y,.28)*step(m+.03, lado);
        float enc = step(1. - .55*uFiesta, n)*(.55+.45*az(n*91.));
        float nivel = (.25 + .75*abs(sin(uT*3.1416 + id*1.7))*(.55+.45*uGolpe))*alto;   // las fachadas bailan como un ecualizador
        float baila = step(.45, az(id*5.3+fk))*step(h, nivel)*smoothstep(.55, 1., uFiesta);
        c += ven*(vec3(1.,.66,.32)*enc*.5*(1.-baila) + tinta(az(id*9.1+fk*3.))*baila*(.35+.5*uGolpe))*(1.-fk*.22);
        c += tinta(az(id*9.1+fk*3.))*smoothstep(.006,.0,abs(h-alto+.003))*.5*uFiesta*step(.5,r);
        o = vec4(c, 1.); return;
      }
      if (r > .78 && abs(f-.5) < .035 && h < alto + .035) { o = vec4(vec3(.02,.025,.035) + vec3(1.,.1,.1)*smoothstep(.004,.0,abs(h-alto-.033))*(.5+.5*sin(uT*3.+id))*1.5, 1.); return; }
    }
    vec3 c = mix(vec3(.020,.042,.060), vec3(.004,.008,.018), smoothstep(0., .62, h));
    c += vec3(.34,.13,.05)*exp(-h*8.)*(.35+.65*uFiesta);
    vec2 g = u*vec2(uAsp,1.)*46., i = floor(g); float s = az2(i);
    if (s > .9) c += vec3(.7,.82,1.)*.5*smoothstep(.07,.0,length(fract(g)-.2-.6*vec2(az(s*7.),az(s*13.))))*(.6+.4*sin(uT*2.+s*300.))*smoothstep(.12,.4,h);
    // reflectores de la fiesta
    float hu = .55 + .45*ruido(p*vec2(5.,7.) + vec2(uT*.12, -uT*.05));
    for (int k = 0; k < 8; k++) {
      float fk = float(k), x0 = (fk-3.5)/8.*uAsp*1.02, an = mix(.55*sin(uT*(.5+.13*fk)+fk*2.1), -x0*1.25, uCierra) ;
      vec2 d = p - vec2(x0, ${AGUA}+.02); float a = atan(d.x, d.y) - an, l = length(d);
      float haz = exp(-abs(a)*mix(70.,34.,l))*exp(-l*1.5)*step(0., d.y);
      c += tinta(fract(fk*.37+.05))*haz*.85*(1.-.6*uCalma)*uFiesta*(.6+.5*uGolpe)*hu;
    }
    // humo encendido por cada estallido
    for (int k = 0; k < 6; k++) { float d = length(p - uLuz[k].xy); c += uTono[k]*uLuz[k].z*(.16*exp(-d*3.2) + .22*exp(-d*9.)*hu); }
    c += vec3(1.,.82,.55)*uCero*(.5 + .7*exp(-length(p-vec2(0.,.6))*2.5));
    o = vec4(c, 1.); }`
  // un estallido: cada chispa se dibuja varias veces hacia atrás en el tiempo para dejar su estela
  const V_FUEGO = `#version 300 es
  uniform float uD, uAsp, uPx; uniform vec2 uO; uniform vec3 uC1, uC2, uK; out vec3 c; ${HASH}
  const float N = 170.;
  void main(){
    float id = float(gl_VertexID), i = float(gl_InstanceID), h = az(id + uK.z), h2 = az(id*1.7 + uK.z + 5.), tipo = uK.x; vec2 p; float b = 0.; vec3 col = uC1;
    gl_PointSize = 1.; gl_Position = vec4(9.);  c = vec3(0.);
    if (uD < 0.) {
      if (id > 4.5) return; float s = (uD + .9 - i*.018 - id*.1)/.9; if (s < 0.) return;
      p = mix(vec2(uO.x*.82, ${AGUA}), uO, 1.-(1.-s)*(1.-s)) + vec2(.0025*sin(s*40.+id), 0.); b = .55*pow(.84, i + id*2.)*(1.-.6*s); col = vec3(1.,.72,.4); gl_PointSize = uPx*3.2;
    } else {
      float t = max(0., uD - i*(tipo > 1.5 && tipo < 2.5 ? .055 : .032)), z = 1.-2.*(id+.5)/N, a = id*2.39996 + uK.z, q = sqrt(1.-z*z); vec3 d = vec3(q*cos(a), z, q*sin(a));
      if (tipo > .5 && tipo < 1.5) { float g = id/N*6.2832, w = uK.z; if (h2 > .45) { d = vec3(cos(g), sin(g)*.34, sin(g)); d.xy = mat2(cos(w),-sin(w),sin(w),cos(w))*d.xy; d *= 1.15; } else d *= .55; }
      if (tipo > 2.5) { float g = floor(h*9.)/9.*6.2832 + uK.z; d = vec3(cos(g), sin(g), 0.)*(.35+.75*h2) + .05*d; }   // palmera
      float willow = tipo > 1.5 && tipo < 2.5 ? 1. : 0., v = mix(.9 + .2*h, .45 + .65*h, willow), vida = mix(2.1, 3.5, willow);
      p = uO + uK.y*v*d.xy*(1.-exp(-2.4*t)); p.y -= mix(.030, .050, willow)*t*t;
      b = (1. - smoothstep(vida*.35, vida, t + h*.5))*pow(.83, i)*(.6+.4*d.z);
      b *= 1. + 3.*exp(-t*7.); b *= mix(1., step(.5, fract(h*17. + uD*9.))*1.6, smoothstep(vida*.4, vida*.6, t));
      col = mix(vec3(1.,.95,.85), h2 > .5 ? uC1 : uC2, smoothstep(.02, .35, t)); gl_PointSize = uPx*mix(4.6, 2.2, i/12.);
    }
    if (p.y < ${AGUA}) return;
    c = col*b*.9; gl_Position = vec4(p.x/uAsp*2., p.y*2.-1., 0., 1.); }`
  // letras hechas de chispas: nacen de un estallido, quedan encendidas y al final caen
  const V_TEXTO = `#version 300 es
  layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; layout(location=2) in vec3 aT;
  uniform float uT, uAsp, uPx, uGolpe; out vec3 c; ${HASH}
  void main(){
    float i = float(gl_InstanceID), h = aC.a, t = uT - i*.022 - h*.05 - aT.x, m = uT - i*.03 - aT.y - h*.12; vec2 p; float b; vec3 col = aC.rgb;
    c = vec3(0.); gl_Position = vec4(9.); gl_PointSize = 1.;
    if (t < 0.) {
      if (aT.z < .5) return; float s = (t + .75)/.75 - h*.22; if (s < 0.) return;
      p = mix(vec2(aP.z*.85, ${AGUA}), aP.zw, 1.-(1.-s)*(1.-s)); p.x += (h-.5)*.004; b = .05; col = vec3(1.,.7,.35);
    } else {
      float e = 1.-exp(-5.5*t); p = mix(aP.zw, aP.xy, e) + (aP.xy-aP.zw)*.35*sin(min(t*4.5, 3.1416))*(1.-e*.6)*h;
      p += .0011*vec2(sin(uT*2.1+h*50.), cos(uT*1.7+h*90.));
      b = .46*(1. + 2.2*exp(-t*4.)) * (.78 + .22*sin(uT*(2.+5.*h)+h*60.)) * (1.+.25*uGolpe);
      if (h > .93) b *= 1. + 2.*max(0., sin(uT*3.+h*900.));
      col = mix(vec3(1.,.93,.8), aC.rgb, smoothstep(.05,.6,t));
      if (m > 0.) { float a = az(h*77.+aP.x)*6.2832; p += vec2(cos(a), sin(a))*.16*az(h*31.)*(1.-exp(-3.*m)); p.y -= .16*m*m; b *= exp(-m*2.3); }
    }
    if (p.y < ${AGUA} || b < .004) return;
    c = col*b*pow(.74, i); gl_Position = vec4(p.x/uAsp*2., p.y*2.-1., 0., 1.); gl_PointSize = uPx*aP_TAM; }`.replace('aP_TAM', '(5. - .5*i)')
  const F_PUNTO = `#version 300 es
  precision mediump float; in vec3 c; out vec4 o; void main(){ float r = length(gl_PointCoord*2.-1.); if (r > 1.) discard; o = vec4(c*(exp(-r*r*3.)*(1.-r*r))*1.5, 1.); }`
  // imagen final: resplandor, reflejo en el agua y exposición
  const F_FINAL = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform sampler2D uS; uniform float uT, uAsp;
  vec3 luz(vec2 v, float n){ return textureLod(uS, v, n).rgb; }
  void main(){
    vec3 c; float a = ${AGUA};
    if (u.y >= a) c = luz(u, 0.) + luz(u, 2.5)*.30 + luz(u, 4.)*.28 + luz(u, 5.5)*.25;
    else {
      float d = (a-u.y)/a, y = a + .004 + (a-u.y)*2.9, k = d*.9+.1;
      vec2 v = vec2(u.x + (sin(u.y*520./(1.+d*2.)+uT*1.9)*.5 + sin(u.y*210.+u.x*26.*uAsp-uT*1.3))*.0060*k/uAsp, y + sin(u.y*330.+u.x*9.+uT*2.3)*.010*k);
      c = luz(v, 1.+d*1.5)*.42 + luz(v, 4.)*.34 + luz(vec2(v.x, y), 5.5)*.22; c *= mix(vec3(.80,.92,1.), vec3(.5,.62,.72), d);
      c += vec3(.004,.010,.014);
    }
    c = 1. - exp(-c*1.35); o = vec4(pow(c, vec3(.94)) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5)-.5)/220., 1.); }`
  const V_PAPEL = `#version 300 es
  uniform float uD, uAsp, uPx; out vec4 c; out vec2 g; ${HASH}
  void main(){ float i = float(gl_VertexID), r = az(i), r2 = az(i*1.9+3.), r3 = az(i*.7+8.), v = .10+.09*r2, t = uD - r3*5.; gl_PointSize = 1.; gl_Position = vec4(9.); if (t < 0.) return;
    float y = 1.06 - mod(t*v, 1.15), x = (r-.5)*uAsp*1.05 + .03*sin(t*1.6+r2*30.); if (t*v > 1.15 && r3 > .35) return;
    g = vec2(t*(2.+3.*r)+r*9., cos(t*(3.+4.*r2)+r2*9.)); int k = int(r3*40.)%5; c = vec4(k==0?vec3(1.,.74,.25):k==1?vec3(1.,.22,.35):k==2?vec3(.2,.8,1.):k==3?vec3(1.,.9,.75):vec3(1.,.35,.7), .9*smoothstep(${AGUA}-.05,${AGUA}+.15,y));
    gl_Position = vec4(x/uAsp*2., y*2.-1., 0., 1.); gl_PointSize = uPx*(7.+8.*r2); }`
  const F_PAPEL = `#version 300 es
  precision mediump float; in vec4 c; in vec2 g; out vec4 o; void main(){ vec2 p = gl_PointCoord*2.-1.; p = mat2(cos(g.x),-sin(g.x),sin(g.x),cos(g.x))*p; if (abs(p.x) > .75*abs(g.y)+.06 || abs(p.y) > .5) discard; o = vec4(c.rgb*(.45+.55*abs(g.y)), c.a); }`

  const programa = (v, f) => {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    return new Proxy({ p }, { get: (o, k) => k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k)) })
  }
  const P = { cielo: programa(VF, F_CIELO), fuego: programa(V_FUEGO, F_PUNTO), texto: programa(V_TEXTO, F_PUNTO), final: programa(VF, F_FINAL), papel: programa(V_PAPEL, F_PAPEL) }
  const vacio = gl.createVertexArray(), flota = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  const tela = gl.createTexture(), marco = gl.createFramebuffer()

  /* ---------- letras ---------- */
  let asp = 1, textos = []
  // lineas: [texto, tamaño relativo, color]; caja: centro y, ancho y alto máximos
  function escribir(lineas, { y, w, h, n, nace, muere, sube, orden = 0 }) {
    const E = 1000, W = Math.ceil(w * E), H = Math.ceil(h * E), c = document.createElement('canvas'); c.width = W; c.height = H
    const x = c.getContext('2d', { willReadFrequently: true }), aire = .98
    const suma = lineas.reduce((s, l) => s + l[1] * aire, 0); let S = H / suma
    for (const [t, r] of lineas) { x.font = `100px ${LETRA}`; S = Math.min(S, W * .98 / (x.measureText(t).width / 100 * r)) }
    const letras = []; let alto = (H - S * suma) / 2; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'
    lineas.forEach(([t, r, col, antes = 0], k) => {
      const px = S * r; x.font = `${px}px ${LETRA}`; const x0 = (W - x.measureText(t).width) / 2, base = alto + px * .80; let va = ''; alto += px * aire
      for (const g of t) { const a = x0 + x.measureText(va).width; va += g; const b = x0 + x.measureText(va).width; if (g !== ' ') { x.fillText(g, a, base); letras.push({ a, b, y0: base - px * .95, y1: base + px * .25, cx: (a + b) / 2, cy: base - px * .36, col, nace: nace + antes + (orden ? (a / W) * orden : 0) }) } }
    })
    const d = x.getImageData(0, 0, W, H).data, en = (u, v) => u >= 0 && v >= 0 && u < W && v < H && d[(v * W + u) * 4 + 3] > 127
    let area = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 127) area++
    const paso = Math.max(3, Math.sqrt(area / n)), cel = new Map(), pts = [], lejos = (u, v, r) => { const a = Math.floor(u / paso), b = Math.floor(v / paso); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cel.get((b + j) * 4096 + a + i) || []) if ((o[0] - u) ** 2 + (o[1] - v) ** 2 < r * r) return false; return true }
    const pon = (u, v) => { const k = Math.floor(v / paso) * 4096 + Math.floor(u / paso); (cel.get(k) || cel.set(k, []).get(k)).push([u, v]); pts.push([u, v]) }
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (en(u, v) && !(en(u - 2, v) && en(u + 2, v) && en(u, v - 2) && en(u, v + 2)) && lejos(u, v, paso * .82)) pon(u, v)   // contorno
    for (let v = 1; v < H; v += 2) for (let u = 1; u < W; u += 2) if (en(u, v) && lejos(u, v, paso * .95)) pon(u, v)
    const f = new Float32Array(pts.length * 11), r = azar(7)
    pts.forEach(([u, v], i) => {
      const l = letras.find((l) => u >= l.a - 2 && u <= l.b + 2 && v >= l.y0 && v <= l.y1) || letras[0]
      f.set([(u - W / 2) / E, y + (H / 2 - v) / E, (l.cx - W / 2) / E, y + (H / 2 - l.cy) / E, ...l.col, r(), l.nace, muere, sube ? 1 : 0], i * 11)
    })
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
    [[4, 0], [4, 16], [3, 32]].forEach(([t, o], k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, t, gl.FLOAT, false, 44, o) })
    textos.push({ vao, buf, n: pts.length, desde: nace - 1, hasta: muere + 2.6 })
  }
  function preparar() {
    for (const t of textos) { gl.deleteVertexArray(t.vao); gl.deleteBuffer(t.buf) } textos = []
    const w = Math.min(asp * .93, 1.62), v = asp < .95, y = .66
    escribir([['Adiós', .5, CIAN], ['2026', 1, BLANCO]], { y, w: Math.min(w, 1.1), h: .5, n: 3000, nace: 1.6, muere: CUENTA - .35, sube: true })
    for (let k = 10; k > 0; k--) { const t = CUENTA + 10 - k; escribir([[String(k), 1, COLORES[k % 6]]], { y, w: Math.min(w, .9), h: .52, n: 1900, nace: t, muere: t + .78 }) }
    escribir([['2027', 1, ORO]], { y, w, h: .56, n: 4200, nace: CERO, muere: SALUDO - .9 })
    const trozos = de.split(' '), corte = v && trozos.length > 1 && de.length > 9 ? trozos.slice(1).reduce((m, _, i) => { const a = trozos.slice(0, i + 1).join(' '), b = trozos.slice(i + 1).join(' '), l = Math.max(a.length, b.length); return !m || l < m[0] ? [l, a, b] : m }, null) : null
    const firma = corte ? [[corte[1], .82, ROSA, 3.2], [corte[2], .82, ROSA, 3.5]] : [[de, v ? .9 : .80, ROSA, 3.2]]
    const saludo = v ? [...(nombre ? [[nombre, .7, CIAN]] : []), ['Feliz', 1, ORO], ['Año Nuevo', .95, ORO, .4], ['2027', 1.45, BLANCO, 1], [desea, .5, CIAN, 2.4], ...firma]
      : [...(nombre ? [[nombre, .62, CIAN]] : []), ['Feliz Año Nuevo', 1, ORO, .2], ['2027', 1.3, BLANCO, 1], [desea, .46, CIAN, 2.4], ...firma]
    escribir(saludo, { y: v ? .675 : .682, w, h: v ? .58 : .585, n: 8200, nace: SALUDO, muere: 1e6, sube: true, orden: .7 })
  }

  /* ---------- programa de fuegos ---------- */
  const fuegos = []
  { const r = azar(2027), lanza = (t, x, y, R, tipo = Math.floor(r() * 4)) => { const a = COLORES[Math.floor(r() * 6)], b = COLORES[Math.floor(r() * 6)]; fuegos.push({ t, x, y, R, tipo, c1: tipo === 2 ? ORO : a, c2: tipo === 2 ? BLANCO : b, s: r() * 50 }) }
    for (const [t, x, y] of [[2.6, -.72, .6], [4.2, .75, .68], [5.6, -.8, .72]]) lanza(t, x, y, .12)
    for (let k = 1; k < 10; k += 1.5) lanza(CUENTA + k, (k % 2 > .9 ? 1 : -1) * (.72 + r() * .15), .5 + r() * .25, .10 + k * .006)
    for (let k = 0; k < 7; k++) lanza(CERO + .05 + k * .07, (k - 3) / 3 * .86, .5 + .3 * Math.abs(Math.sin(k * 2.1)), .22)
    for (let t = CERO + .8; t < SALUDO - .6; t += .36) lanza(t, (r() * 2 - 1) * .95, .42 + r() * .46, .15 + r() * .13)
    for (let t = SALUDO + 1; t < FIN; t += .9) lanza(t, (r() < .5 ? -1 : 1) * (.72 + r() * .25), .4 + r() * .46, .13 + r() * .06) }
  // después del saludo la fiesta sigue: un ciclo que se repite
  const cicloDe = (k) => { const r = azar(900 + k); return { t: FIN + k * .85 + r() * .3, x: (r() < .5 ? -1 : 1) * (.7 + r() * .28), y: .36 + r() * .52, R: .12 + r() * .08, tipo: Math.floor(r() * 4), c1: COLORES[Math.floor(r() * 6)], c2: COLORES[Math.floor(r() * 6)], s: r() * 50 } }
  const propios = []   // los que lanza la persona
  const activos = (t) => {
    const s = fuegos.filter((f) => t > f.t - .9 && t < f.t + 4), k0 = Math.max(0, Math.floor((t - FIN - 4) / .85)); for (let k = k0; k < k0 + 8; k++) { const f = cicloDe(k); if (t > f.t - .9 && t < f.t + 4) s.push(f) }
    return s.concat(propios.filter((f) => t > f.t - .9 && t < f.t + 4))
  }

  /* ---------- dibujo ---------- */
  let calidad = Math.min(devicePixelRatio || 1, 1.5), t = 0, reloj = 0, antes = 0, corre = true, espera = true, listo = false
  let lentos = 0, cuadros = 0, previo = 0, ajusta = true, tw = 0, th = 0
  const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  function tamano() {
    const w = Math.round(lienzo.clientWidth * calidad), h = Math.round(lienzo.clientHeight * calidad); if (!w || !h) return false
    if (w !== tw || h !== th) {
      lienzo.width = tw = w; lienzo.height = th = h; gl.bindTexture(gl.TEXTURE_2D, tela)
      gl.texImage2D(gl.TEXTURE_2D, 0, flota ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, flota ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, marco); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tela, 0)
      if (Math.abs(w / h - asp) > .01) { asp = w / h; if (listo) preparar() }
    }
    return true
  }
  function dibujar() {
    if (!tamano()) return
    const px = th / 810, golpe = quieto ? .3 : Math.exp(-((t + 1) * 1.5 % 1) * 3.5), fiesta = espera ? .35 : .35 + .35 * suave(0, 6, t) + .3 * suave(CUENTA, CERO, t)
    const fs = activos(t), L = new Float32Array(24), C = new Float32Array(18), mitad = Math.min(asp / 2 / .98, .98)
    fs.filter((f) => t > f.t).sort((a, b) => b.t - a.t).slice(0, 6).forEach((f, i) => { L.set([f.x * (f.propio ? 1 : mitad), f.y, Math.exp(-(t - f.t) * 1.9) * (1 + 1.5 * Math.exp(-(t - f.t) * 9)), 0], i * 4); C.set(f.c1, i * 3) })
    gl.bindFramebuffer(gl.FRAMEBUFFER, marco); gl.viewport(0, 0, tw, th); gl.disable(gl.BLEND); gl.bindVertexArray(vacio)
    let p = P.cielo; gl.useProgram(p.p); gl.uniform1f(p.uT, quieto ? 0 : reloj); gl.uniform1f(p.uAsp, asp); gl.uniform1f(p.uFiesta, fiesta); gl.uniform1f(p.uGolpe, golpe)
    gl.uniform1f(p.uCero, quieto || t < CERO ? 0 : Math.exp(-(t - CERO) * 4.5) * .8); gl.uniform1f(p.uCierra, suave(CUENTA + 4, CERO - .5, t) * (1 - suave(CERO, CERO + .8, t)))
    gl.uniform1f(p.uCalma, espera ? 0 : suave(SALUDO - 1, SALUDO + 1, t)); gl.uniform4fv(p['uLuz[0]'], L); gl.uniform3fv(p['uTono[0]'], C); gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
    p = P.fuego; gl.useProgram(p.p); gl.uniform1f(p.uAsp, asp); gl.uniform1f(p.uPx, px)
    for (const f of fs) { gl.uniform1f(p.uD, t - f.t); gl.uniform2f(p.uO, f.x * (f.propio ? 1 : mitad), f.y); gl.uniform3f(p.uC1, ...f.c1); gl.uniform3f(p.uC2, ...f.c2); gl.uniform3f(p.uK, f.tipo, f.R * (asp < .95 ? .8 : 1), f.s); gl.drawArraysInstanced(gl.POINTS, 0, 170, 12) }
    p = P.texto; gl.useProgram(p.p); gl.uniform1f(p.uT, t); gl.uniform1f(p.uAsp, asp); gl.uniform1f(p.uPx, px * (asp < .95 ? .72 : 1)); gl.uniform1f(p.uGolpe, golpe)
    if (!espera) for (const x of textos) if (t > x.desde && t < x.hasta) { gl.bindVertexArray(x.vao); gl.drawArraysInstanced(gl.POINTS, 0, x.n, 5) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, tela); gl.generateMipmap(gl.TEXTURE_2D); gl.bindVertexArray(vacio)
    p = P.final; gl.useProgram(p.p); gl.uniform1f(p.uT, quieto ? 0 : reloj); gl.uniform1f(p.uAsp, asp); gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (t > CERO && !quieto) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); p = P.papel; gl.useProgram(p.p); gl.uniform1f(p.uD, t - CERO); gl.uniform1f(p.uAsp, asp); gl.uniform1f(p.uPx, px); gl.drawArrays(gl.POINTS, 0, asp < .95 ? 110 : 220) }
    raiz.classList.toggle('final', t >= FIN - 2)
  }
  function cuadro(ahora) {
    const d = Math.min(.1, (ahora - antes) / 1000); antes = ahora
    if (corre) {
      reloj += d; if (!espera) t += d; dibujar()
      // si el equipo va justo, baja la resolución; si eso no lo acelera, la devuelve y no insiste
      if (ajusta && d < .1) { lentos += d; if (++cuadros === 60) { const ms = lentos / 60; lentos = cuadros = 0; if (previo && ms > previo * .88) { calidad /= .8; ajusta = false } else if (ms > .025 && calidad > .65) { previo = ms; calidad *= .8 } else previo = 0 } }
    }
    requestAnimationFrame(cuadro)
  }

  // tocar o arrastrar lanza fuegos
  let ultimo = 0
  const lanzar = (e) => {
    if (espera || !corre || performance.now() - ultimo < 170) return; ultimo = performance.now()
    const y = 1 - e.clientY / innerHeight; if (y < AGUA + .05) return
    const f = { propio: true, t: t + .55, x: (e.clientX / innerWidth - .5) * asp, y, R: .15 + Math.random() * .07, tipo: Math.floor(Math.random() * 4), c1: COLORES[Math.floor(Math.random() * 6)], c2: COLORES[Math.floor(Math.random() * 6)], s: Math.random() * 50 }
    propios.push(f); if (propios.length > 14) propios.shift(); if (t > FIN) raiz.classList.add('tocado'); document.dispatchEvent(new CustomEvent('estallido', { detail: f }))
  }
  lienzo.addEventListener('pointerdown', lanzar); lienzo.addEventListener('pointermove', (e) => { if (e.buttons) lanzar(e) })
  lienzo.addEventListener('webglcontextlost', () => raiz.classList.add('sin-luces'))
  addEventListener('resize', () => { if (!corre) dibujar() })

  window.Fiesta = {
    CUENTA, CERO, SALUDO, FIN, activos,
    empezar() { espera = false; t = 0; propios.length = 0; raiz.classList.remove('tocado'); this.seguir(true) },
    seguir(si) { corre = si; document.dispatchEvent(new CustomEvent('marcha', { detail: si })) },
    ver(seg) { espera = false; this.seguir(false); t = seg; reloj = seg; dibujar() },
    get t() { return t }, get corre() { return corre }, get espera() { return espera }, get estado() { return { t, calidad, ajusta, espera } }
  }
  const letra = Promise.race([document.fonts.load("100px 'Righteous'", 'Feliz Año Nuevo 0123456789' + de + nombre), new Promise((r) => setTimeout(r, 3500))]).catch(() => { })
  letra.then(() => { listo = true; asp = 0; tamano(); raiz.classList.add('lista'); requestAnimationFrame((a) => { antes = a; cuadro(a) }) })
})()
