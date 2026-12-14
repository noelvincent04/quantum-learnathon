import { useState } from "react";

const teal = "rgb(45, 212, 191)";

const wrap = {
  border: "1px solid rgba(45, 212, 191, 0.35)",
  borderRadius: 14,
  padding: "16px 18px",
  margin: "14px 0 20px",
  background: "rgba(45, 212, 191, 0.06)",
};
const hook = { margin: 0, fontSize: 20, fontWeight: 600, lineHeight: 1.3 };
const sub = { margin: "6px 0 14px", fontSize: 14, lineHeight: 1.6, opacity: 0.8, maxWidth: 640 };
const steps = { display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 16px" };
const chip = {
  border: "1px solid rgba(45, 212, 191, 0.4)",
  borderRadius: 999,
  padding: "6px 12px",
  fontSize: 13,
};
const qBtn = {
  display: "flex",
  width: "100%",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
  textAlign: "left",
  background: "transparent",
  color: "inherit",
  border: "none",
  borderTop: "1px solid rgba(255, 255, 255, 0.1)",
  padding: "11px 2px",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: "inherit",
};
const ans = { margin: "0 0 12px", padding: "0 2px", fontSize: 14, lineHeight: 1.65, opacity: 0.85, maxWidth: 640 };

const QA = [
  {
    q: "How can a gate be just three turns?",
    a: "Pick H and look at Step 1. It is Rz(3.142), then Ry(1.571), then Rz(0). Any single-qubit gate can be written this way, only the three angles change.",
  },
  {
    q: "Why does Z need only one turn?",
    a: "Z does not change the chance of getting 0 or 1. It only twists the phase, and a single Rz turn does exactly that. Click Z and watch the other angles go quiet.",
  },
  {
    q: "Why does a real IBM chip use only Rz and SX?",
    a: "Rz is virtual on IBM hardware, so it is free and instant. SX is a quarter turn around X. Mixed together they can build any gate, and that is what Step 2 shows.",
  },
  {
    q: "What is that tiny 1e-16 error?",
    a: "Multiply the turns back together and you get the original gate, off by 0.0000000000000001. That is only computer rounding, so the answer is right.",
  },
];

export default function HowToUse() {
  const [open, setOpen] = useState(-1);

  return (
    <section style={wrap} aria-label="How to use this panel">
      <h3 style={hook}>Every quantum gate is secretly three turns.</h3>
      <p style={sub}>
        Pick a gate below and watch it unfold into rotations, then into the exact moves a
        real IBM quantum chip can run.
      </p>

      <div style={steps}>
        <span style={chip}>1. Pick a gate</span>
        <span style={chip}>2. Read its turns</span>
        <span style={chip}>3. Trust the proof</span>
      </div>

      {QA.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              style={qBtn}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span>{item.q}</span>
              <span style={{ color: teal, fontSize: 18, lineHeight: 1 }}>{isOpen ? "–" : "+"}</span>
            </button>
            {isOpen && <p style={ans}>{item.a}</p>}
          </div>
        );
      })}
    </section>
  );
}
