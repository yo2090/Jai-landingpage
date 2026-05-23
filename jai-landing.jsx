import { useState, useEffect, useRef } from "react";

// ── PaperFlow design tokens ──────────────────────────────────────────────────
const T = {
  primary:       "#E65C00",
  secondary:     "#FFB380",
  tertiary:      "#FFF5E6",
  neutral:       "#1C1917",
  surface:       "#FDFBF7",
  surfaceAlt:    "#F7F4EB",
  textPrimary:   "#1C1917",
  textSecondary: "#78716C",
  border:        "#E7E5E4",

  shadowCard:   "rgba(255,255,255,0.8) 0px 1px 0px 0px inset, rgba(0,0,0,0.02) 0px 4px 20px 0px",
  shadowGlow:   "rgba(255,255,255,0.6) 0px 0px 0px 1px, rgba(230,92,0,0.03) 0px 8px 40px 0px, rgba(0,0,0,0.02) 0px 1px 3px 0px",
  shadowAccent: "rgba(230,92,0,0.2) 0px 2px 10px 0px",

  fontFamily: "'DM Sans', sans-serif",
};

// ── Global styles injected once ───────────────────────────────────────────────
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: 'DM Sans', sans-serif; background: #FDFBF7; color: #1C1917; -webkit-font-smoothing: antialiased; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.45; transform: scale(0.75); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  @keyframes writingCursor {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  .anim-in {
    opacity: 0;
    animation: fadeUp 0.65s ease forwards;
  }

  .feature-shell {
    padding: 1px;
    border-radius: 16px;
    background: linear-gradient(160deg, #FDFBF7 0%, #F2DECE 100%);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    cursor: default;
  }
  .feature-shell:hover {
    transform: translateY(-5px);
    box-shadow: rgba(230,92,0,0.13) 0px 16px 48px;
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #E65C00;
    color: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    border: none;
    border-radius: 9999px;
    padding: 10px 22px;
    cursor: pointer;
    text-decoration: none;
    transition: opacity 0.15s ease, box-shadow 0.15s ease;
  }
  .btn-primary:hover {
    opacity: 0.88;
    box-shadow: rgba(230,92,0,0.28) 0px 4px 16px;
  }

  .btn-ghost {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: transparent;
    color: #78716C;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    text-decoration: none;
    transition: color 0.15s ease;
  }
  .btn-ghost:hover { color: #1C1917; }

  .form-input, .form-textarea {
    width: 100%;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    color: #1C1917;
    background: rgba(255,255,255,0.8);
    border: 1px solid #E7E5E4;
    border-radius: 8px;
    padding: 10px 14px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
    appearance: none;
    resize: none;
  }
  .form-input:focus, .form-textarea:focus {
    border-color: rgba(230,92,0,0.4);
    box-shadow: 0 0 0 3px rgba(230,92,0,0.08);
  }
  ::placeholder { color: #A8A29E; }

  /* grid overlay texture */
  .grid-bg {
    background-image:
      linear-gradient(rgba(230,92,0,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(230,92,0,0.035) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  /* Typing animation */
  .cursor { display: inline-block; animation: writingCursor 0.9s ease infinite; }
`;

// ── Helpers ───────────────────────────────────────────────────────────────────
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

// ── Nav ───────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav id="nav" style={{
      position: "sticky", top: 0, zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 48px", height: "60px",
      background: "rgba(253,251,247,0.92)",
      backdropFilter: "blur(64px)", WebkitBackdropFilter: "blur(64px)",
      borderBottom: `1px solid ${scrolled ? T.border : "transparent"}`,
      transition: "border-color 0.3s ease",
    }}>
      <div id="nav-brand" style={{ fontSize: 19, fontWeight: 600, letterSpacing: "-0.025em", color: T.textPrimary }}>
        JAI<span style={{ color: T.primary }}>.</span>
      </div>
      <ul style={{ display: "flex", gap: 32, listStyle: "none" }}>
        {[["How it works", "#features"], ["Join waitlist", "#contact"]].map(([label, href]) => (
          <li key={href}>
            <a href={href} style={{ fontSize: 13, fontWeight: 500, color: T.textSecondary, textDecoration: "none", transition: "color 0.15s" }}
              onMouseEnter={e => e.target.style.color = T.textPrimary}
              onMouseLeave={e => e.target.style.color = T.textSecondary}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <a href="#contact" id="nav-cta" className="btn-primary">Join the waitlist</a>
    </nav>
  );
}

// ── Live processing card ──────────────────────────────────────────────────────
const cardRows = [
  { label: "Conversation captured",    status: "done",    delay: 0 },
  { label: "Key moments extracted",    status: "done",    delay: 800 },
  { label: "LinkedIn post drafting",   status: "writing", delay: 1600 },
  { label: "Follow-up email",          status: "pending", delay: 2400 },
];

function StatusDot({ status }) {
  const colors = { done: "#22C55E", writing: T.primary, pending: T.border };
  return (
    <span style={{
      display: "inline-block", width: 7, height: 7,
      borderRadius: "50%", background: colors[status],
      marginRight: 6,
      ...(status === "writing" ? { animation: "pulse 1.4s ease-in-out infinite" } : {}),
    }} />
  );
}

function LiveCard() {
  const [visibleRows, setVisibleRows] = useState(0);
  useEffect(() => {
    cardRows.forEach((row, i) => {
      setTimeout(() => setVisibleRows(v => Math.max(v, i + 1)), row.delay + 600);
    });
  }, []);

  return (
    <div style={{
      width: 296, flexShrink: 0,
      padding: 1, borderRadius: 16,
      background: "linear-gradient(160deg, #FDFBF7 0%, #F2DECE 100%)",
      animation: "float 5s ease-in-out infinite",
      boxShadow: T.shadowGlow,
    }}>
      <div style={{
        background: "linear-gradient(135deg, rgba(253,251,247,0.97) 60%, rgba(255,245,230,0.97) 100%)",
        borderRadius: 15, padding: "20px 20px 16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.primary, animation: "pulse 2s ease-in-out infinite", flexShrink: 0 }} />
          <span id="hero-card-label" style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: T.textSecondary }}>
            JAI — Processing your last call
          </span>
        </div>
        {cardRows.map((row, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "8px 0",
            borderBottom: i < cardRows.length - 1 ? `1px solid ${T.border}` : "none",
            opacity: i < visibleRows ? 1 : 0,
            transform: i < visibleRows ? "translateY(0)" : "translateY(6px)",
            transition: "opacity 0.4s ease, transform 0.4s ease",
          }}>
            <span style={{ fontSize: 12, color: T.textSecondary }}>{row.label}</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: T.textPrimary, display: "flex", alignItems: "center" }}>
              <StatusDot status={row.status} />
              {row.status === "done" ? "Done" : row.status === "writing" ? <>Writing<span className="cursor">_</span></> : "Up next"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section id="hero" style={{
      position: "relative", overflow: "hidden",
      padding: "88px 48px 80px",
      background: `linear-gradient(180deg, ${T.surface} 0%, ${T.surfaceAlt} 100%)`,
    }}>
      {/* Radial glows */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 55% 55% at 85% 15%, rgba(230,92,0,0.07) 0%, transparent 60%), radial-gradient(ellipse 35% 45% at 5% 85%, rgba(255,179,128,0.07) 0%, transparent 55%)" }} />
      {/* Grid texture */}
      <div className="grid-bg" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 48, maxWidth: 1100, margin: "0 auto" }}>

        {/* Left — copy */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Badge */}
          <div id="hero-badge" className="anim-in" style={{ animationDelay: "0ms",
            display: "inline-flex", alignItems: "center", gap: 7,
            background: "linear-gradient(135deg, #F5EFE6, #FCE8D5)",
            border: "1px solid rgba(230,92,0,0.15)",
            borderRadius: 9999, padding: "4px 14px", marginBottom: 28,
            boxShadow: T.shadowAccent,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.primary, animation: "pulse 2s ease-in-out infinite" }} />
            <span id="hero-badge-text" style={{ fontSize: 11, fontWeight: 500, color: T.primary, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Communication intelligence for founders
            </span>
          </div>

          <h1 id="hero-headline" className="anim-in" style={{
            animationDelay: "100ms",
            fontSize: "clamp(38px, 4.5vw, 58px)", fontWeight: 500,
            lineHeight: 1.0, letterSpacing: "-0.03em",
            color: T.textPrimary, marginBottom: 20,
          }}>
            Words that<br />
            <span style={{ color: T.primary }}>work for you</span><br />
            long after you speak.
          </h1>

          <p id="hero-subheadline" className="anim-in" style={{
            animationDelay: "200ms",
            fontSize: 16, fontWeight: 300, lineHeight: 1.65,
            color: T.textSecondary, maxWidth: 440, marginBottom: 36,
          }}>
            Every conversation you have holds intelligence you're leaving on the table. JAI captures it, organises it, and turns it into content — so your words keep working while you move on.
          </p>

          <div className="anim-in" style={{ animationDelay: "300ms", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <a href="#contact" id="hero-cta-primary" className="btn-primary">Join the waitlist</a>
            <a href="#features" id="hero-cta-secondary" className="btn-ghost">See how it works →</a>
          </div>

          {/* Stats row */}
          <div className="anim-in" style={{
            animationDelay: "420ms",
            display: "flex", alignItems: "center", gap: 24, marginTop: 52,
          }}>
            {[
              { value: "Every",   label: "meeting captured" },
              { value: "Zero",    label: "notes taken manually" },
              { value: "Always",  label: "ready to publish" },
            ].map(({ value, label }, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24 }}>
                {i > 0 && <div style={{ width: 1, height: 32, background: T.border }} />}
                <div>
                  <div id={`hero-stat-${i+1}-value`} style={{ fontSize: 20, fontWeight: 500, letterSpacing: "-0.02em", color: T.textPrimary }}>{value}</div>
                  <div id={`hero-stat-${i+1}-label`} style={{ fontSize: 11, color: T.textSecondary, marginTop: 2 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — live card */}
        <div className="anim-in" style={{ animationDelay: "500ms", flexShrink: 0 }}>
          <LiveCard />
        </div>
      </div>
    </section>
  );
}

// ── Features ──────────────────────────────────────────────────────────────────
const features = [
  {
    id: "feature-1",
    icon: "🎙️",
    title: "Capture every conversation, automatically.",
    description: "Record any meeting, client call, or voice thought. JAI listens, transcribes, and pulls out what matters — decisions, action items, key quotes — without you lifting a finger. Your words, perfectly preserved.",
    hint: "Capture",
  },
  {
    id: "feature-2",
    icon: "📁",
    title: "Keep everything in context, not in chaos.",
    description: "JAI organises your captured intelligence by client, topic, or project — so when you need what was said in that discovery call three weeks ago, it's right there. No searching. No scattered folders.",
    hint: "Organise",
  },
  {
    id: "feature-3",
    icon: "✍️",
    title: "Turn conversations into content, instantly.",
    description: "One call becomes a LinkedIn post, a newsletter, a proposal, a recap email. JAI generates publish-ready content in your voice — so your expertise reaches further without demanding more of your time.",
    hint: "Publish",
  },
];

function FeatureCard({ feature, delay }) {
  const [ref, visible] = useInView();
  return (
    <div ref={ref} className="feature-shell" style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(20px)",
      transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
    }}>
      <div style={{
        background: "linear-gradient(145deg, #FDFBF7 55%, #FFF5E6 100%)",
        borderRadius: 15, padding: "28px 24px", height: "100%",
        display: "flex", flexDirection: "column", gap: 0,
      }}>
        {/* Top row: icon + hint chip */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: "linear-gradient(135deg, #F5EFE6, #FCE8D5)",
            border: "1px solid rgba(230,92,0,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 19,
          }}>{feature.icon}</div>
          <span style={{
            fontSize: 10, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase",
            color: T.primary, background: "rgba(230,92,0,0.07)",
            border: "1px solid rgba(230,92,0,0.12)",
            borderRadius: 9999, padding: "3px 10px",
          }}>{feature.hint}</span>
        </div>
        <h3 id={`${feature.id}-title`} style={{
          fontSize: 15, fontWeight: 500, letterSpacing: "-0.01em",
          color: T.textPrimary, lineHeight: 1.35, marginBottom: 10,
        }}>{feature.title}</h3>
        <p id={`${feature.id}-description`} style={{
          fontSize: 13, fontWeight: 300, lineHeight: 1.7,
          color: T.textSecondary,
        }}>{feature.description}</p>
      </div>
    </div>
  );
}

function Features() {
  const [headerRef, headerVisible] = useInView();
  return (
    <section id="features" style={{
      padding: "88px 48px",
      background: `linear-gradient(180deg, ${T.surfaceAlt} 0%, ${T.surface} 100%)`,
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div ref={headerRef} style={{
          textAlign: "center", marginBottom: 52,
          opacity: headerVisible ? 1 : 0, transform: headerVisible ? "translateY(0)" : "translateY(18px)",
          transition: "opacity 0.55s ease, transform 0.55s ease",
        }}>
          <span id="features-eyebrow" style={{
            display: "inline-block", fontSize: 11, fontWeight: 600,
            letterSpacing: "0.08em", textTransform: "uppercase",
            color: T.primary, marginBottom: 14,
          }}>How JAI works</span>
          <h2 id="features-headline" style={{
            fontSize: "clamp(30px, 3.5vw, 42px)", fontWeight: 500,
            letterSpacing: "-0.025em", lineHeight: 1.05,
            color: T.textPrimary, marginBottom: 14,
          }}>Say it once.<br />Use it forever.</h2>
          <p id="features-subheadline" style={{
            fontSize: 15, fontWeight: 300, color: T.textSecondary,
            maxWidth: 420, margin: "0 auto", lineHeight: 1.6,
          }}>
            Most of what you know lives in conversations that disappear. JAI gives every word a longer life.
          </p>
        </div>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {features.map((f, i) => <FeatureCard key={f.id} feature={f} delay={i * 100} />)}
        </div>

        {/* Flow indicator */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginTop: 36 }}>
          {["Capture", "Organise", "Publish"].map((label, i) => (
            <div key={label} style={{ display: "flex", alignItems: "center" }}>
              <div style={{
                fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
                color: i === 1 ? T.primary : T.textSecondary,
                padding: "5px 16px", borderRadius: 9999,
                background: i === 1 ? "rgba(230,92,0,0.08)" : "transparent",
                border: i === 1 ? "1px solid rgba(230,92,0,0.15)" : "1px solid transparent",
                transition: "all 0.2s",
              }}>{label}</div>
              {i < 2 && <div style={{ width: 32, height: 1, background: T.border, margin: "0 4px" }} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Contact ───────────────────────────────────────────────────────────────────
function Contact() {
  const [ref, visible] = useInView();
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setSubmitted(true);
  };

  return (
    <section id="contact" style={{
      padding: "88px 48px",
      background: `linear-gradient(180deg, ${T.surface} 0%, ${T.surfaceAlt} 100%)`,
    }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <div ref={ref} style={{
          opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
        }}>
          {/* Shell */}
          <div style={{ padding: 1, borderRadius: 16, background: "linear-gradient(160deg, #FDFBF7, #F2DECE)", boxShadow: T.shadowGlow }}>
            <div style={{
              background: "linear-gradient(145deg, rgba(253,251,247,0.97), rgba(245,242,234,0.97))",
              borderRadius: 15, padding: "40px 36px",
            }}>
              {!submitted ? <>
                <h2 id="contact-headline" style={{
                  fontSize: 28, fontWeight: 500, letterSpacing: "-0.025em",
                  color: T.textPrimary, marginBottom: 8,
                }}>Your words deserve a longer life.</h2>
                <p id="contact-subheadline" style={{
                  fontSize: 13, fontWeight: 300, color: T.textSecondary,
                  lineHeight: 1.65, marginBottom: 28,
                }}>
                  JAI is in private beta. We're onboarding a small group of founders personally. Join the waitlist and we'll be in touch within 48 hours.
                </p>

                <form id="contact-form" onSubmit={submit} noValidate>
                  {/* Row 1 */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                    <div>
                      <label id="contact-name-label" style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSecondary, marginBottom: 6 }}>Full name</label>
                      <input className="form-input" type="text" name="name" id="contact-name" placeholder="Alex Rivera" autoComplete="name" value={form.name} onChange={handle} required />
                    </div>
                    <div>
                      <label id="contact-email-label" style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSecondary, marginBottom: 6 }}>Work email</label>
                      <input className="form-input" type="email" name="email" id="contact-email" placeholder="alex@firm.com" autoComplete="email" value={form.email} onChange={handle} required />
                    </div>
                  </div>
                  {/* Row 2 */}
                  <div style={{ marginBottom: 12 }}>
                    <label id="contact-company-label" style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSecondary, marginBottom: 6 }}>Company</label>
                    <input className="form-input" type="text" name="company" id="contact-company" placeholder="Your consulting firm" autoComplete="organization" value={form.company} onChange={handle} />
                  </div>
                  {/* Row 3 */}
                  <div style={{ marginBottom: 20 }}>
                    <label id="contact-message-label" style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSecondary, marginBottom: 6 }}>What conversations are you losing today?</label>
                    <textarea className="form-textarea" name="message" id="contact-message" rows={4} placeholder="Client calls, team meetings, voice notes — where do your best ideas disappear?" value={form.message} onChange={handle} />
                  </div>

                  <button type="submit" id="contact-submit-btn" className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 22px", fontSize: 14 }}>
                    <span id="contact-submit-label">Request access</span>
                  </button>
                </form>

                <p id="contact-disclaimer" style={{ fontSize: 11, color: T.textSecondary, textAlign: "center", marginTop: 16, lineHeight: 1.5 }}>
                  No credit card. No setup fee. We onboard you personally.
                </p>
              </> : (
                <div style={{ textAlign: "center", padding: "32px 0" }}>
                  <div style={{ fontSize: 36, marginBottom: 16 }}>✓</div>
                  <h3 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em", color: T.textPrimary, marginBottom: 10 }}>You're on the list.</h3>
                  <p style={{ fontSize: 13, fontWeight: 300, color: T.textSecondary, lineHeight: 1.65 }}>
                    We'll reach out to {form.email || "you"} within 48 hours to get you set up personally.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      padding: "28px 48px",
      borderTop: `1px solid ${T.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: T.surface,
    }}>
      <p id="footer-copy" style={{ fontSize: 12, color: T.textSecondary }}>
        © 2026 JAI. All rights reserved.{" "}
        <a href="https://club.jai.cx" style={{ color: T.primary, textDecoration: "none" }}>club.jai.cx</a>
      </p>
      <p id="footer-tagline" style={{ fontSize: 12, fontWeight: 600, color: T.primary, letterSpacing: "0.04em" }}>
        Words That Work.
      </p>
    </footer>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function JaiLanding() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = globalCSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div id="page-root" style={{ fontFamily: T.fontFamily }}>
      <Nav />
      <Hero />
      <Features />
      <Contact />
      <Footer />
    </div>
  );
}
