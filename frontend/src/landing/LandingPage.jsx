import { ArrowDown, ArrowRight, AudioLines, BrainCircuit, Check, ChevronDown, CirclePlay, Clock3, Code2, FileText, Mic2, Sparkles, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

const features = [
  { icon: BrainCircuit, title: "Questions that adapt", text: "Every next question responds to how you answered the last one." },
  { icon: AudioLines, title: "Practice out loud", text: "Speak naturally, or type your answer. Your practice, your pace." },
  { icon: TrendingUp, title: "Know where you stand", text: "Get clear feedback and track your progress across every session." },
];

function LandingPage({ user }) {
  const startPath = user ? "/dashboard" : "/signup";
  return (
    <div className="landing-page">
      <div className="landing-announcement"><Sparkles size={15} /> A better way to get interview-ready <span className="announcement-divider">·</span> Meet your AI practice partner <ArrowRight size={14} /></div>
      <header className="landing-nav-wrap">
        <nav className="landing-nav" aria-label="Main navigation">
          <Link to="/" className="landing-brand"><span className="brand-mark"><span /></span><span>mock<span className="brand-amp">&</span>rock</span></Link>
          <div className="landing-nav-links"><a href="#how-it-works">How it works <ChevronDown size={14} /></a><a href="#features">Why Mock & Rock <ChevronDown size={14} /></a></div>
          <div className="landing-nav-actions"><Link className="nav-login" to={user ? "/dashboard" : "/login"}>{user ? "Dashboard" : "Log in"}</Link><Link className="button button-dark nav-cta" to={startPath}>{user ? "Start practicing" : "Get started"}<ArrowRight size={16} /></Link></div>
        </nav>
      </header>

      <main>
        <section className="landing-hero" id="top">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-spark">✳</span> YOUR NEXT OPPORTUNITY STARTS HERE</div>
            <h1>Show up ready.<br /><span>Leave an impression.</span></h1>
            <p className="hero-description">Real interview practice, built around you. Sharpen your answers with an AI coach that listens, adapts, and helps you get better with every round.</p>
            <div className="hero-actions"><Link className="button button-pink" to={startPath}>Start a free practice <ArrowRight size={17} /></Link><a className="button button-soft" href="#how-it-works"><CirclePlay size={18} /> See how it works</a></div>
            <div className="hero-proof"><div className="proof-avatars"><span>AK</span><span>RS</span><span>MJ</span></div><p><strong>Build confidence, one answer at a time.</strong><br />Your next great interview starts with practice.</p></div>
          </div>
          <div className="hero-visual" aria-label="Mock interview preview">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="floating-chip chip-top"><span className="chip-icon chip-violet"><Sparkles size={16} /></span><span><b>Personalized</b><small>Just for your role</small></span></div>
            <div className="interview-window">
              <div className="window-top"><div className="window-brand"><span className="mini-mark">M</span> Practice session</div><span className="live-tag"><i /> LIVE</span></div>
              <div className="session-meta"><span><Code2 size={14} /> Frontend Developer</span><span><Clock3 size={14} /> Question 2 of 5</span></div>
              <div className="question-block"><div className="question-label"><span className="question-spark">✳</span> YOUR NEXT QUESTION</div><h3>How would you improve the performance of a React application?</h3><p>Take a moment to organize your thoughts. Speak when you’re ready.</p></div>
              <div className="answer-wave"><div className="wave-avatar"><Mic2 size={17} /></div><div className="wave-lines" aria-hidden="true">{Array.from({ length: 37 }, (_, i) => <i key={i} style={{ "--bar": `${12 + ((i * 17 + 9) % 35)}px` }} />)}</div><span className="wave-time">00:24</span></div>
              <div className="window-bottom"><span><span className="green-check"><Check size={11} /></span> Your answer is being captured</span><button type="button" aria-label="Stop recording"><span /></button></div>
            </div>
            <div className="floating-chip chip-score"><span className="score-ring"><Target size={17} /></span><span><b>Strong answer!</b><small>Feedback is ready</small></span><ArrowRight size={15} /></div>
            <div className="visual-caption"><span className="caption-dot" /> A practice round, made personal</div>
          </div>
          <a className="hero-scroll" href="#how-it-works"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a>
        </section>

        <section className="trust-strip" aria-label="Practice areas"><span>MADE FOR THE MOMENT THAT MATTERS</span><div><b><Code2 size={17} /> TECHNICAL</b><b><Target size={17} /> BEHAVIORAL</b><b><FileText size={17} /> RESUME-READY</b><b><Mic2 size={17} /> VOICE PRACTICE</b></div></section>

        <section className="how-section" id="how-it-works">
          <div className="section-intro"><span className="section-kicker">A LITTLE PRACTICE GOES A LONG WAY</span><h2>Make your next interview<br /><span>feel like a familiar room.</span></h2><p>Less guessing what they’ll ask. More time getting comfortable with your best answers.</p></div>
          <div className="steps-grid"><article className="step-card"><span className="step-number">01</span><div className="step-art step-art-profile"><div className="profile-orb"><Code2 size={28} /></div><span className="profile-tag">Frontend Developer</span><span className="profile-tag muted">1–3 years experience</span></div><h3>Set your direction</h3><p>Choose a role, experience level, and difficulty. We’ll shape the session around your goals.</p></article><article className="step-card"><span className="step-number">02</span><div className="step-art step-art-ask"><div className="ask-card"><Sparkles size={18} /><span>Tell me about a challenge you solved with React.</span><ArrowRight size={15} /></div></div><h3>Get into the conversation</h3><p>Answer thoughtful questions by voice or text, just like you would in the real thing.</p></article><article className="step-card"><span className="step-number">03</span><div className="step-art step-art-score"><div className="score-card-mini"><span>YOUR ANSWER SCORE</span><strong>8.5<small>/10</small></strong><div><i /><i /><i /><i /><i /></div><b><Check size={13} /> Clear and well structured</b></div></div><h3>Leave with a game plan</h3><p>Get specific feedback after every answer, then see how your confidence grows over time.</p></article></div>
        </section>

        <section className="features-section" id="features"><div className="features-heading"><div><span className="section-kicker">YOUR PERSONAL PRACTICE PARTNER</span><h2>Practice that meets<br />you where you are.</h2></div><p>No pressure, no awkward silences. Just a thoughtful space to find your rhythm and make every answer stronger.</p></div><div className="feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="feature-card" key={title}><span className={`feature-icon feature-icon-${index}`}><Icon size={21} /></span><h3>{title}</h3><p>{text}</p><ArrowRight className="feature-arrow" size={17} /></article>)}</div></section>

        <section className="final-cta"><div className="cta-decoration cta-decoration-one" /><div className="cta-decoration cta-decoration-two" /><div className="cta-content"><span className="section-kicker">YOUR NEXT CHAPTER IS WAITING</span><h2>Ready when<br />you are.</h2><p>One practice round can change how you walk into the room.</p><Link className="button button-dark" to={startPath}>Let’s get you ready <ArrowRight size={17} /></Link></div><div className="cta-note"><Sparkles size={18} /><span>Start free. Find your flow.<br /><strong>Show them what you’ve got.</strong></span></div></section>
      </main>

      <footer className="landing-footer"><Link to="/" className="landing-brand"><span className="brand-mark"><span /></span><span>mock<span className="brand-amp">&</span>rock</span></Link><span>Made for your next big moment.</span><div><Link to="/login">Log in</Link><Link to="/signup">Get started</Link></div><small>© 2025 Mock & Rock</small></footer>
    </div>
  );
}

export default LandingPage;
