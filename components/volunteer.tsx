"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { COUNTRIES, COUNTRY_ABBR, VOL_ANY, VOL_CODE, VOL_CODE_URL, VOL_MEDIA, VOL_MORE, VOL_ROLES, VOL_TIME } from "@/lib/content";
import { Dots, GiftProvider } from "@/components/gift";
import { Footer, Header } from "@/components/sections";
import { Arrow, Lines } from "@/components/programme";
import { initVolunteerEffects } from "@/lib/volunteer-effects";

/* Volunteer page (#TeamOrange). Concept: "your pass".
   Through-line: the orange lanyard pass. It rises into the hero blank, then hangs beside
   the sign-up journey and fills in as you answer: initials, name, where you are, how you'll
   help and how often. Finishing stamps it "Welcome". The journey is five short steps in one
   form, so Enter always moves forward. Motion lives in lib/volunteer-effects.ts. */
/* eslint-disable @next/next/no-img-element */

type Form = { roles: string[]; time: string; country: string; region: string; first: string; last: string; email: string; phone: string; code: boolean; trap: string };
type Errors = Partial<Record<keyof Form, string>>;
const EMPTY: Form = { roles: [], time: "", country: "", region: "", first: "", last: "", email: "", phone: "", code: false, trap: "" };

const STEPS = [
  { label: "How", title: "How would you like to help?", hint: "Pick as many as you like." },
  { label: "Time", title: "How much time can you give?", hint: "A rough idea is fine. You always choose which events you say yes to." },
  { label: "Where", title: "Where are you based?", hint: "So we can tell you about events near you." },
  { label: "You", title: "How do we reach you?", hint: "We'll add your cellphone to the #TeamOrange WhatsApp for real-time volunteer updates and event alerts." },
  { label: "Promise", title: "One last thing", hint: "Every volunteer agrees to our Volunteer Code of Conduct and Ethics. In short:" },
];
const SHORT: Record<string, string> = { events: "Events", fundraiser: "Fundraisers", partners: "Partners", any: "Anything" };

function check(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0 && !f.roles.length) e.roles = "Pick at least one, or choose “Not sure yet”.";
  if (step === 1 && !f.time) e.time = "Choose the one closest to you.";
  if (step === 2) {
    if (!f.country) e.country = "Choose your country.";
    if (!f.region.trim()) e.region = "Add your city or region.";
  }
  if (step === 3) {
    if (!f.first.trim()) e.first = "Add your first name.";
    if (!f.last.trim()) e.last = "Add your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = f.email.trim() ? "That email doesn't look right." : "Add your email.";
    const digits = f.phone.replace(/\D/g, "").length;
    if (digits < 7 || digits > 15) e.phone = f.phone.trim() ? "That number looks too short." : "Add your cellphone number.";
  }
  if (step === 4 && !f.code) e.code = "Please confirm you've read the code.";
  return e;
}

/** Sends a sign-up. Not connected yet: wire this to the #TeamOrange form or CRM (the live
    page posts to Formidable form 90 on pennyappeal.ca). Until then it only waits, so the journey can be tested. */
async function submitVolunteer(f: Form) {
  void f;
  await new Promise((r) => setTimeout(r, 900));
}

/** Ask the page to bring an element into view (smooth-scrolled in lib/volunteer-effects.ts). */
const show = (sel: string) => window.dispatchEvent(new CustomEvent("vo:show", { detail: sel }));

/* ---------------- the pass: blank in the hero, filled in by the journey ---------------- */
function Pass({ f = EMPTY, done = false, joined = "" }: { f?: Form; done?: boolean; joined?: string }) {
  const name = `${f.first} ${f.last}`.trim();
  const initials = (f.first[0] ?? "") + (f.last[0] ?? "");
  const where = [f.region.trim(), COUNTRY_ABBR[f.country]].filter(Boolean).join(", ");
  const time = VOL_TIME.find((t) => t.k === f.time)?.name;
  return (
    <div className={`pass${done ? " is-done" : ""}`}>
      <span className="pass__strap" aria-hidden="true"><span>#TeamOrange · #TeamOrange · #TeamOrange</span></span>
      <span className="pass__clip" aria-hidden="true" />
      <div className="pass__card">
        <div className="pass__top"><span className="pass__logo">pennyappeal</span><span>#TeamOrange</span></div>
        <div className="pass__body">
          <span className={`pass__face${initials ? "" : " is-empty"}`} key={initials}>
            {initials.toUpperCase() || <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="4" /><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" /></svg>}
          </span>
          <b className={`pass__name${name ? "" : " is-empty"}`} key={"n" + name}>{name || "Your name"}</b>
          <span className={`pass__where${where ? "" : " is-empty"}`} key={"w" + where}>{where || "Your city"}</span>
          <dl className="pass__rows">
            <div><dt>Helps with</dt><dd>{f.roles.length ? f.roles.map((r) => <i key={r}>{SHORT[r]}</i>) : <i className="is-empty">Choose below</i>}</dd></div>
            <div><dt>Time</dt><dd key={"t" + time}>{time ?? <span className="is-empty">Any amount</span>}</dd></div>
          </dl>
        </div>
        <div className="pass__foot"><span>Volunteer</span><i aria-hidden="true" /></div>
        <div className="pass__stamp" aria-hidden={!done}><b>Welcome</b><span>{joined}</span></div>
      </div>
    </div>
  );
}

/* ---------------- hero: the team, and a blank pass handed to you ---------------- */
function Hero() {
  return (
    <section className="vo-hero" id="top" aria-labelledby="voTitle">
      <img className="vo-hero__img" src={VOL_MEDIA.hero} alt="#TeamOrange volunteers in orange Penny Appeal shirts beside an event stall" fetchPriority="high" />
      <div className="vo-hero__shade" />
      <div className="vo-hero__copy">
        <div className="eyebrow vo-hero__eyebrow">Volunteer with us</div>
        <h1 id="voTitle">
          <span className="reveal-line"><span>Give the hours</span></span>{" "}
          <span className="reveal-line"><span><span className="box">you have</span></span></span>
        </h1>
        <p className="vo-hero__sub">#TeamOrange is our volunteer team, helping at events and in communities across the Caribbean. Join in as often as your time allows.</p>
        <div className="hero__ctas">
          <a className="btn" href="#join">Join #TeamOrange <Dots /></a>
          <a className="btn btn--ghost" href="#ways">Ways to help <Dots /></a>
        </div>
      </div>
      <a className="vo-hero__pass" href="#join" aria-label="Get your #TeamOrange pass"><Pass /></a>
    </section>
  );
}

/* ---------------- three ways to help; each adds itself to your pass ---------------- */
const ROLE_ICON: Record<string, ReactNode> = {
  events: <><path d="M10 24 20 10h24l10 14H10z" /><path d="M14 24v30M50 24v30M8 54h48M24 54V40h16v14" /></>,
  fundraiser: <><path d="M10 27v12h8l22 12V15L18 27h-8z" /><path d="M18 39l4 13h6l-3-11" /><path d="M47 25c3 3 3 13 0 16M52 20c6 6 6 20 0 26" /></>,
  partners: <><path d="M10 26h44v28H10z" /><path d="M6 16h52v10H6z" /><path d="M32 47s-9-5.5-9-11a5 5 0 0 1 9-2.6 5 5 0 0 1 9 2.6c0 5.5-9 11-9 11z" /></>,
  any: <><circle cx="32" cy="32" r="22" /><path d="M26 26a6 6 0 1 1 8.5 5.4c-1.7.8-2.5 2-2.5 3.8M32 42.5v.5" /></>,
};
function Ways({ roles, pick }: { roles: string[]; pick: (k: string) => void }) {
  return (
    <section className="vways container" id="ways" aria-labelledby="waysTitle">
      <div className="vways__head">
        <span className="vo-kicker">Ways to help</span>
        <Lines id="waysTitle" lines={["Three ways", <><em>to give</em> your time</>]} />
        <p className="lead">It all depends on how much time you can give, and how you want to help. Even a small change can make a big difference.</p>
      </div>
      <ol className="vways__list">
        {VOL_ROLES.map((r, i) => {
          const on = roles.includes(r.k);
          return (
            <li className="vrole" key={r.k}>
              <figure className="vrole__img"><img src={r.img} alt={r.alt} loading="lazy" /></figure>
              <div className="vrole__body">
                <span className="vrole__n">0{i + 1}</span>
                <h3>{r.name}</h3>
                <p>{r.line}</p>
                <a className={`vrole__go${on ? " is-on" : ""}`} href="#join" onClick={() => pick(r.k)}>
                  {on ? <>On your pass <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></> : <>I&apos;m in <Arrow /></>}
                </a>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------------- the journey ---------------- */
function Choice({ type, name, checked, onChange, children, className = "opt" }: { type: "checkbox" | "radio"; name: string; checked: boolean; onChange: () => void; children: ReactNode; className?: string }) {
  return (
    <label className={`${className}${checked ? " is-on" : ""}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} />
      {children}
      <i className="opt__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></i>
    </label>
  );
}

function Field({ name, label, err, ...rest }: { name: keyof Form; label: string; err?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`vf${err ? " is-bad" : ""}`}>
      <span>{label}</span>
      <input name={name} aria-invalid={err ? true : undefined} aria-describedby={err ? `${name}-err` : undefined} {...rest} />
      {err && <em className="vf__err" id={`${name}-err`}>{err}</em>}
    </label>
  );
}

function Journey({ f, set, step, setStep }: { f: Form; set: (p: Partial<Form>) => void; step: number; setStep: (n: number) => void }) {
  const [err, setErr] = useState<Errors>({});
  const [dir, setDir] = useState(1);
  const [sending, setSending] = useState(false);
  const [joined, setJoined] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const done = !!joined;

  // after a step change: focus its heading, bring the card into view if needed, and give the pass a swing
  useEffect(() => {
    if (!moved.current) return;
    headRef.current?.focus({ preventScroll: true });
    show("#journey");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swingRef.current?.animate([{ rotate: "0deg" }, { rotate: done ? "7deg" : "3.5deg" }, { rotate: done ? "-5deg" : "-2.5deg" }, { rotate: "1.5deg" }, { rotate: "0deg" }], { duration: done ? 1800 : 1300, easing: "ease-out" });
    }
  }, [step, done]);

  const go = (n: number) => { moved.current = true; setErr({}); setDir(n > step ? 1 : -1); setStep(n); };
  const edit = (p: Partial<Form>) => {
    set(p);
    const k = Object.keys(p)[0] as keyof Form;
    if (err[k]) setErr((e) => ({ ...e, [k]: undefined }));
  };

  const next = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const bad = check(step, f);
    if (Object.keys(bad).length) {
      setErr(bad);
      // focus the first field that needs attention
      const first = Object.keys(bad)[0];
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (step < STEPS.length - 1) return go(step + 1);
    setSending(true);
    if (!f.trap) await submitVolunteer(f); // a filled trap field means a bot: skip sending, show the same welcome
    setSending(false);
    moved.current = true;
    setJoined(`Joined ${new Date().toLocaleDateString("en-CA", { month: "long", year: "numeric" })}`);
  };

  const toggleRole = (k: string) => {
    if (k === VOL_ANY.k) return edit({ roles: f.roles.includes(k) ? [] : [k] });
    const rest = f.roles.filter((r) => r !== VOL_ANY.k);
    edit({ roles: rest.includes(k) ? rest.filter((r) => r !== k) : [...rest, k] });
  };

  const s = STEPS[step];
  const body = [
    <div className="opts" key="how">
      {[...VOL_ROLES, VOL_ANY].map((r) => (
        <Choice key={r.k} type="checkbox" name="roles" checked={f.roles.includes(r.k)} onChange={() => toggleRole(r.k)}>
          <svg className="opt__icon" viewBox="0 0 64 64" aria-hidden="true">{ROLE_ICON[r.k]}</svg>
          <b>{r.name}</b><span>{r.k === VOL_ANY.k ? VOL_ANY.line : r.line}</span>
        </Choice>
      ))}
    </div>,
    <div className="opts opts--time" key="when">
      {VOL_TIME.map((t, i) => (
        <Choice key={t.k} type="radio" name="time" checked={f.time === t.k} onChange={() => edit({ time: t.k })}>
          <span className="opt__meter" aria-hidden="true">{[0, 1, 2].map((m) => <i key={m} className={m <= i ? "is-on" : ""} />)}</span>
          <b>{t.name}</b><span>{t.line}</span>
        </Choice>
      ))}
    </div>,
    <div key="where">
      <fieldset className="provs">
        <legend className="vf__legend">Country</legend>
        {COUNTRIES.map((p) => (
          <Choice key={p} className="prov" type="radio" name="country" checked={f.country === p} onChange={() => edit({ country: p })}>
            <b>{p}</b>
          </Choice>
        ))}
      </fieldset>
      {err.country && <em className="vf__err">{err.country}</em>}
      <Field name="region" label="City or region" placeholder="e.g. Kingston" autoComplete="address-level2" value={f.region} onChange={(e) => edit({ region: e.target.value })} err={err.region} />
    </div>,
    <div className="vfields" key="you">
      <div className="vfields__row">
        <Field name="first" label="First name" autoComplete="given-name" value={f.first} onChange={(e) => edit({ first: e.target.value })} err={err.first} />
        <Field name="last" label="Last name" autoComplete="family-name" value={f.last} onChange={(e) => edit({ last: e.target.value })} err={err.last} />
      </div>
      <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" value={f.email} onChange={(e) => edit({ email: e.target.value })} err={err.email} />
      <Field name="phone" label="Cellphone" type="tel" autoComplete="tel" inputMode="tel" placeholder="(876) 555-0123" value={f.phone} onChange={(e) => edit({ phone: e.target.value })} err={err.phone} />
    </div>,
    <div key="promise">
      <ul className="code">{VOL_CODE.map((c) => <li key={c}>{c}</li>)}</ul>
      <a className="code__more" href={VOL_CODE_URL} target="_blank" rel="noopener noreferrer">Read the full code <Arrow /></a>
      <label className={`agree${f.code ? " is-on" : ""}${err.code ? " is-bad" : ""}`}>
        <input type="checkbox" name="code" checked={f.code} onChange={(e) => edit({ code: e.target.checked })} aria-describedby={err.code ? "code-err" : undefined} />
        <i className="opt__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></i>
        <span>I&apos;ve read Penny Appeal Caribbean&apos;s Volunteer Code of Conduct and Ethics, and I agree to it.</span>
      </label>
      {err.code && <em className="vf__err" id="code-err">{err.code}</em>}
      <label className="trap" aria-hidden="true">Leave this empty<input name="trap" tabIndex={-1} autoComplete="off" value={f.trap} onChange={(e) => set({ trap: e.target.value })} /></label>
    </div>,
  ][step];

  return (
    <div className="join__grid">
      <div className="join__aside">
        <span className="vo-kicker">Sign up</span>
        <Lines id="joinTitle" lines={["Get your", <><em>#TeamOrange</em> pass</>]} />
        <p className="join__lead">Five quick questions, about a minute. Your pass fills in as you go.</p>
        <div className="join__pass" ref={swingRef}><Pass f={f} done={done} joined={joined} /></div>
      </div>

      <form className={`journey${done ? " is-done" : ""}`} id="journey" ref={formRef} noValidate onSubmit={next} aria-labelledby="joinTitle">
        {!done ? (
          <>
            <ol className="journey__rail" style={{ "--p": step / (STEPS.length - 1) } as CSSProperties}>
              {STEPS.map((st, i) => (
                <li key={st.label} className={i < step ? "is-done" : i === step ? "is-on" : ""}>
                  <button type="button" disabled={i >= step} onClick={() => go(i)} aria-current={i === step ? "step" : undefined} aria-label={`Step ${i + 1}: ${st.label}${i < step ? ", done, go back to it" : ""}`}>
                    <b>{i < step ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg> : i + 1}</b><span>{st.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="journey__step" key={step} style={{ "--dir": dir } as CSSProperties}>
              <p className="journey__count">Step {step + 1} of {STEPS.length}</p>
              <h3 ref={headRef} tabIndex={-1}>{s.title}</h3>
              <p className="journey__hint">{s.hint}</p>
              {body}
              {step < 2 && (err.roles || err.time) && <em className="vf__err" role="alert">{err.roles || err.time}</em>}
            </div>
            <div className="journey__nav">
              {step > 0 ? <button type="button" className="journey__back" onClick={() => go(step - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>Back</button> : <span />}
              <button type="submit" className={`btn${sending ? " is-busy" : ""}`} aria-busy={sending}>
                {sending ? "Sending" : step < STEPS.length - 1 ? "Continue" : "Join #TeamOrange"} <Dots />
              </button>
            </div>
          </>
        ) : (
          <div className="done" role="status">
            <span className="done__burst" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</span>
            <span className="journey__count">You&apos;re in</span>
            <h3 ref={headRef} tabIndex={-1}>Welcome to #TeamOrange, {f.first.trim()}.</h3>
            <p>We&apos;ll add <b>{f.phone.trim()}</b> to the #TeamOrange WhatsApp, so you&apos;ll hear about events near <b>{f.region.trim()}</b> as they come up.</p>
            <div className="done__ctas">
              <a className="btn" href="#next">What happens next <Dots /></a>
              <ShareButton />
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const data = { title: "Join #TeamOrange", text: "I just joined #TeamOrange, Penny Appeal's volunteer team. Come with me?", url: location.href.split("#")[0] };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
    } catch { /* closed the share sheet */ }
  };
  return <button type="button" className="btn btn--line" onClick={share}>{copied ? "Link copied" : "Bring a friend"} <Dots /></button>;
}

/* ---------------- after you sign up ---------------- */
const NEXT = [
  { h: "You'll hear from us", p: "We add you to the #TeamOrange WhatsApp, for real-time volunteer updates and event alerts.", icon: <><path d="M10 50l3-10a20 20 0 1 1 8 7z" /><path d="M24 26h16M24 34h10" /></> },
  { h: "Say yes to what suits you", p: "Pick the events and activities near you that fit your time, as often as you like.", icon: <><rect x="10" y="14" width="44" height="40" rx="6" /><path d="M10 26h44M22 8v10M42 8v10" /><path d="m25 40 5 5 10-10" /></> },
  { h: "Show up and help", p: "Join the team at events, community fundraisers and with our partners, in communities across the Caribbean.", icon: <><path d="M22 10 10 18l5 10 5-3v29h24V25l5 3 5-10-12-8c-1 4-5 7-10 7s-9-3-10-7z" /></> },
];
function Next() {
  return (
    <section className="vnext" id="next" aria-labelledby="nextTitle">
      <div className="container vnext__grid">
        <figure className="vnext__img"><img src={VOL_MEDIA.next} alt="A #TeamOrange volunteer collecting pledges along a full row of seats at an event" loading="lazy" /></figure>
        <div>
          <span className="vo-kicker">After you sign up</span>
          <Lines id="nextTitle" lines={["What happens", <em key="n">next</em>]} />
          <ol className="vnext__steps">
            {NEXT.map((n, i) => (
              <li key={n.h}>
                <span className="vnext__icon"><svg viewBox="0 0 64 64" aria-hidden="true">{n.icon}</svg><b>{i + 1}</b></span>
                <div><h3>{n.h}</h3><p>{n.p}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- more ways in ---------------- */
function More() {
  return (
    <section className="vmore container" aria-labelledby="moreTitle">
      <Lines id="moreTitle" lines={["More ways to", <><em>get involved</em></>]} />
      <ul className="vmore__list">
        {VOL_MORE.map((m) => (
          <li key={m.k}>
            <a href={m.href} {...(m.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <b>{m.k}</b><span>{m.line}</span><i aria-hidden="true"><Arrow /></i>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function VolunteerSite() {
  const [f, setF] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const set = (p: Partial<Form>) => setF((o) => ({ ...o, ...p }));
  // "I'm in" on a way to help puts it on the pass (the link itself scrolls to the journey)
  const pick = (k: string) => setF((o) => (o.roles.includes(k) ? o : { ...o, roles: [...o.roles.filter((r) => r !== VOL_ANY.k), k] }));

  useEffect(() => initVolunteerEffects(), []);
  return (
    <GiftProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Header base="/" />
      <main id="main" className="vo">
        <Hero />
        <Ways roles={f.roles} pick={pick} />
        <section className="join" id="join" aria-labelledby="joinTitle">
          <div className="container"><Journey f={f} set={set} step={step} setStep={setStep} /></div>
        </section>
        <Next />
        <More />
      </main>
      <Footer />
    </GiftProvider>
  );
}
