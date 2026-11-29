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

const worldStats = [
  { value: '1.71B', label: 'people live with musculoskeletal conditions' },
  { value: '619M', label: 'have low back pain, rising to 843M by 2050', accent: true },
  { value: 'US$134.5B', label: 'spent on back and neck pain in the US each year' },
]

const hkStats = [
  { value: '21.5%', label: 'had low back pain in the past 30 days' },
  { value: '33 weeks', label: 'wait for a routine public physio appointment', accent: true },
  { value: 'HK$850–1,500', label: 'for a single private physio session' },
]

const solution = [
  { kicker: 'The camera', title: 'Auralys Lens', copy: 'Sits under your TV and tracks 33 points on your body while you move. All AI runs on the device.' },
  { kicker: 'The app', title: 'Auralys Range', copy: 'Your mobility score, a body map to pick focus areas, a 5-minute Mobility Check and your progress.' },
  { kicker: 'On your TV', title: 'Guided sessions', copy: 'Short daily mobility routines with live form cues, rep counting and joint angles on screen.' },
]

const loop = [
  { title: 'Check', copy: "find what's tight" },
  { title: 'Focus', copy: 'pick the body areas' },
  { title: 'Move', copy: 'coached on your TV' },
  { title: 'Track', copy: 'see your score rise' },
]

const appFeatures = [
  { title: 'Mobility score', copy: 'One 0–100 number for how well you move, plus consistency, left–right balance and form quality.' },
  { title: "Today's workout", copy: 'A short session built from your scores. One tap starts it on the TV.' },
  { title: 'Mobility Check', copy: 'A 5-minute camera test measures key joint ranges and shows which muscles are tight.' },
  { title: 'Progress over time', copy: 'Watch your range improve week by week. The plan steps up as you do.' },
]

const focusFeatures = [
  { title: 'Tap the body map', copy: 'Select hips, back, shoulders, hamstrings, neck or ankles, front or back.' },
  { title: 'Set a goal', copy: 'Ease stiffness, move better for sport, or rebuild strength after an injury.' },
  { title: 'Diagnosis built in', copy: 'The Mobility Check flags tight or limited areas and pre-selects them for you.' },
  { title: 'A plan around you', copy: 'Range builds your weekly programme around those areas and adjusts every session.' },
]

const trackingFeatures = [
  { title: '33 body points', copy: 'Tracked live from 2 m away.' },
  { title: 'Joint angles', copy: 'Hips, knees, shoulders and spine, every frame.' },
  { title: 'Form cues', copy: 'On screen and by voice the moment form slips.' },
  { title: 'Reps and holds', copy: 'Counted automatically.' },
  { title: 'Left vs right', copy: 'Spots imbalances between sides.' },
  { title: 'Private', copy: 'Video never leaves the device.' },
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

const lensFeatures = [
  { title: 'Plugs into your TV', copy: 'One HDMI cable. About 5 × 9 × 8 cm.' },
  { title: 'Sees your whole body', copy: 'Wide-angle camera, works from 2 m.' },
  { title: 'Private by design', copy: 'AI runs on the device. Sliding privacy cover.' },
  { title: 'Simple controls', copy: 'Start, pause and skip buttons on top.' },
]

const phases = [
  { when: 'Phase 1 · 2027', title: 'Home practice', copy: 'Adults who want reliable mobility practice at home: desk workers, gym-goers, runners, golfers.' },
  { when: 'Phase 2 · 2028', title: 'Older adults', copy: 'Active ageing programmes, delivered with partner hospitals and physio clinics.', warm: true },
  { when: 'Phase 3 · 2029', title: 'Injury recovery', copy: 'Guided rebuild movements at home after an injury, alongside clinician partners.' },
]

const roadmap = [
  { when: 'Q4 2026', what: 'Mobility score v1; 50 user interviews' },
  { when: 'Q1 2027', what: 'Lens prototype; Body focus and Mobility Check in the app' },
  { when: 'Q2 2027', what: 'Beta with home users; Kickstarter' },
  { when: 'Q3 2027', what: 'Consumer launch in Hong Kong' },
  { when: '2028', what: 'Hospital and physio clinic partners for older adults', later: true },
  { when: '2029', what: 'At-home injury recovery programmes', later: true },
]

const team = [
  { name: 'Sanjeew Kanagaraj', role: 'Robotics & AI', from: 'ePropulsion · HKU', photo: 'team-sanjeew' },
  { name: 'Tushar Kaistha', role: 'Software performance', from: 'Morgan Stanley · HKU', photo: 'team-tushar' },
  { name: 'Angel Sung', role: 'Growth & marketing', from: 'Hang Seng · U of Toronto', photo: 'team-angel' },
  { name: 'Cindy Liu', role: 'Biomedical research', from: 'HKU Med · PhD', photo: 'team-cindy' },
]

function SectionHead({ kicker, title, children }) {
  return (
    <div className="section-head">
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

function FeatureList({ items, columns = 1 }) {
  return (
    <ul className={`feature-list ${columns === 2 ? 'feature-list-two' : ''}`}>
      {items.map((item, i) => (
        <li key={item.title} className={i % 2 ? 'dot-gold' : ''}>
          <strong>{item.title}</strong>
          <span>{item.copy}</span>
        </li>
      ))}
    </ul>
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
          <img src="/media/wordmark-olive.webp" alt="Auralys" width="150" height="25" />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#solution">Product</a>
          <a href="#app">App</a>
          <a href="#lens">Lens</a>
          <a href="#technology">Technology</a>
          <a href="#team">Team</a>
        </nav>
        <a className="button button-small" href="#studio">Try the live demo</a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <h1>Move better.<br />Feel stronger.<br />Every day.</h1>
            <p className="hero-lede">A mobility platform that sees how you move, finds what's holding you back, and coaches you at home.</p>
            <p className="hero-products"><strong>Auralys Range</strong> app <span>·</span> <strong>Auralys Lens</strong> TV camera</p>
            <div className="hero-actions">
              <a className="button" href="#studio">Try the live demo <span aria-hidden="true">→</span></a>
              <a className="text-link" href="#solution">See how it works</a>
            </div>
          </div>
          <figure className="hero-media">
            <img src="/media/hero-home-practice.webp" alt="A woman practising a low lunge at home in front of a TV, with the Auralys Lens camera on the cabinet below" width="1672" height="941" />
            <figcaption>Concept image</figcaption>
          </figure>
        </section>

        <section className="problem section-wrap" id="problem">
          <SectionHead kicker="The problem" title={<>Stiff, sore and stuck:<br />mobility is quietly failing us</>} />
          <div className="stat-group">
            <span className="kicker kicker-olive">Worldwide</span>
            <div className="stat-row">
              {worldStats.map((s) => (
                <div className="stat-block" key={s.value}><strong className={s.accent ? 'accent' : ''}>{s.value}</strong><span>{s.label}</span></div>
              ))}
            </div>
          </div>
          <div className="stat-group stat-group-divided">
            <span className="kicker">Hong Kong</span>
            <div className="stat-row">
              {hkStats.map((s) => (
                <div className="stat-block" key={s.value}><strong className={s.accent ? 'accent' : ''}>{s.value}</strong><span>{s.label}</span></div>
              ))}
            </div>
          </div>
          <p className="sources">Sources: WHO MSK fact sheet; GBD 2021 LBP Collaborators, Lancet Rheumatol 2023; Dieleman et al., JAMA 2020; DH Population Health Survey 2014/15; HA KPI Report No. 71; HK clinic price lists 2026.</p>
        </section>

        <section className="unsolved section-wrap">
          <SectionHead kicker="Why it isn't solved" title="Home practice fails without feedback" />
          <div className="stat-row stat-row-two">
            <div className="stat-block stat-block-large"><strong className="accent">Up to 70%</strong><span>don't stick to their home exercise programme</span></div>
            <div className="stat-block stat-block-large"><strong>&lt; 25%</strong><span>still did their exercises correctly after 2 weeks on their own</span></div>
          </div>
          <div className="callout">
            <h3>Mobility isn't just for athletes.</h3>
            <p>Better range of motion lifts performance everywhere: a deeper squat in the gym, an easier golf swing, a pain-free day at the desk, carrying the shopping, getting up off the floor at 70.</p>
          </div>
          <p className="sources">Sources: Essery et al., Disabil Rehabil 2017 (systematic review); Faber et al., PeerJ 2015 (n=29).</p>
        </section>

        <section className="solution section-wrap" id="solution">
          <SectionHead kicker="Our solution" title="A mobility coach that sees you move" />
          <div className="card-row">
            {solution.map((card) => (
              <article className="card" key={card.title}>
                <span className="kicker">{card.kicker}</span>
                <h3>{card.title}</h3>
                <p>{card.copy}</p>
              </article>
            ))}
          </div>
          <ol className="loop">
            {loop.map((step, i) => (
              <li key={step.title}><strong>{i + 1}&nbsp;&nbsp;{step.title}</strong><span>{step.copy}</span></li>
            ))}
          </ol>
          <p className="disclaimer">A mobility platform for at-home exercise: not a medical device, and not a replacement for a physio.</p>
        </section>

        <section className="split section-wrap" id="app">
          <div className="phones">
            <img src="/media/app-today.webp" alt="Range app today screen with a mobility score of 74 and today's session" width="640" height="1337" loading="lazy" />
            <img src="/media/app-check.webp" alt="Mobility Check results showing measured joint ranges against healthy targets" width="640" height="1337" loading="lazy" />
          </div>
          <div>
            <SectionHead kicker="The app" title="Your mobility, measured every day" />
            <FeatureList items={appFeatures} />
            <span className="status-badge">App in design · beta 2027</span>
          </div>
        </section>

        <section className="split split-reverse section-wrap" id="body-focus">
          <div>
            <SectionHead kicker="Body focus" title="Choose exactly what you want to work on" />
            <FeatureList items={focusFeatures} />
          </div>
          <div className="phones phones-single">
            <img src="/media/app-body-focus.webp" alt="Body focus screen with a tappable body map and selected focus areas" width="640" height="1337" loading="lazy" />
          </div>
        </section>

        <section className="tracking section-wrap" id="coaching">
          <SectionHead kicker="Body tracking" title="Real-time coaching on your TV" />
          <div className="tracking-grid">
            <figure className="tv-frame">
              <img src="/media/tv-session.webp" alt="Concept TV session screen tracking a low lunge with joint angles, form quality and a live cue" width="1600" height="900" loading="lazy" />
              <figcaption>Concept render of the TV session screen.</figcaption>
            </figure>
            <FeatureList items={trackingFeatures} columns={2} />
          </div>
        </section>

        <section className="technology section-wrap" id="technology">
          <SectionHead kicker="Technology" title="How the model works today" />
          <ol className="pipeline">
            {pipeline.map((step) => (
              <li key={step.title} className={step.filled ? 'filled' : ''}><strong>{step.title}</strong><span>{step.copy}</span></li>
            ))}
          </ol>
          <div className="tech-grid">
            <div className="stat-block stat-block-large">
              <strong className="olive">90.7%</strong>
              <span>pose recognition across our first 8 poses</span>
            </div>
            <div>
              <span className="kicker">What's next</span>
              <ul className="bullet-list">
                {nextSteps.map((step) => <li key={step}>{step}</li>)}
              </ul>
            </div>
          </div>
          <p className="sources">90.7% is static-image recognition on 8 pose labels (MediaPipe landmarks + trained classifier); correction accuracy is not yet measured.</p>

          <div className="demo-media">
            <video autoPlay loop muted playsInline controls preload="metadata"
              poster="/media/classified-tree-pose-poster.jpg"
              aria-label="Tree pose video with pose landmarks and live classifier confidence">
              <source src="/media/classified-tree-pose.mp4" type="video/mp4" />
            </video>
            <div className="demo-meta">
              <span><i /> The classifier in motion</span>
              <small>9 seconds · Tree pose · 33 landmarks per frame · real model output, lightly smoothed</small>
            </div>
          </div>
        </section>

        <section className="studio section-wrap" id="studio">
          <SectionHead kicker="Already built" title="Try the live web demo">
            Pose tracking runs in your browser. Camera frames stay on your device; only body landmarks reach the classifier.
          </SectionHead>

          <div className="practice-app">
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

        <section className="split lens section-wrap" id="lens">
          <figure className="lens-media">
            <img src="/media/lens.webp" alt="Concept render of the Auralys Lens camera, a grey ribbed box with an olive camera module" width="1100" height="733" loading="lazy" />
            <figcaption>Concept render · prototype planned Q1 2027</figcaption>
          </figure>
          <div>
            <SectionHead kicker="The hardware" title="Auralys Lens: a camera that lives by your TV" />
            <FeatureList items={lensFeatures} />
          </div>
        </section>

        <section className="audience section-wrap" id="who">
          <SectionHead kicker="Who it's for" title="Start with home practice, then grow with partners" />
          <div className="card-row phases">
            {phases.map((phase) => (
              <article className={`card phase ${phase.warm ? 'phase-warm' : ''}`} key={phase.title}>
                <span className="kicker">{phase.when}</span>
                <h3>{phase.title}</h3>
                <p>{phase.copy}</p>
              </article>
            ))}
          </div>
          <p className="note"><strong>Launch:</strong> direct to consumers in Hong Kong. No clinical partners needed to start; they join from Phase 2.</p>
        </section>

        <section className="pricing section-wrap" id="pricing">
          <SectionHead kicker="Pricing" title="Priced like an app, not a clinic" />
          <div className="card-row card-row-two">
            <article className="card price-card">
              <span className="rule" />
              <span className="kicker kicker-olive">Subscription</span>
              <h3>Auralys Range</h3>
              <strong className="price">HK$98/mo</strong>
              <p>or HK$980 a year</p>
            </article>
            <article className="card price-card">
              <span className="rule rule-gold" />
              <span className="kicker">Hardware</span>
              <h3>Auralys Lens</h3>
              <strong className="price">HK$2,500</strong>
              <p>HK$2,000 early bird</p>
            </article>
          </div>
          <div className="callout callout-warm">
            <p><strong>One private physio session costs HK$850–1,500.</strong> A year of Range costs HK$980.</p>
          </div>
          <p className="sources">Proposed prices, not launched offers.</p>
        </section>

        <section className="roadmap section-wrap" id="roadmap">
          <SectionHead kicker="Roadmap" title="From working model to partnerships" />
          <ol className="timeline">
            {roadmap.map((item) => (
              <li key={item.when} className={item.later ? 'later' : ''}><strong>{item.when}</strong><span>{item.what}</span></li>
            ))}
          </ol>
          <p className="note">Already built: live web demo · pose model (90.7% on 8 poses) · Lens CAD and compute platform chosen.</p>
        </section>

        <section className="team section-wrap" id="team">
          <SectionHead kicker="Founding team" title="Hardware, AI, growth and biomedical science" />
          <div className="team-grid">
            {team.map((person) => (
              <article key={person.name}>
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
        <img src="/media/wordmark-olive.webp" alt="Auralys" width="120" height="20" />
        <p>Auralys Range app · Auralys Lens TV camera · HKSTP 2026</p>
        <div className="footer-meta">
          <a href="https://www.pexels.com/video/8712742/" target="_blank" rel="noreferrer">Classifier demo video by Kampus Production · Pexels</a>
          <span>© 2026 Auralys</span>
        </div>
      </footer>
    </div>
  )
}
