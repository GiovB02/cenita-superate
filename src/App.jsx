import { useEffect, useRef, useState } from 'react'
import { EVENTO, PROGRAMA } from './config.js'

const toGCalDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

const googleCalendarUrl = () => {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${EVENTO.titulo} · ${EVENTO.subtitulo}`,
    dates: `${toGCalDate(EVENTO.inicio)}/${toGCalDate(EVENTO.fin)}`,
    details: EVENTO.descripcionCalendario,
    location: EVENTO.lugarCalendario,
    ctz: 'America/El_Salvador',
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

/* ---------- Revelado al hacer scroll ---------- */
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setVisible(true), io.disconnect()),
      { threshold: 0.15 }
    )
    ref.current && io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

/* ---------- Sobre de entrada ---------- */
function Sobre({ onOpen }) {
  const [abriendo, setAbriendo] = useState(false)
  const abrir = () => {
    setAbriendo(true)
    setTimeout(onOpen, 1100)
  }
  return (
    <div className={`sobre-overlay ${abriendo ? 'saliendo' : ''}`}>
      <p className="kicker">tienes una invitación</p>
      <h1 className="sobre-titulo">Algo rico se está cocinando</h1>
      <button className={`sobre ${abriendo ? 'abierto' : ''}`} onClick={abrir} aria-label="Abrir la invitación">
        <span className="sobre-tapa" />
        <span className="sobre-carta">
          <span className="carta-mini">Cenita<br />Supérate</span>
        </span>
        <span className="sobre-frente" />
        <span className="sello">S·E</span>
      </button>
      <p className="hint">toca el sello para abrir</p>
    </div>
  )
}

/* ---------- Cuenta regresiva ---------- */
function useCuenta(objetivo) {
  const calc = () => Math.max(0, new Date(objetivo) - new Date())
  const [ms, setMs] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setMs(calc()), 1000)
    return () => clearInterval(id)
  }, [])
  const s = Math.floor(ms / 1000)
  return { dias: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), min: Math.floor((s % 3600) / 60), seg: s % 60, listo: ms === 0 }
}

function Cuenta() {
  const t = useCuenta(EVENTO.inicio)
  const pad = (n) => String(n).padStart(2, '0')
  if (t.listo) return <p className="cuenta-lista">¡Es hoy! 🎉</p>
  return (
    <div className="cuenta">
      {[['días', t.dias], ['horas', t.horas], ['min', t.min], ['seg', t.seg]].map(([l, v]) => (
        <div className="cuenta-celda" key={l}>
          <span className="cuenta-num" key={v}>{pad(v)}</span>
          <span className="cuenta-label">{l}</span>
        </div>
      ))}
    </div>
  )
}

/* ---------- Calendario de diciembre ---------- */
function MesDiciembre() {
  // 1 de diciembre de 2026 es martes → offset 1 (semana inicia lunes)
  const offset = 1
  const dias = Array.from({ length: 31 }, (_, i) => i + 1)
  const etiquetas = { 24: '🎄', 25: '🎁', 26: '🍽️' }
  return (
    <div className="mes">
      <div className="mes-head">diciembre 2026</div>
      <div className="mes-grid">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="mes-dow">{d}</span>)}
        {Array.from({ length: offset }).map((_, i) => <span key={`x${i}`} />)}
        {dias.map((d) => (
          <span key={d} className={`mes-dia ${d === 26 ? 'es-el-dia' : ''} ${etiquetas[d] && d !== 26 ? 'festivo' : ''}`}>
            {d}
            {etiquetas[d] && <small>{etiquetas[d]}</small>}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- Confeti ---------- */
function lanzarConfeti() {
  const colores = ['#5ec2e8', '#a7e0f5', '#5fc79a', '#b8ecd2', '#ffffff']
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('span')
    c.className = 'confeti'
    c.style.left = Math.random() * 100 + 'vw'
    c.style.background = colores[i % colores.length]
    c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'
    c.style.animationDelay = Math.random() * 0.4 + 's'
    c.style.transform = `rotate(${Math.random() * 360}deg)`
    document.body.appendChild(c)
    setTimeout(() => c.remove(), 4000)
  }
}

/* ---------- App ---------- */
export default function App() {
  const [abierto, setAbierto] = useState(() => sessionStorage.getItem('cenita-abierto') === '1')

  const abrir = () => {
    sessionStorage.setItem('cenita-abierto', '1')
    setAbierto(true)
    window.scrollTo(0, 0)
    lanzarConfeti()
  }
  const verSobre = () => {
    sessionStorage.removeItem('cenita-abierto')
    setAbierto(false)
  }

  if (!abierto) return <Sobre onOpen={abrir} />

  return (
    <main className="pagina">
      <div className="burbujas" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => <span key={i} />)}
      </div>

      {/* Hero */}
      <header className="hero">
        <p className="kicker">te invitamos a una</p>
        <h1 className="hero-titulo">Cenita<br /><span>Supérate</span></h1>
        <p className="hero-lema">{EVENTO.subtitulo}</p>
        <div className="hero-fecha">
          <span>sábado</span>
          <strong>26</strong>
          <span>dic · 2026</span>
        </div>
        <p className="hero-texto">
          Para celebrar un año de logros, experiencias y todo el camino que ya hemos recorrido. 💙💚
        </p>
        <a href="#cuando" className="scroll-abajo" aria-label="Ver más">↓</a>
      </header>

      {/* Cuenta regresiva */}
      <section className="seccion centro">
        <Reveal>
          <p className="etiqueta">faltan</p>
          <Cuenta />
          <p className="manuscrita">para volver a sentarnos a la misma mesa</p>
        </Reveal>
      </section>

      {/* Cuándo + Save the date */}
      <section className="seccion" id="cuando">
        <Reveal>
          <p className="etiqueta">cuándo</p>
          <h2>Sábado 26 de diciembre</h2>
          <p className="lead">A las {EVENTO.horaTexto} Después de Navidad, con la panza llena de tamales y ganas de vernos.</p>
        </Reveal>
        <Reveal delay={100}><MesDiciembre /></Reveal>
        <Reveal delay={200}>
          <div className="save-the-date">
            <p className="std-titulo">save the date</p>
            <a className="btn btn-principal" href={googleCalendarUrl()} target="_blank" rel="noreferrer">
              📅 Agregar a Google Calendar
            </a>
          </div>
        </Reveal>
      </section>

      {/* Dónde */}
      <section className="seccion">
        <Reveal>
          <p className="etiqueta">dónde</p>
          <div className="donde">
            <div className="pin">📍</div>
            <div>
              <h2>{EVENTO.lugar}</h2>
              <p className="lead">{EVENTO.lugarDetalle}</p>
              <span className="sticker">becado friendly 🎓💸</span>
              <a className="link-mapa" href={EVENTO.mapa} target="_blank" rel="noreferrer">Ver en Google Maps →</a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Programa */}
      <section className="seccion">
        <Reveal>
          <p className="etiqueta">la noche</p>
          <h2>Así va a estar</h2>
        </Reveal>
        <ol className="timeline">
          {PROGRAMA.map((p, i) => (
            <Reveal key={p.hora} delay={i * 90}>
              <li>
                <span className="tl-hora">{p.hora}</span>
                <div>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
        <p className="nota">Horarios aproximados, como buenos salvadoreños. 😅</p>
      </section>

      {/* Dress code */}
      <section className="seccion centro">
        <Reveal>
          <p className="etiqueta">dress code</p>
          <h2>Bañadito y bonito</h2>
          <p className="manuscrita">con eso ya vas perfecto ✨</p>
        </Reveal>
      </section>


      <footer className="pie">
        <p className="manuscrita grande">¡nos vemos en la cenita!</p>
        <p>Supérate · Fundación Poma → ESEN · 2026</p>
        <button className="link" onClick={verSobre}>ver el sobre otra vez</button>
      </footer>
    </main>
  )
}
