import { useEffect, useRef, useState } from 'react'
import './styles.css'
import { useStore } from './store'
import { startSession, resetSession, getSessionStatus } from './api'
import { usePoseDetection } from './hooks/usePoseDetection'
import WebcamView from './components/WebcamView'
import PoseOverlay from './components/PoseOverlay'
import FeedbackBanner from './components/FeedbackBanner'
import SessionStats from './components/SessionStats'
import PosePicker from './components/PosePicker'

const proofPoints = [
  { value: '90.7%', label: 'pose recognition on our first 8 poses' },
  { value: 'Live', label: 'web demo you can try on this page' },
  { value: 'On device', label: 'video never leaves your home' },
  { value: 'Q1 2027', label: 'Lens prototype; CAD and compute chosen' },
]

const stats = [
  { region: 'Worldwide', items: [
    { value: '1.71B', label: 'people live with musculoskeletal conditions' },
    { value: '619M', label: 'have low back pain, rising to 843M by 2050', accent: true },
    { value: 'US$134.5B', label: 'spent on back and neck pain in the US each year' },
  ] },
  { region: 'Hong Kong', items: [
    { value: '21.5%', label: 'had low back pain in the past 30 days' },
    { value: '33 weeks', label: 'wait for a routine public physio appointment', accent: true },
    { value: 'HK$850–1,500', label: 'for a single private physio session' },
  ] },
]

const components = [
  { title: 'Auralys Lens', kicker: 'The camera', copy: 'Sits under your TV and tracks 33 points on your body while you move. All AI runs on the device.' },
  { title: 'Auralys Range', kicker: 'The app', copy: 'Your mobility score, a body map to pick focus areas, a 5-minute Mobility Check and your progress.' },
  { title: 'Guided sessions', kicker: 'On your TV', copy: 'Short daily mobility routines with live form cues, rep counting and joint angles on screen.' },
]

const loop = [
  { title: 'Check', copy: "find what's tight" },
  { title: 'Focus', copy: 'pick the body areas' },
  { title: 'Move', copy: 'coached on your TV' },
  { title: 'Track', copy: 'see your score rise' },
]

const tour = [
  {
    id: 'range', tab: 'Range app', title: 'Your mobility, measured every day', badge: 'App in design · beta 2027',
    features: [
      { title: 'Mobility score', copy: 'One 0–100 score for how well you move, with balance, form and your streak.' },
      { title: 'Body Radar', copy: 'Flags joints under strain, such as a limited left hip, and adds focus to today.' },
      { title: 'Range over time', copy: 'Joint angles tracked week by week, so you see your hip range climb.' },
      { title: 'Auralys Coach', copy: 'Say what feels tight and today\'s plan is rebuilt around it.' },
    ],
    media: { kind: 'screens', images: [
      { src: 'app-screens-light', theme: 'Light', alt: 'Five Range app screens in light mode: hip mobility chart, Body Radar, Today with a mobility score of 74, hip range progress and Auralys Coach' },
      { src: 'app-screens-dark', theme: 'Dark', alt: 'The same five Range app screens in dark mode' },
    ] },
  },
  {
    id: 'tv', tab: 'TV coaching', title: 'Real-time coaching on your TV', caption: 'Concept render of the TV session screen',
    features: [
      { title: '33 body points', copy: 'Tracked live from 2 m away.' },
      { title: 'Joint angles', copy: 'Hips, knees, shoulders and spine, every frame.' },
      { title: 'Form cues', copy: 'On screen and by voice the moment form slips.' },
      { title: 'Reps, holds, left vs right', copy: 'Counted automatically, with imbalances flagged.' },
    ],
    media: { kind: 'wide', images: [
      { src: 'tv-session', alt: 'Concept TV session screen tracking a low lunge with joint angles, form quality and a live cue' },
    ] },
  },
  {
    id: 'lens', tab: 'Lens camera', title: 'A camera that lives by your TV', caption: 'Concept render · prototype planned Q1 2027',
    features: [
      { title: 'Plugs into your TV', copy: 'One HDMI cable. About 5 × 9 × 8 cm.' },
      { title: 'Sees your whole body', copy: 'Wide-angle camera, works from 2 m.' },
      { title: 'Private by design', copy: 'AI runs on the device. Sliding privacy cover.' },
      { title: 'Simple controls', copy: 'Start, pause and skip buttons on top.' },
    ],
    media: { kind: 'wide', images: [
      { src: 'lens', alt: 'Concept render of the Auralys Lens camera, a grey ribbed box with an olive camera module' },
    ] },
  },
]

const pipeline = [
  { title: 'Camera', copy: 'Lens video, on device' },
  { title: 'MediaPipe Pose', copy: '33 body landmarks', filled: true },
  { title: 'Auralys classifier', copy: 'Recognises the pose', filled: true },
  { title: 'Angle engine', copy: 'Joint angles vs target ranges' },
  { title: 'Coach', copy: 'Cues, reps, scores' },
]

const nextSteps = [
  '30+ poses, then 50+ with a CNN model',
  'Movement quality over time, not single frames',
  'Runs on the Lens NPU in real time',
  'Optional phone as a second camera angle',
]

const phases = [
  { when: 'Phase 1 · 2027', title: 'Home practice', copy: 'Desk workers, gym-goers, runners and golfers who want reliable mobility practice at home.' },
  { when: 'Phase 2 · 2028', title: 'Older adults', copy: 'Active ageing programmes with partner hospitals and physio clinics.' },
  { when: 'Phase 3 · 2029', title: 'Injury recovery', copy: 'Guided rebuild movements at home, alongside clinician partners.' },
]

const roadmap = [
  { when: 'Q4 2026', what: 'Mobility score v1; 50 user interviews' },
  { when: 'Q1 2027', what: 'Lens prototype; Body focus and Mobility Check' },
  { when: 'Q2 2027', what: 'Beta with home users; Kickstarter' },
  { when: 'Q3 2027', what: 'Consumer launch in Hong Kong' },
  { when: '2028', what: 'Hospital and physio partners for older adults', later: true },
  { when: '2029', what: 'At-home injury recovery programmes', later: true },
]

const team = [
  { name: 'Sanjeew Kanagaraj', role: 'Robotics & AI', from: 'ePropulsion · HKU', photo: 'team-sanjeew' },
  { name: 'Tushar Kaistha', role: 'Software performance', from: 'Morgan Stanley · HKU', photo: 'team-tushar-wide' },
  { name: 'Angel Sung', role: 'Growth & marketing', from: 'Hang Seng · U of Toronto', photo: 'team-angel' },
  { name: 'Cindy Liu', role: 'Biomedical research', from: 'HKU Med · PhD', photo: 'team-cindy' },
]

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Fades sections in as they scroll into view.
function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) return
    document.documentElement.classList.add('reveal-ready')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px' })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])
}

// Counts the leading number of a stat such as "US$134.5B" up from zero when it comes into view.
function CountUp({ value }) {
  const ref = useRef(null)
  const match = value.match(/^([^\d]*)([\d.]+)(.*)$/)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    if (!match || !('IntersectionObserver' in window) || prefersReducedMotion()) return
    const [, prefix, number, suffix] = match
    const target = parseFloat(number)
    const decimals = number.includes('.') ? number.split('.')[1].length : 0
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min((now - start) / 1400, 1)
        const eased = 1 - Math.pow(1 - t, 3)
        setShown(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(ref.current)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [value])

  return <span ref={ref}>{shown}</span>
}

function SectionHead({ kicker, title, children, center = false }) {
  return (
    <div className={`section-head ${center ? 'section-head-center' : ''}`} data-reveal>
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

function ProductTour() {
  const [active, setActive] = useState(tour[0].id)
  const [theme, setTheme] = useState('Light')
  const item = tour.find((t) => t.id === active)
  const screens = item.media.kind === 'screens'
  const images = screens ? item.media.images.filter((img) => img.theme === theme) : item.media.images

  return (
    <div className="tour" data-reveal>
      <div className="tour-tabs" role="tablist" aria-label="Product features">
        {tour.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={t.id === active} aria-controls="tour-panel"
            className={t.id === active ? 'is-active' : ''} onClick={() => setActive(t.id)}>
            {t.tab}
          </button>
        ))}
      </div>
      <div className={`tour-panel ${screens ? 'tour-panel-wide' : ''}`} id="tour-panel" role="tabpanel" aria-labelledby={`tab-${item.id}`} key={item.id}>
        <div className="tour-copy">
          <h3>{item.title}</h3>
          <ul className="feature-list">
            {item.features.map((f, i) => (
              <li key={f.title} className={i % 2 ? 'dot-gold' : ''}><strong>{f.title}</strong><span>{f.copy}</span></li>
            ))}
          </ul>
          {item.badge && <span className="status-badge">{item.badge}</span>}
        </div>
        <figure className={`tour-media tour-media-${item.media.kind}`}>
          <div className="tour-media-frame">
            {screens && (
              <div className="theme-toggle" role="group" aria-label="App theme">
                {item.media.images.map((img) => (
                  <button key={img.theme} type="button" aria-pressed={img.theme === theme} onClick={() => setTheme(img.theme)}>{img.theme}</button>
                ))}
              </div>
            )}
            {images.map((img) => (
              <img key={img.src} src={`/media/${img.src}.webp`} alt={img.alt} />
            ))}
          </div>
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      </div>
    </div>
  )
}

export default function App() {
  const videoRef = useRef(null)
  const [error, setError] = useState(null)
  const [enabled, setEnabled] = useState(false)
  const [starting, setStarting] = useState(false)
  const {
    sessionId, prediction, feedback,
    setSession, setRunning, reset, setSessionStatus,
  } = useStore()

  usePoseDetection(videoRef, enabled, setError)
  useReveal()

  useEffect(() => {
    if (!sessionId) return
    const id = setInterval(() => getSessionStatus(sessionId)
      .then(setSessionStatus)
      .catch(() => {}), 2000)
    return () => clearInterval(id)
  }, [sessionId, setSessionStatus])

  const handlePick = async (targets) => {
    setStarting(true)
    setError(null)
    try {
      const { session_id, target_poses } = await startSession(targets)
      setSession(session_id, target_poses)
      setEnabled(true)
      setRunning(true)
    } catch (err) {
      setError('The live demo is unavailable. Make sure the classifier service is running.')
    } finally {
      setStarting(false)
    }
  }

  const handleStop = async () => {
    setEnabled(false)
    setRunning(false)
    if (sessionId) await resetSession(sessionId).catch(() => {})
    reset()
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Auralys home">
          <img className="brand-mark" src="/media/auralys-mark-dog.svg" alt="" width="44" height="34" />
          <img src="/media/wordmark-olive.webp" alt="Auralys" width="140" height="23" />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#problem">Problem</a>
          <a href="#solution">Solution</a>
          <a href="#product">Product</a>
          <a href="#business">Business</a>
          <a href="#team">Team</a>
        </nav>
        <a className="button button-small" href="#studio">Try the live demo</a>
      </header>

      <main id="top">
        <section className="hero">
          <video className="hero-bg" autoPlay loop muted playsInline preload="auto" aria-hidden="true" poster="/media/hero-classifier-poster.jpg">
            <source src="/media/hero-classifier.mp4" type="video/mp4" />
          </video>
          <div className="hero-shade" />
          <div className="hero-content section-wrap">
            <div className="hero-copy">
              <span className="kicker">AI mobility coaching at home</span>
              <h1>Move better.<br />Feel stronger.<br /><em>Every day.</em></h1>
              <p className="hero-lede">A mobility platform that sees how you move, finds what's holding you back, and coaches you at home.</p>
              <p className="hero-products"><strong>Auralys Range</strong> app <span>·</span> <strong>Auralys Lens</strong> TV camera</p>
              <div className="hero-actions">
                <a className="button button-gold" href="#studio">Try the live demo <span aria-hidden="true">→</span></a>
                <a className="text-link" href="#solution">See how it works</a>
              </div>
            </div>
          </div>
          <span className="live-pill hero-pill"><i /> Real classifier output · Tree pose · 33 landmarks</span>
        </section>

        <section className="proof-strip" aria-label="Where Auralys is today">
          <ul className="section-wrap">
            {proofPoints.map((p, i) => (
              <li key={p.label} data-reveal style={{ '--d': i }}><strong>{p.value}</strong><span>{p.label}</span></li>
            ))}
          </ul>
        </section>

        <section className="problem section-wrap" id="problem">
          <SectionHead kicker="The problem" title={<>Stiff, sore and stuck: mobility is quietly failing us</>} />
          <div className="stat-table">
            {stats.map((group) => (
              <div className="stat-line" key={group.region} data-reveal>
                <span className="stat-region">{group.region}</span>
                {group.items.map((s) => (
                  <div className="stat-block" key={s.value}>
                    <strong className={s.accent ? 'accent' : ''}><CountUp value={s.value} /></strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="unsolved" data-reveal>
            <div>
              <span className="kicker kicker-sage">Why it isn't solved</span>
              <h3>Home practice fails without feedback</h3>
              <p>Better range of motion lifts performance everywhere: a deeper squat, an easier golf swing, a pain-free day at the desk, getting up off the floor at 70. But on their own, most people stop, or do it wrong.</p>
            </div>
            <div className="unsolved-stats">
              <div><strong><CountUp value="Up to 70%" /></strong><span>don't stick to their home exercise programme</span></div>
              <div><strong>&lt; <CountUp value="25%" /></strong><span>still did exercises correctly after 2 weeks alone</span></div>
            </div>
          </div>
          <p className="sources">Sources: WHO MSK fact sheet; GBD 2021 LBP Collaborators, Lancet Rheumatol 2023; Dieleman et al., JAMA 2020; DH Population Health Survey 2014/15; HA KPI Report No. 71; HK clinic price lists 2026; Essery et al., Disabil Rehabil 2017; Faber et al., PeerJ 2015 (n=29).</p>
        </section>

        <section className="solution section-wrap" id="solution">
          <figure className="solution-media" data-reveal>
            <img src="/media/home-tv-side-plank-v4.webp" alt="A woman holding a side plank in a bright living room while the TV shows her side plank as an Auralys session with body-line angle and form score, and the Auralys Lens sits on the console below (concept)" width="1600" height="1068" loading="lazy" />
          </figure>
          <div>
            <SectionHead kicker="Our solution" title="A mobility coach that sees you move" />
            <ol className="components">
              {components.map((c, i) => (
                <li key={c.title} data-reveal style={{ '--d': i }}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <div><span className="kicker">{c.kicker}</span><h3>{c.title}</h3><p>{c.copy}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <ol className="loop" data-reveal>
            {loop.map((step, i) => (
              <li key={step.title}><b>{i + 1}</b><strong>{step.title}</strong><span>{step.copy}</span></li>
            ))}
          </ol>
          <p className="disclaimer">A mobility platform for at-home exercise: not a medical device, and not a replacement for a physio.</p>
        </section>

        <section className="studio section-wrap band band-dark" id="studio">
          <SectionHead kicker="Already built" title="Try the live web demo">
            Pose tracking runs in your browser. Camera frames stay on your device; only body landmarks reach the classifier.
          </SectionHead>

          <div className="practice-app" data-reveal>
            <div className="practice-stage-column">
              <div className="stage">
                {enabled ? (
                  <>
                    <WebcamView videoRef={videoRef} onError={(err) => setError(`Camera error: ${String(err)}`)} />
                    <PoseOverlay landmarks={prediction?.landmarks || null} />
                    <span className="live-pill stage-live"><i /> Analysing</span>
                  </>
                ) : (
                  <div className="camera-placeholder">
                    <div className="camera-icon" aria-hidden="true">◉</div>
                    <strong>Your live practice appears here</strong>
                    <span>Choose a pose to switch on the camera and classifier.</span>
                  </div>
                )}
              </div>
              {error && <div className="error-message" role="alert">{error}</div>}
              {enabled && <FeedbackBanner feedback={feedback} />}
            </div>

            <aside className="practice-panel">
              <div className="panel-topline">
                <span>Practice session</span>
                <span className={`status-dot ${enabled ? 'is-live' : ''}`}>{enabled ? 'Live' : 'Ready'}</span>
              </div>
              {enabled ? <SessionStats /> : (
                <div className="empty-stats"><strong>Ready when you are.</strong><span>Pick one pose for focused practice or move freely.</span></div>
              )}
              <div className="pose-select">
                <h3>Choose a pose</h3>
                <PosePicker onPick={handlePick} disabled={starting || enabled} />
              </div>
              <button className="reset-button" onClick={handleStop} disabled={!sessionId}>End session</button>
            </aside>
          </div>
        </section>

        <section className="product section-wrap" id="product">
          <SectionHead kicker="The product" title="One app, one camera, your TV" />
          <ProductTour />
        </section>

        <section className="technology section-wrap band band-sage" id="technology">
          <div className="tech-intro">
            <SectionHead kicker="Technology" title="How the model works today" />
            <div className="tech-score" data-reveal>
              <strong><CountUp value="90.7%" /></strong>
              <span>pose recognition across our first 8 poses</span>
            </div>
          </div>
          <ol className="pipeline" data-reveal>
            {pipeline.map((step) => (
              <li key={step.title} className={step.filled ? 'filled' : ''}><strong>{step.title}</strong><span>{step.copy}</span></li>
            ))}
          </ol>
          <div className="next-steps" data-reveal>
            <span className="kicker">What's next</span>
            <ul className="bullet-list">
              {nextSteps.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </div>
          <p className="sources">90.7% is static-image recognition on 8 pose labels (MediaPipe landmarks + trained classifier); correction accuracy is not yet measured. Classifier clip by Kampus Production, Pexels.</p>
        </section>

        <section className="business section-wrap band band-warm" id="business">
          <SectionHead kicker="Business model" title="Priced like an app, not a clinic" />
          <div className="business-grid">
            <div data-reveal>
              <div className="price-row">
                <article className="price-card">
                  <span className="kicker kicker-olive">Subscription</span>
                  <h3>Auralys Range</h3>
                  <strong className="price">HK$98<small>/mo</small></strong>
                  <p>or HK$980 a year</p>
                </article>
                <article className="price-card price-card-gold">
                  <span className="kicker">Hardware</span>
                  <h3>Auralys Lens</h3>
                  <strong className="price">HK$2,500</strong>
                  <p>HK$2,000 early bird</p>
                </article>
              </div>
              <div className="compare">
                <div><span>One private physio session</span><strong>HK$850–1,500</strong></div>
                <div className="compare-bar"><i style={{ width: '57%' }} /><em style={{ width: '43%' }} /></div>
                <div><span>A full year of Range</span><strong>HK$980</strong></div>
                <div className="compare-bar compare-bar-olive"><i style={{ width: '65%' }} /></div>
              </div>
              <p className="sources">Proposed prices, not launched offers.</p>
            </div>
            <div data-reveal style={{ '--d': 1 }}>
              <span className="kicker kicker-olive">Who it's for</span>
              <ol className="phases">
                {phases.map((p) => (
                  <li key={p.title}><span>{p.when}</span><strong>{p.title}</strong><p>{p.copy}</p></li>
                ))}
              </ol>
              <p className="note"><strong>Launch:</strong> direct to consumers in Hong Kong. Clinical partners join from Phase 2.</p>
            </div>
          </div>
        </section>

        <section className="roadmap section-wrap" id="roadmap">
          <SectionHead kicker="Roadmap" title="From working model to partnerships" />
          <ol className="timeline" data-reveal>
            {roadmap.map((item) => (
              <li key={item.when} className={item.later ? 'later' : ''}><strong>{item.when}</strong><span>{item.what}</span></li>
            ))}
          </ol>
        </section>

        <section className="team section-wrap" id="team">
          <SectionHead kicker="Founding team" title="Hardware, AI, growth and biomedical science" />
          <div className="team-grid">
            {team.map((person, i) => (
              <article key={person.name} data-reveal style={{ '--d': i }}>
                <img src={`/media/${person.photo}.webp`} alt={person.name} width="160" height="160" loading="lazy" />
                <h3>{person.name}</h3>
                <span className="role">{person.role}</span>
                <span className="from">{person.from}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="closing">
          <img src="/media/wordmark-white.webp" alt="Auralys" width="420" height="69" loading="lazy" />
          <h2>Helping Hong Kong move better.</h2>
          <a className="button button-gold" href="#studio">Try the live demo</a>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="brand" href="#top" aria-label="Auralys home">
          <img className="brand-mark" src="/media/auralys-mark-dog.svg" alt="" width="36" height="27" />
          <img src="/media/wordmark-olive.webp" alt="Auralys" width="110" height="18" />
        </a>
        <p>Auralys Range app · Auralys Lens TV camera · HKSTP 2026</p>
        <div className="footer-meta">
          <a href="https://www.pexels.com/photo/woman-practicing-yoga-near-tv-12603754/" target="_blank" rel="noreferrer">Home yoga photo by Atlantic Ambience · Pexels</a>
          <a href="https://www.pexels.com/video/8712742/" target="_blank" rel="noreferrer">Classifier demo video by Kampus Production · Pexels</a>
          <span>© 2026 Auralys</span>
        </div>
      </footer>
    </div>
  )
}
