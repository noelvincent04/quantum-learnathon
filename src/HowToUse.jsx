import { useState } from "react";

const css = `
.htu{margin:22px 0 28px;padding:28px 28px 24px;border:1px solid rgba(45,212,191,.35);border-radius:16px;background:rgba(45,212,191,.05);text-align:left}
.htu-title{margin:0 0 10px;font-size:22px;font-weight:600;line-height:1.35;display:inline;background:linear-gradient(transparent 62%,rgba(45,212,191,.35) 62%);padding:0 4px}
.htu-lead{margin:16px 0 26px;font-size:15px;line-height:1.8;opacity:.85;max-width:640px}
.htu-steps{list-style:none;margin:0 0 30px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.htu-step{display:flex;gap:12px;align-items:flex-start;padding:16px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:rgba(255,255,255,.03)}
.htu-num{flex:0 0 30px;height:30px;border-radius:50%;background:rgb(45,212,191);color:#04342c;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
.htu-step b{display:block;font-size:15px;margin-bottom:4px}
.htu-step span{display:block;font-size:13.5px;line-height:1.6;opacity:.8}
.htu-ask{margin:0 0 12px;font-size:15px;font-weight:600}
.htu-list{display:flex;flex-direction:column;gap:10px}
.htu-q{display:flex;width:100%;align-items:center;justify-content:space-between;gap:14px;text-align:left;font:inherit;font-size:15px;font-weight:500;color:inherit;cursor:pointer;padding:15px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.14);border-left:4px solid rgba(255,255,255,.14);background:rgba(255,255,255,.03);transition:background .2s,border-color .2s}
.htu-q:hover{background:rgba(45,212,191,.10);border-color:rgba(45,212,191,.5)}
.htu-q:focus-visible{outline:2px solid rgb(45,212,191);outline-offset:2px}
.htu-q.on{background:rgba(45,212,191,.18);border-color:rgb(45,212,191);font-weight:600}
.htu-icon{flex:0 0 26px;height:26px;border-radius:50%;border:1px solid rgb(45,212,191);color:rgb(45,212,191);display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1}
.htu-q.on .htu-icon{background:rgb(45,212,191);color:#04342c}
.htu-a{margin:0;padding:6px 18px 8px 22px;font-size:15px;line-height:1.85;opacity:.9;max-width:660px;animation:htufade .25s ease}
@keyframes htufade{from{opacity:0;transform:translateY(-4px)}to{opacity:.9;transform:none}}
@media (max-width:700px){.htu{padding:20px 16px}.htu-steps{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.htu-a{animation:none}.htu-q{transition:none}}
`;

const STEPS = [
  { t: "Pick a gate", d: "Tap H, X, Y, Z, S or T below." },
  { t: "Read its turns", d: "The angles β, γ and δ say how far each turn goes." },
  { t: "Trust the proof", d: "Multiply the turns back and the error is about 1e-16." },
];

const QA = [
  {
    q: "How can a gate be just three turns?",
    a: "Pick H and look at Step 1. It is Rz(3.142), then Ry(1.571), then Rz(0.000). Every single-qubit gate can be written this way. Only the three angles change.",
  },
  {
    q: "Why does Z need only one turn?",
    a: "Z does not change the chance of getting 0 or 1. It only twists the phase, and an Rz turn does exactly that. Click Z below and check Step 1: the middle Ry turn is 0.",
  },
  {
    q: "Why does a real IBM chip use only Rz and SX?",
    a: "Rz is virtual on IBM hardware, so it costs nothing. SX is a quarter turn around X. Mixed together they can build any single-qubit gate, and Step 2 shows how.",
  },
  {
    q: "What is that tiny 1e-16 error?",
    a: "Multiply the turns back together and you get the original gate, off by 0.0000000000000001. That is only computer rounding, so the answer is right.",
  },
];

export default function HowToUse() {
  const [open, setOpen] = useState(-1);

  return (
    <section className="htu" aria-label="How to use this panel">
      <style>{css}</style>

      <h3 className="htu-title">Every quantum gate is secretly three turns.</h3>
      <p className="htu-lead">
        Pick a gate below and watch it unfold into rotations, then into the exact moves a real
        IBM quantum chip can run.
      </p>

      <ol className="htu-steps">
        {STEPS.map((s, i) => (
          <li className="htu-step" key={s.t}>
            <div className="htu-num">{i + 1}</div>
            <div>
              <b>{s.t}</b>
              <span>{s.d}</span>
            </div>
          </li>
        ))}
      </ol>

      <p className="htu-ask">Curious? Tap a question.</p>
      <div className="htu-list">
        {QA.map((item, i) => {
          const on = open === i;
          return (
            <div key={item.q}>
              <button
                type="button"
                className={"htu-q" + (on ? " on" : "")}
                aria-expanded={on}
                onClick={() => setOpen(on ? -1 : i)}
              >
                <span>{item.q}</span>
                <span className="htu-icon" aria-hidden="true">{on ? "–" : "+"}</span>
              </button>
              {on && <p className="htu-a">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
