import Link from "next/link";

const features = [
  { number: "01", title: "Log your workouts", text: "Keep a simple record of the movement you make time for." },
  { number: "02", title: "Set flexible goals", text: "Choose targets that fit your pace and adjust as life changes." },
  { number: "03", title: "See your progress", text: "Notice consistency through clear, useful activity summaries." },
];

export default function HomePage() {
  return (
    <main className="marketing-page">
      <header className="marketing-nav"><Link href="/" className="sidebar-brand"><span className="brand-mark">A</span><span>Adaptive<span className="brand-accent">Fit</span></span></Link><nav><a href="#how-it-works">How it works</a><a href="#features">Features</a></nav><div><Link className="nav-login" href="/login">Sign in</Link><Link className="primary-button" href="/login">Get started</Link></div></header>
      <section className="marketing-hero"><div className="marketing-copy"><span className="hero-pill"><span /> FITNESS THAT FITS REAL LIFE</span><h1>Build a routine<br />that <em>moves with you.</em></h1><p>AdaptiveFit helps you log movement, set thoughtful goals, and see the progress that happens one day at a time.</p><div className="hero-actions"><Link className="primary-button" href="/login">Start your journey <span>→</span></Link><a className="text-link" href="#how-it-works">See how it works ↓</a></div><div className="hero-proof"><div className="proof-avatars"><span>A</span><span>F</span><span>+</span></div><p>Progress at your own pace</p></div></div><div className="hero-visual"><div className="visual-glow" /><div className="preview-card"><div className="preview-top"><span className="brand-mark small-mark">A</span><span>This week</span><span className="preview-menu">•••</span></div><p className="preview-label">YOUR MOVEMENT</p><h2>A little progress,<br />every day.</h2><div className="preview-bars"><i style={{height:"30%"}}/><i style={{height:"55%"}}/><i style={{height:"38%"}}/><i style={{height:"77%"}}/><i style={{height:"47%"}}/><i style={{height:"88%"}}/><i style={{height:"63%"}}/></div><div className="preview-days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><div className="preview-goal"><span className="goal-check">✓</span><div><strong>Keep showing up</strong><small>Your pace is the right pace.</small></div><span>✦</span></div></div><div className="floating-note"><span>✳</span><div><strong>Small steps count</strong><small>Build habits that last</small></div></div><span className="hero-spark spark-one">✦</span><span className="hero-spark spark-two">✳</span></div></section>
      <section className="trust-strip"><span>MADE FOR YOUR REAL LIFE</span><p>Move more. Feel stronger. Celebrate every step forward.</p><span className="trust-mark">ADAPTIVEFIT&nbsp; ✦</span></section>
      <section id="how-it-works" className="features-section"><div className="section-intro"><p className="eyebrow">A SIMPLE WAY TO START</p><h2>Fitness that meets you<br />where you are.</h2><p className="muted">No perfect streaks required. Just useful tools to help you keep moving.</p></div><div id="features" className="feature-grid">{features.map((feature) => <article className="feature-card" key={feature.number}><span>{feature.number}</span><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div></section>
      <section className="closing-cta"><div><p className="eyebrow">YOUR NEXT STEP STARTS HERE</p><h2>Ready to make movement yours?</h2><p>Start with one workout. Let the rest grow from there.</p></div><Link className="primary-button" href="/login">Get started <span>→</span></Link></section>
      <footer className="marketing-footer"><Link href="/" className="sidebar-brand"><span className="brand-mark">A</span><span>Adaptive<span className="brand-accent">Fit</span></span></Link><p>Movement for real life.</p><span>© {new Date().getFullYear()} AdaptiveFit</span></footer>
    </main>
  );
}
