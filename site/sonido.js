/* Salsa original hecha en el navegador, a 180 pulsos por minuto y pegada al tiempo de la fiesta:
   piano con montuno, bajo sincopado, clave 2-3, congas, cencerro, cajón peruano y metales. */
(() => {
  const $ = (s) => document.querySelector(s), F = window.Fiesta, raiz = document.documentElement
  if (!F) return
  const pausa = $('#pausa'), musica = $('#musica'), abrir = $('#abrir'), PASO = 1 / 6
  let ctx, sale, eco, ruido, suena = false, hecho = -1, avisados = new Set()
  const hz = (m) => 440 * 2 ** ((m - 69) / 12)
  function montar(c) {
    ctx = c; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 4; lim.release.value = .3; lim.connect(ctx.destination)
    sale = ctx.createGain(); sale.gain.value = .8; sale.connect(lim)
    // eco suave solo para piano y campanas
    eco = ctx.createGain(); eco.connect(sale); const d = ctx.createDelay(1), f = ctx.createBiquadFilter(), r = ctx.createGain(); d.delayTime.value = 1 / 3; f.type = 'lowpass'; f.frequency.value = 2200; r.gain.value = .2
    eco.connect(d); d.connect(f).connect(r); r.connect(d); r.connect(sale)
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const n = ruido.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
  }
  function crear() { montar(new AudioContext()); setInterval(agenda, 60) }
  function onda(tipo, f, c, sube, dura, vol, a = sale) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = f
    g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(vol, c + sube); g.gain.setTargetAtTime(0, c + sube, (dura - sube) / 4.5)
    o.connect(g).connect(a); o.start(c); o.stop(c + dura + .1)
  }
  const piano = (m, c, dura, v) => { const f = hz(m), d = dura + .22; onda('triangle', f, c, .004, d, v); onda('sine', f * 2, c, .003, d * .6, v * .4); onda('sine', f * 4, c, .002, .09, v * .16) }
  const campana = (m, c, v) => { const f = hz(m); onda('sine', f, c, .004, 1.2, v, eco); onda('sine', f * 2.76, c, .003, .4, v * .16, eco) }
  const bajo = (m, c, dura, v) => { onda('sine', hz(m), c, .012, dura, v); onda('triangle', hz(m), c, .008, dura * .7, v * .5); onda('sine', hz(m + 12), c, .006, .16, v * .3) }
  function metal(m, c, dura, v) {   // trompeta: el filtro se abre al soplar y la nota larga vibra un poco
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), fin = c + dura; f.type = 'lowpass'; f.Q.value = .8
    f.frequency.setValueAtTime(700, c); f.frequency.linearRampToValueAtTime(2900, c + .05); f.frequency.setTargetAtTime(1700, c + .05, .12)
    g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(v, c + .022); g.gain.setTargetAtTime(v * .72, c + .03, .08); g.gain.setTargetAtTime(0, Math.max(c + .06, fin - .03), .025)
    f.connect(g); g.connect(sale); g.connect(eco)
    const vib = dura > .4 && ctx.createOscillator(), h = vib && ctx.createGain(); if (vib) { vib.frequency.value = 5.6; h.gain.setValueAtTime(0, c + .18); h.gain.linearRampToValueAtTime(11, c + .4); vib.connect(h); vib.start(c); vib.stop(fin + .15) }
    for (const d of [-5, 5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; if (vib) h.connect(o.detune); o.connect(f); o.start(c); o.stop(fin + .15) }
  }
  function soplo(c, dura, vol, tipo, hz0, hz1 = hz0) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.setValueAtTime(hz0, c); f.frequency.exponentialRampToValueAtTime(hz1, c + dura)
    g.gain.setValueAtTime(vol, c); g.gain.exponentialRampToValueAtTime(.0001, c + dura); s.connect(f).connect(g).connect(sale); s.start(c, Math.random() * .8, dura + .05)
  }
  function cuero(c, f0, f1, dura, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, c); o.frequency.exponentialRampToValueAtTime(f1, c + .05); g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(v, c + .003); g.gain.exponentialRampToValueAtTime(.0001, c + dura); o.connect(g).connect(sale); o.start(c); o.stop(c + dura + .03) }
  const conga = { abierta: (c, v, f = 215) => { cuero(c, f * 1.25, f, .26, v); soplo(c, .025, v * .3, 'bandpass', 1400) }, seca: (c, v) => { cuero(c, 420, 330, .06, v * .5); soplo(c, .06, v * .9, 'bandpass', 2300) }, palma: (c, v) => cuero(c, 150, 120, .07, v * .5) }
  const cajon = { grave: (c, v) => { cuero(c, 115, 68, .2, v); soplo(c, .04, v * .25, 'lowpass', 700) }, agudo: (c, v) => { cuero(c, 260, 210, .05, v * .4); soplo(c, .085, v, 'bandpass', 3000, 1900) } }
  const clave = (c, v) => { onda('sine', 2350, c, .001, .07, v); onda('sine', 1180, c, .001, .04, v * .3) }
  const cencerro = (c, v) => { onda('triangle', 562, c, .002, .2, v); onda('triangle', 845, c, .002, .15, v * .7); onda('sine', 1690, c, .001, .05, v * .3) }
  const estallido = (c, v) => { soplo(c, 1.1, v, 'lowpass', 600, 60); soplo(c + .25, .6, v * .05, 'highpass', 4200, 6000) }

  // cada paso es una corchea y cada compás tiene 8. Acordes: [bajo, quinta, notas del piano]
  const Lam = [33, 40, [57, 60, 64]], Rem = [38, 33, [57, 62, 65]], Mi7 = [40, 35, [56, 62, 64]], Fa = [41, 36, [57, 60, 65]], Sol = [43, 38, [55, 59, 62]], Do = [36, 43, [55, 60, 64]]
  const ANTES = [Lam, Rem, Mi7, Mi7], ACORDES = [Lam, Rem, Mi7, Lam, Fa, Sol, Do, Mi7, Rem, Sol, Do, Fa, Rem, Mi7, Lam, Lam]
  // melodía de los metales: un renglón por compás, [paso, nota, largo]
  const TEMA = [
    [[2, 72, 1], [3, 74, 2], [5, 76, 3]], [[1, 77, 2], [3, 76, 2], [5, 74, 2], [7, 77, 3]], [[2, 76, 1], [3, 74, 2], [5, 71, 2], [7, 74, 2]], [[1, 72, 2], [3, 71, 1], [4, 69, 4]],
    [[2, 77, 1], [3, 79, 2], [5, 81, 3]], [[1, 79, 2], [3, 77, 2], [5, 74, 2], [7, 79, 3]], [[2, 76, 1], [3, 79, 2], [5, 76, 2], [7, 72, 2]], [[1, 71, 2], [3, 74, 2], [5, 76, 3]],
    [[0, 81, 1], [2, 81, 1], [3, 79, 2], [5, 77, 2]], [[1, 83, 2], [3, 81, 2], [5, 79, 2]], [[0, 79, 1], [2, 79, 1], [3, 76, 2], [5, 79, 2]], [[1, 81, 2], [3, 79, 2], [5, 77, 2]],
    [[0, 77, 1], [2, 77, 1], [3, 76, 2], [5, 74, 2], [7, 77, 2]], [[1, 76, 2], [3, 80, 2], [5, 83, 3]], [[0, 84, 1], [2, 83, 1], [3, 81, 2], [5, 76, 2], [7, 81, 1]], [[3, 81, 1], [4, 81, 2]]]
  const LARGO = 16 * 8, MELODIA = new Map(TEMA.flatMap((l, c) => l.map(([p, m, d]) => [c * 8 + p, [m, d]]))), cero = Math.round(F.CERO / PASO), cuenta = Math.round(F.CUENTA / PASO)
  const MONTUNO = { 0: 'o', 2: 1, 3: 'o', 5: 2, 7: 'o', 9: 1, 11: 'o', 13: 2, 15: 'o' }, CLAVE = [2, 4, 8, 11, 14]
  // segunda voz: la nota del acorde que queda justo debajo
  const segunda = (m, [, , ac]) => { for (let x = m - 3; x > m - 10; x--) if (ac.some((a) => (x - a) % 12 === 0)) return x; return m - 12 }
  function ritmo(j, c, f, [b, q5, ac], sig, lleno) {
    const q = j % 8, dos = j % 16, v = f * (.9 + Math.random() * .2)
    // congas: tumbao, con la tumbadora respondiendo en el segundo compás
    if (q === 0 || q === 4) conga.palma(c, .22 * v); if (q === 2) conga.seca(c, .15 * v); if (q > 5) conga.abierta(c, .27 * v); if (dos === 11) conga.abierta(c, .25 * v, 158)
    // cajón peruano
    if (q === 0 || q === 3) cajon.grave(c, (q ? .24 : .34) * f); if (q === 4) cajon.agudo(c, .15 * f); if (q === 6 || dos === 15) cajon.agudo(c, .07 * f)
    soplo(c, .035, (q % 2 ? .016 : .03) * f, 'highpass', 6500)   // maracas
    if (CLAVE.includes(dos)) clave(c, .055 * f)
    if (q === 3) bajo(q5, c, .42, .25 * f); if (q === 6) bajo(sig[0], c, .62, .30 * f)   // el bajo adelanta el acorde siguiente
    const n = MONTUNO[dos]; if (n !== undefined) { const x = (q === 7 ? sig : [b, q5, ac])[2], p = .062 * f; if (n === 'o') { piano(x[0], c, .12, p); piano(x[0] + 12, c, .12, p); piano(x[1] + 12, c, .12, p * .55) } else { piano(x[n], c, .12, p * .9); piano(x[n] + 12, c, .12, p * .9) } }
    if (lleno && q % 2 === 0) cencerro(c, q % 4 ? .030 : .062)
  }
  function paso(k, c) {
    const n = k - cero
    if (n < 0) {   // antes de la medianoche entran los instrumentos y la orquesta va subiendo
      const v = k + 10, comp = Math.floor(v / 8), sube = Math.max(0, (k - cuenta) / (cero - cuenta))   // +10: el compás cierra justo a las doce
      ritmo(v, c, Math.min(1, .5 + k / 90 + .2 * sube), ANTES[comp % 4], n >= -8 ? Lam : ANTES[(comp + 1) % 4], k >= cuenta + 30)
      const i = k - cuenta; if (i >= 0 && i % 6 === 0) { const m = [69, 69, 71, 71, 72, 72, 74, 74, 76, 80][i / 6]; campana(m + 12, c, .10); metal(m, c, .2, .05 + .03 * sube); metal(m - 12, c, .2, .05) }
      if (n >= -6) { cuero(c, 480 - n * 20, 400, .1, .12); soplo(c, .07, .10, 'bandpass', 2600); soplo(c + PASO / 2, .06, .07, 'bandpass', 2600) }   // redoble de timbal
      return
    }
    if (n === 0) { estallido(c, .45); for (const m of [57, 69, 76, 81]) metal(m, c, .5, .06) }
    const j = n % LARGO, comp = Math.floor(j / 8), ac = ACORDES[comp]
    ritmo(j, c, 1, ac, ACORDES[(comp + 1) % 16], comp > 7)
    const m = MELODIA.get(j); if (m) { const d = m[1] * PASO * .88; metal(m[0], c, d, .088); metal(segunda(m[0], ac), c, d, .055); if (comp > 7) metal(m[0] - 12, c, d, .045) }
  }
  // para medir la mezcla sin escucharla: devuelve el audio entre dos segundos
  window.Musica = { async medir(de, a) { const antes = [ctx, sale, eco, ruido], o = new OfflineAudioContext(1, 44100 * (a - de), 44100); montar(o); for (let k = Math.ceil(de / PASO); k * PASO < a; k++) paso(k, k * PASO - de); [ctx, sale, eco, ruido] = antes; return (await o.startRendering()).getChannelData(0) } }
  function agenda() {
    if (!suena || ctx.state !== 'running' || !F.corre || F.espera) return
    const t = F.t, tope = Math.floor((t + .22) / PASO); let k = Math.max(hecho + 1, Math.ceil(t / PASO))
    for (; k <= tope; k++) { paso(k, ctx.currentTime + Math.max(0, k * PASO - t)); hecho = k }
    for (const f of F.activos(t + .2)) if (!avisados.has(f.s) && f.t > t - .05 && f.t < t + .22) { avisados.add(f.s); if (Math.abs(f.t - F.CERO) > .6) estallido(ctx.currentTime + Math.max(0, f.t - t), f.propio ? .24 : .11) }
  }
  function tocar(si) {
    if (!ctx) crear()
    suena = si; hecho = -1; si ? ctx.resume() : ctx.suspend()
    musica.setAttribute('aria-pressed', si); musica.querySelector('span').textContent = si ? 'Quitar música' : 'Poner música'
  }
  const empezar = () => { raiz.classList.remove('portada'); hecho = -1; avisados = new Set(); F.empezar() }
  musica.onclick = () => tocar(!suena)
  pausa.onclick = () => F.seguir(!F.corre)
  $('#otra').onclick = () => { empezar(); pausa.focus({ preventScroll: true, focusVisible: false }) }
  abrir.onclick = () => { try { tocar(true) } catch { } empezar(); pausa.focus({ preventScroll: true, focusVisible: false }) }
  document.addEventListener('marcha', ({ detail }) => { pausa.setAttribute('aria-label', detail ? 'Pausar' : 'Seguir'); pausa.classList.toggle('parada', !detail); if (ctx && suena) { hecho = -1; detail ? ctx.resume() : ctx.suspend() } })
  document.addEventListener('visibilitychange', () => { if (ctx && suena) document.hidden ? ctx.suspend() : F.corre && ctx.resume() })
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !raiz.classList.contains('portada') && !e.target.closest('button')) { e.preventDefault(); pausa.click() } })

  // cuánto falta de verdad para el 2027, en la hora de quien mira
  const reloj = () => { const s = Math.floor((new Date(2027, 0, 1) - Date.now()) / 1000), d = (n) => String(n).padStart(2, '0'); $('#falta').textContent = s > 0 ? `Faltan ${s >= 86400 ? Math.floor(s / 86400) + ' días y ' : ''}${d(Math.floor(s / 3600) % 24)}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}` : 'Ya es 2027' }
  reloj(); setInterval(reloj, 1000)
  // si el navegador deja sonar, empieza sola; si no, la portada pide el toque
  const probar = () => { try { tocar(true) } catch { return empezar() } setTimeout(() => { if (ctx.state === 'running') empezar(); else { tocar(false); raiz.classList.add('portada'); abrir.focus({ preventScroll: true, focusVisible: false }) } }, 350) }
  if (raiz.classList.contains('lista')) probar(); else new MutationObserver((_, o) => { if (raiz.classList.contains('lista')) { o.disconnect(); probar() } }).observe(raiz, { attributeFilter: ['class'] })
})()
