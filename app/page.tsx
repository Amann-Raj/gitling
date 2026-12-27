"use client";
import { useState, useRef, useEffect, FormEvent } from "react";
import {
  Apple,
  PawPrint,
  Sparkles,
  RotateCcw,
  Pencil,
  Zap,
  Smile,
  ArrowRight,
  Mail,
  GitCommitHorizontal,
  GitMerge,
  CircleX,
  Star,
  BookPlus,
  Moon,
  Check,
  IdCard,
  Volume2,
  VolumeX,
  MousePointer2,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { CuriousPet, QuestionIcon } from "./questions";
import { ScrollPet } from "./scroll-pet";
import { SiteHeader, SiteFooter } from "./navigation";
import { SkyGarden } from "./garden";
import { Pet, Heart, pets } from "./pet";
import { AdoptionScreen, remember, restore, type Adoption } from "./adoption";
import { personalities } from "./card-art";
import { WaitlistCount, useWaitlistCount } from "./waitlist-count";

const events = [
  [
    "Push commit",
    "Finally, some food!",
    "More code? Delicious.",
    "Another typo fixed?",
    "Pushed to main",
  ],
  [
    "Merge PR",
    "We actually shipped!",
    "Only took 14 reviews.",
    "Even the tests agree?!",
    "Pull request merged",
  ],
  [
    "Fail build",
    "It worked locally, right?",
    "Love a red dashboard.",
    "Who needs tests anyway?",
    "Build failed",
  ],
  [
    "Star repo",
    "We’re famous now!",
    "Hi, Mom!",
    "Did you star it yourself?",
    "Star added",
  ],
  [
    "New repo",
    "Another side project?",
    "This one’s the one.",
    "Finish the last one!",
    "Created a repository",
  ],
  [
    "Go idle",
    "Wake me when you ship.",
    "Productivity break?",
    "I’ll finish it myself.",
    "Away from keyboard",
  ],
];
const icons = [GitCommitHorizontal, GitMerge, CircleX, Star, BookPlus, Moon];
const colors = [
  "#258545",
  "#8947cd",
  "#d74436",
  "#db9106",
  "#3875cf",
  "#65627a",
];
const features = [
  [
    "At home on GitHub",
    "Your pet follows your cursor around the repo and naps when you step away.",
  ],
  [
    "A cheer for every merge",
    "Merge a pull request and your companion celebrates right on the page.",
  ],
  [
    "A tap on the shoulder",
    "Get a nudge when a build fails or a pull request needs your review.",
  ],
  [
    "A little friendly fire",
    "Start another side project and hear what your pet thinks about it.",
  ],
  [
    "Grows with your code",
    "Watch your companion grow as you commit code and ship new features.",
  ],
  [
    "A pet with your style",
    "Pick a pet, give it a name and choose how playful or sarcastic it gets.",
  ],
] as const;

function FeatureScene({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <div className="mini-repo">
          <div>
            <GitHub /> hello-world
          </div>
          <i />
          <i />
          <i />
          <Pet />
          <MousePointer2 fill="#fff" size={24} />
        </div>
      );
    case 1:
      return (
        <>
          <div className="mini-merge">
            <GitMerge size={16} />
            Merged
          </div>
          <div className="party-pet">
            <Pet id={1} act={1} />
          </div>
          <svg
            className="sprinkles"
            viewBox="0 0 240 120"
            fill="none"
            strokeWidth="4"
          >
            <path
              stroke="#fb9e29"
              d="M30 36l6 6m145-28v8m36 23-6 7M99 93l-5 7"
            />
            <path stroke="#9c76ec" d="M51 93l-6 4m79-66 5 6M209 87l5 4" />
            <path stroke="#37bc98" d="M65 21l-3 8m132 70 3 7m-173-34-7 2" />
            <path
              stroke="#fd7797"
              d="M150 20l-4 7m-51 8 5-5m34 52-5 5m78-61 5-4"
            />
          </svg>
        </>
      );
    case 2:
      return (
        <>
          <div className="mini-alert">
            <CircleX size={21} fill="#df5443" color="white" />
            Build failed
          </div>
          <div className="alert-pet">
            <Pet id={2} act={2} />
            <b>!</b>
          </div>
        </>
      );
    case 3:
      return (
        <>
          <div className="sassy">
            <Pet id={1} act={4} />
          </div>
          <div className="bubble">
            Another side
            <br />
            project?
          </div>
        </>
      );
    case 4:
      return (
        <>
          <div className="level">
            <Pet />
            <ChevronsRight />
            <Pet />
            <ChevronsRight />
            <Pet act={1} />
          </div>
          <div className="xp">
            <i />
          </div>
          <span className="xp-star">
            <Spark />
          </span>
        </>
      );
    default:
      return (
        <div className="lineup">
          <Pet id={2} />
          <Pet />
          <Pet id={1} />
          <Heart />
        </div>
      );
  }
}

const questions = [
  [
    "What is Gitling?",
    "Gitling is a pixel pet for GitHub. We’re building a browser extension so your pet can snack on commits, celebrate merges and react when a build fails.",
  ],
  [
    "Can I install it now?",
    "The extension is still in development. You can try the demo above without installing anything, or join the waitlist for beta access.",
  ],
  [
    "Will Gitling be free?",
    "We plan to offer a free version with optional paid companions and accessories.",
  ],
  [
    "Which browsers will it support?",
    "We’re building for Chrome first. Other browsers are on our wish list.",
  ],
  [
    "Do I need to connect my GitHub account?",
    "No. This demo uses simulated events. It has no access to your GitHub account or source code. Our goal is for the extension to work without collecting your code.",
  ],
  [
    "What happens when I join?",
    "We save your email and companion choice for beta invitations and launch updates. Invitations will go out in batches.",
  ],
];
function Spark() {
  return (
    <svg
      viewBox="0 0 13 15"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d="M6 0h1v3h1v2h2v1h3v2h-3v1H8v2H7v3H6v-3H5V9H3V8H0V6h3V5h2V3h1z" />
    </svg>
  );
}
function GitHub() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-label="GitHub">
      <path
        fill="currentColor"
        d="M12 .5a11.8 11.8 0 0 0-3.73 23c.6.12.81-.26.81-.57v-2.2c-3.3.71-4-1.39-4-1.39-.53-1.37-1.32-1.74-1.32-1.74-1.08-.73.08-.72.08-.72 1.19.08 1.82 1.23 1.82 1.23 1.06 1.82 2.78 1.29 3.46.99.1-.77.41-1.29.75-1.59-2.64-.3-5.41-1.32-5.41-5.88 0-1.3.46-2.36 1.22-3.19-.12-.3-.53-1.5.11-3.15 0 0 1-.32 3.26 1.22a11.25 11.25 0 0 1 5.93 0c2.26-1.54 3.26-1.22 3.26-1.22.65 1.65.24 2.85.12 3.15.76.83 1.22 1.89 1.22 3.19 0 4.57-2.78 5.58-5.43 5.88.43.37.81 1.1.81 2.21v3.21c0 .32.22.7.82.58A11.8 11.8 0 0 0 12 .5Z"
      />
    </svg>
  );
}
function Confetti() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          className="confetti"
          key={i}
          style={{
            background: colors[i % 6],
            left: ((i * 47) % 100) + "%",
            animationDelay: (i % 7) * 0.06 + "s",
          }}
        />
      ))}
    </div>
  );
}
export default function Page() {
  const { count, afterSignup } = useWaitlistCount();
  const [id, choose] = useState(0),
    [act, setAct] = useState(-1),
    [tick, setTick] = useState(0),
    [repo, setRepo] = useState(0),
    [stars, setStars] = useState(0);
  const [names, setNames] = useState(pets.map((p) => p.name)),
    [size, resize] = useState(100),
    [voice, speak] = useState(0),
    [energy, pace] = useState(1),
    [sound, mute] = useState(false),
    [movement, move] = useState(0),
    [pos, follow] = useState(0);
  const [scrollPet, setScrollPet] = useState(true);
  useEffect(() => {
    try {
      setScrollPet(localStorage.getItem("gitling-scroll-pet") !== "off");
    } catch {}
  }, []);
  function toggleScrollPet(on: boolean) {
    setScrollPet(on);
    try {
      localStorage.setItem("gitling-scroll-pet", on ? "on" : "off");
    } catch {}
  }
  const [nearPet, approach] = useState(false);
  const [email, edit] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [card, joined] = useState<Adoption | null>(null),
    [showCard, displayCard] = useState(false),
    [awake, wake] = useState(false);
  const reopen = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  function openCards() {
    returnTo.current = document.activeElement as HTMLElement;
    displayCard(true);
  }
  useEffect(() => {
    const saved = restore();
    if (!saved) return;
    joined(saved);
    choose(saved.id);
    setNames(saved.names);
    speak(saved.voice);
  }, []);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pet = pets[id],
    name = names[id].trim() || pet.name;
  useEffect(() => () => clearTimeout(timer.current), []);
  function switchPet(i: number) {
    choose(i);
    clearTimeout(timer.current);
    setAct(-1);
    follow(0);
  }
  function react(i: number) {
    clearTimeout(timer.current);
    setAct(i);
    setTick((t) => t + 1);
    if (i === 4) setRepo((r) => r + 1);
    if (i === 3) setStars((s) => s + 1);
    if (sound && window.AudioContext) {
      const a = new AudioContext(),
        o = a.createOscillator(),
        g = a.createGain();
      o.type = "square";
      o.frequency.value = 440;
      o.frequency.setValueAtTime(i === 2 ? 260 : 659, a.currentTime + 0.075);
      o.connect(g);
      g.connect(a.destination);
      g.gain.value = 0.032;
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.21);
      o.onended = () => {
        void a.close();
      };
      o.start();
      o.stop(a.currentTime + 0.22);
    }
    timer.current = setTimeout(() => setAct(-1), 4400);
  }
  async function signup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const atBottom = Boolean(e.currentTarget.closest("#join"));
    const website = new FormData(e.currentTarget).get("website");
    fail("");
    wait(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          pet: pet.name,
          website,
        }),
      });
      if (!res.ok) {
        fail(
          res.status === 400
            ? "Check your email address."
            : res.status === 429
              ? "Too many attempts. Try again in 10 minutes."
              : "Couldn’t save your spot. Please try again shortly.",
        );
        return;
      }
      const data = await res.json();
      const receipt: Adoption = {
        id,
        voice,
        serial: data.serial,
        names: names.map((n, i) => n.trim() || pets[i].name),
      };
      remember(receipt);
      joined(receipt);
      afterSignup();
      edit("");
      returnTo.current = null;
      displayCard(true);
      if (atBottom)
        requestAnimationFrame(() => {
          returnTo.current = document.getElementById("bottom-card");
        });
      react(6);
    } catch {
      fail("Check your connection and try again.");
    } finally {
      wait(false);
    }
  }
  function form(bottom = false) {
    return card ? (
      <div className="success" role="status">
        {!bottom && <b>You’re on the waitlist!</b>}
        <div className="flex justify-center">
          <button
            id={bottom ? "bottom-card" : "intro-card"}
            ref={bottom ? undefined : reopen}
            onClick={openCards}
          >
            <IdCard /> View adoption cards <ArrowRight />
          </button>
        </div>
        {count !== null && (
          <p className="hint">
            <WaitlistCount count={count} />
          </p>
        )}
      </div>
    ) : (
      <>
        <form
          onSubmit={signup}
          className="signup"
          onMouseEnter={() => bottom && approach(true)}
          onMouseLeave={() => bottom && approach(false)}
          onFocus={() => wake(true)}
          onBlur={() => wake(false)}
        >
          <Mail size={20} />
          <input
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            hidden
            aria-hidden="true"
          />
          <input
            aria-label="Email address"
            required
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              edit(e.target.value);
              fail("");
            }}
          />
          <button disabled={busy} className="black">
            {busy ? "Joining…" : "Join waitlist"}
            <ArrowRight size={17} />
          </button>
        </form>
        <p role="status" className={"hint " + (error ? "error" : "")}>
          {error ||
            (count !== null ? (
              <>
                <WaitlistCount count={count} />
                <span className="waitlist-note">No spam.</span>
              </>
            ) : bottom ? (
              "Early access updates only. No spam."
            ) : (
              "Free to join. No spam, ever."
            ))}
        </p>
      </>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader openCards={card ? openCards : undefined} />
      <main
        style={
          { "--speed": ["3s", "1.8s", ".72s"][energy] } as React.CSSProperties
        }
      >
        <section className="hero wrap" aria-labelledby="hero-heading">
          <div className="intro">
            <h1 id="hero-heading">
              A little friend <br className="desktop-break" />
              that <br className="phone-break" />
              lives on <br className="desktop-break" />
              <em>GitHub.</em>
            </h1>
            <p className="subtitle">
              Gitling is a pixel pet that snacks on commits, celebrates merges,
              and naps when you do.
            </p>
            {form()}
          </div>
          <div
            className="repository"
            id="demo"
            role="region"
            aria-label="Interactive GitHub demo"
          >
            <div className="repohead">
              <GitHub />
              <span>you</span>
              <span className="slash">/</span>
              <strong>{repo ? "project-" + repo : "hello-world"}</strong>
              {stars > 0 && (
                <span className="star-count" aria-label={stars + " stars"}>
                  <Star size={14} fill="#ffc74b" color="#b47600" />
                  {stars}
                </span>
              )}
              <div className="demo-tools">
                <button
                  title={sound ? "Mute sound" : "Enable sound"}
                  aria-label="Demo sound"
                  aria-pressed={sound}
                  onClick={() => mute(!sound)}
                >
                  {sound ? <Volume2 /> : <VolumeX />}
                </button>
                <button
                  title="Reset demo"
                  aria-label="Reset demo"
                  onClick={() => {
                    clearTimeout(timer.current);
                    setRepo(0);
                    setStars(0);
                    setAct(-1);
                    setTick(0);
                    follow(0);
                  }}
                >
                  <RotateCcw />
                </button>
              </div>
            </div>
            <div
              className={"field mood-" + act}
              onPointerMove={(e) => {
                if (movement === 2) {
                  const b = e.currentTarget.getBoundingClientRect();
                  follow(((e.clientX - b.left) / b.width) * 2 - 1);
                }
              }}
              onPointerLeave={() => follow(0)}
            >
              <div className="land" />
              <div
                aria-live="polite"
                className="bubble"
                key={"line" + tick + id}
              >
                {act === -1
                  ? "Hi, I’m " + name + "!"
                  : act === 6
                    ? "You’re in!"
                    : events[act][voice + 1]}
              </div>
              <button
                className="cycle prev"
                title="Previous companion"
                aria-label="Previous companion"
                onClick={() => switchPet((id + pets.length - 1) % pets.length)}
              >
                <ChevronLeft />
              </button>
              <button
                className="cycle next"
                title="Next companion"
                aria-label="Next companion"
                onClick={() => switchPet((id + 1) % pets.length)}
              >
                <ChevronRight />
              </button>
              <div
                className={"actor " + (movement === 1 ? "wander" : "")}
                style={{ transform: "translateX(" + pos * 42 + "px)" }}
              >
                <button
                  aria-label={"Play with " + name}
                  onClick={() => react(act === -1 ? 3 : (act + 1) % 6)}
                  className="mascot"
                  style={{ width: size + "%" }}
                >
                  <div key={tick + "-" + id} className={"response r" + act}>
                    <Pet id={id} act={act} />
                  </div>
                </button>
                {act === 5 ? (
                  <span className="zzz">Zzz</span>
                ) : (
                  act !== 2 && <Heart />
                )}
                {(act === 1 || act === 6) && <Confetti key={tick} />}
              </div>
            </div>
            <div className="demo-bottom">
              <div className="demo-label">
                <span>
                  <i />
                  Interactive demo
                </span>
                <span className="event-text" role="status" key={tick}>
                  {act >= 0 && act < 6
                    ? events[act][4]
                    : act === 6
                      ? "Welcome aboard!"
                      : "Try an action ↓"}
                </span>
              </div>
              <div className="commands">
                {events.map(([label], i) => {
                  const Icon = icons[i];
                  return (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={act === i}
                      key={label}
                      onClick={() => react(i)}
                      style={{ "--tone": colors[i] } as React.CSSProperties}
                    >
                      <Icon size={18} strokeWidth={2.3} />
                      {label}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
        <section className="wrap content" id="features">
          <div className="kicker">Planned features</div>
          <h2>
            Tiny companion. <em>Big personality.</em>
          </h2>
          <div className="featuregrid">
            {features.map(([title, desc], i) => (
              <article key={title}>
                <div className={"scene scene-" + i} aria-hidden="true">
                  <FeatureScene index={i} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="wrap content" id="companions">
          <div className="kicker">Companions</div>
          <h2>
            Make a <em>little friend.</em>
          </h2>
          <div className="studio">
            <div className="pet-picker">
              <div
                className={"habitat sky-" + id}
                onPointerMove={(e) => {
                  if (movement === 2) {
                    const b = e.currentTarget.getBoundingClientRect();
                    follow(((e.clientX - b.left) / b.width) * 2 - 1);
                  }
                }}
                onPointerLeave={() => follow(0)}
              >
                <SkyGarden id={id} />
                <div
                  className="bubble"
                  aria-live="polite"
                  key={id + "-" + voice + "-" + tick}
                >
                  {act >= 0 && act < 6
                    ? events[act][voice + 1]
                    : voice === 0
                      ? pet.line
                      : events[id][voice + 1]}
                </div>
                <button
                  aria-label={"Play with " + name + " in preview"}
                  className={"garden-pet " + (movement === 1 ? "wander" : "")}
                  style={{
                    transform: "translateX(" + pos * 42 + "px)",
                    width: size * 1.29,
                  }}
                  onClick={() => react(act === 3 ? 1 : 3)}
                >
                  <div className={"response r" + act} key={id + "-" + tick}>
                    <Pet id={id} act={act} />
                  </div>
                </button>
                <div className="pet-info">
                  <strong>{name}</strong>
                  <span>
                    {pet.trait} {pet.species}
                  </span>
                </div>
                <div className="pet-facts">
                  <span>
                    <Sparkles />
                    {pet.move}
                  </span>
                  <span>
                    <Apple />
                    {pet.food}
                  </span>
                </div>
              </div>
              <div
                className="choices"
                role="group"
                aria-label="Choose a companion"
              >
                {pets.map((p, i) => (
                  <button
                    key={p.name}
                    aria-pressed={id === i}
                    onClick={() => switchPet(i)}
                  >
                    <Pet id={i} />
                    {p.name}
                    {id === i && (
                      <i>
                        <Check size={10} strokeWidth={3} />
                      </i>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="settings">
              <div className="settings-head">
                <h3>Customize</h3>
                <button
                  className="reset-pet"
                  onClick={() => {
                    clearTimeout(timer.current);
                    setAct(-1);
                    resize(100);
                    pace(1);
                    speak(0);
                    move(0);
                    follow(0);
                    mute(false);
                    toggleScrollPet(true);
                    setNames(names.map((n, i) => (i === id ? pet.name : n)));
                  }}
                >
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>
              <div className="tuning">
                <label className="rename">
                  Name
                  <input
                    placeholder={pet.name}
                    maxLength={12}
                    value={names[id]}
                    onChange={(e) =>
                      setNames(
                        names.map((n, i) => (i === id ? e.target.value : n)),
                      )
                    }
                  />
                  <Pencil size={14} />
                </label>
                <label className="scale-label">
                  Size <span>{size}%</span>
                  <input
                    aria-label="Size"
                    type="range"
                    min={70}
                    max={130}
                    value={size}
                    onChange={(e) => resize(+e.target.value)}
                    style={
                      {
                        "--amount": ((size - 70) / 60) * 100 + "%",
                      } as React.CSSProperties
                    }
                  />
                </label>
              </div>
              {(
                [
                  ["Energy", ["Lazy", "Normal", "Hyper"], energy, pace, Zap],
                  ["Personality", personalities, voice, speak, Smile],
                  [
                    "Movement",
                    ["Stay", "Wander", "Follow cursor"],
                    movement,
                    move,
                    MousePointer2,
                  ],
                ] as const
              ).map(([label, opts, index, set, Icon]) => (
                <fieldset key={label}>
                  <legend>
                    <Icon size={15} />
                    {label}
                  </legend>
                  <div className="segments">
                    {opts.map((o, i) => (
                      <button
                        key={o}
                        aria-pressed={i === index}
                        onClick={() => {
                          set(i);
                          follow(0);
                          clearTimeout(timer.current);
                          setAct(-1);
                        }}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <button
                role="switch"
                aria-checked={scrollPet}
                className="sound-toggle"
                onClick={() => toggleScrollPet(!scrollPet)}
              >
                <PawPrint size={16} />
                Follow on scroll
                <i />
              </button>
              <button
                role="switch"
                aria-checked={sound}
                className="sound-toggle"
                onClick={() => mute(!sound)}
              >
                {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}Sound
                effects
                <i />
              </button>
              <a href="#demo" className="black">
                Try {name} in the demo <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>
        <section className="wrap content faq" id="faq">
          <div className="kicker">FAQ</div>
          <h2>
            Curious about <em>Gitling?</em>
          </h2>
          <div className="faq-list">
            <CuriousPet id={id} />
            {questions.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  <QuestionIcon index={i} />
                  {q}
                  <span className="faq-toggle" aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section
          className="wrap text-center"
          id="join"
          aria-labelledby="join-heading"
        >
          <div className="night-panel">
            <svg
              className="crescent"
              viewBox="0 0 18 18"
              aria-hidden="true"
              shapeRendering="crispEdges"
            >
              <path
                fill="#ffcb75"
                d="M7 0h3v2H8v2H7v5h2v2h2v1h5v-1h2v2h-2v2h-2v2H5v-1H3v-2H1v-3H0V6h1V4h2V2h2V1h2z"
              />
              <path
                fill="#fff2c1"
                d="M7 0h3v1H7v3H5v6h2v2h3v2h5v1H5v-1H3v-3H1V6h1V4h2V2h3z"
              />
            </svg>
            <span className="night-star">
              <Spark />
            </span>
            <span className="night-star">
              <Spark />
            </span>
            <div className="invitation">
              <div className="kicker">
                {card ? "Waitlist confirmed" : "Early access"}
              </div>
              <h2 id="join-heading">
                {card ? (
                  <>
                    See you on <em>GitHub!</em>
                  </>
                ) : (
                  <>
                    Don’t leave me <em>waiting.</em>
                  </>
                )}
              </h2>
              {!card && (
                <p className="subtitle">
                  Join the waitlist to bring {name} to your GitHub.
                </p>
              )}
              {form(true)}
            </div>
            <div
              className="sleep"
              aria-hidden="true"
              onMouseEnter={() => approach(true)}
              onMouseLeave={() => approach(false)}
            >
              <div className={card ? "r1" : ""}>
                <Pet id={id} act={card ? 1 : awake || nearPet ? -1 : 5} />
              </div>
              <span className="snooze">
                Z<sup>z</sup>
              </span>
              <Heart />
            </div>
            <svg
              className="fire"
              viewBox="0 0 24 28"
              aria-hidden="true"
              shapeRendering="crispEdges"
            >
              <path fill="#592b31" d="M1 22h6v1h10v-1h6v5H1z" />
              <path fill="#d88144" d="M2 22h5v1h10v-1h5v2h-4v1H6v-1H2z" />
              <g>
                <path
                  fill="#ff582a"
                  d="M3 19v-7h2v2h2V9h3V6h1V2h2v3h2v5h2v5h2v-4h2v9h-2v2H5v-3z"
                />
                <path
                  fill="#ffac31"
                  d="M6 20v-4h3v-4h3V8h1v5h2v4h3v4h-2v2H8v-3z"
                />
                <path fill="#fff1a5" d="M9 22v-3h2v-3h2v2h2v5H9z" />
              </g>
            </svg>
          </div>
        </section>
        {scrollPet && (
          <ScrollPet key={id} id={id} name={name} size={size} energy={energy} />
        )}
      </main>
      <SiteFooter />
      {card && showCard && (
        <AdoptionScreen
          card={card}
          count={count}
          onClose={() => {
            displayCard(false);
            requestAnimationFrame(() =>
              (returnTo.current || reopen.current)?.focus({
                preventScroll: true,
              }),
            );
          }}
        />
      )}
    </MotionConfig>
  );
}
