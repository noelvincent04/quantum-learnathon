const INFO = {
  H: "Hadamard: puts the qubit into an equal superposition. From |0> the arrow swings to the equator (|+>).",
  X: "Pauli-X: the quantum NOT gate. It flips |0> to |1>, a half turn around the X axis.",
  Y: "Pauli-Y: a half turn around the Y axis. It flips the qubit and also changes its phase.",
  Z: "Pauli-Z: a half turn around the Z axis. It changes the phase of |1> but not the probabilities.",
  S: "S gate: a quarter turn around the Z axis (90 degree phase shift).",
  T: "T gate: an eighth turn around the Z axis (45 degree phase shift). Needed for universal quantum computing.",
  RX: "RX: rotates the arrow around the X axis by the angle you picked.",
  RY: "RY: rotates the arrow around the Y axis by the angle you picked.",
  RZ: "RZ: rotates the arrow around the Z axis by the angle you picked. It changes phase only, so the bars don't move.",
  CNOT: "CNOT: flips the target qubit only if the control qubit is 1. With the control in superposition it creates entanglement.",
};

const PRESETS = [
  {
    name: "Superposition", icon: "|+⟩", color: "#4fd1c5", n: 1,
    gates: [{ gate: "H", target: 0 }],
    text: "H on |0> gives 50% |0> and 50% |1>. The qubit is in both states until you measure it.",
    look: [
      "Both bars sit at 50%",
      "The Bloch arrow lies on the equator, pointing at |+>",
      "The arrow still touches the sphere: a pure state",
    ],
  },
  {
    name: "Phase (H, Z)", icon: "φ", color: "#a78bfa", n: 1,
    gates: [{ gate: "H", target: 0 }, { gate: "Z", target: 0 }],
    text: "Z changes the phase, not the probabilities. Phase is invisible in the bars, but the sphere shows it.",
    look: [
      "The bars stay at 50% after Z",
      "The arrow flips from |+> to |->",
      "Drag the step slider to watch the flip happen",
    ],
  },
  {
    name: "Bell state", icon: "Φ+", color: "#f472b6", n: 2,
    gates: [{ gate: "H", target: 0 }, { gate: "CNOT", control: 0, target: 1 }],
    text: "H then CNOT gives (|00> + |11>)/sqrt2. Measure one qubit and you instantly know the other.",
    look: [
      "Only |00> and |11> appear, at 50% each",
      "Each qubit's arrow shrinks to the centre: that is entanglement",
      "Neither qubit has a definite state on its own",
    ],
  },
  {
    name: "GHZ state", icon: "GHZ", color: "#fb923c", n: 3,
    gates: [
      { gate: "H", target: 0 },
      { gate: "CNOT", control: 0, target: 1 },
      { gate: "CNOT", control: 1, target: 2 },
    ],
    text: "Three qubits all entangled: (|000> + |111>)/sqrt2. Only the all-0 and all-1 outcomes are possible.",
    look: [
      "Only |000> and |111> appear, at 50% each",
      "Switch the Bloch sphere between q0, q1 and q2: each arrow is at the centre",
      "It extends the Bell idea to three qubits",
    ],
  },
];

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export default function Lessons({ gates, shownCount, onLoad }) {
  // a preset counts as "active" only while the circuit still matches it exactly
  const active = PRESETS.find((p) => same(p.gates, gates)) || null;
  const last = shownCount > 0 ? gates[shownCount - 1] : null;

  return (
    <div className="lessons">
      <h3>Lessons and presets</h3>

      <div className="qz-presets">
        {PRESETS.map((p) => {
          const isActive = active !== null && active.name === p.name;
          return (
            <button
              key={p.name}
              className={"qz-preset" + (isActive ? " active" : "")}
              style={{ "--c": p.color }}
              aria-pressed={isActive}
              onClick={() => onLoad(p.n, p.gates)}
            >
              <span className="qz-ico">{p.icon}</span>
              <span>
                <span className="qz-name">{p.name}</span>
                <span className="qz-meta">{p.n} qubit{p.n > 1 ? "s" : ""}, {p.gates.length} gate{p.gates.length > 1 ? "s" : ""}</span>
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="qz-card" key={active.name} style={{ "--c": active.color }}>
          <div className="qz-card-title">
            <span className="qz-ico">{active.icon}</span>
            <b>{active.name}</b>
          </div>
          <p>{active.text}</p>
          <div className="qz-look-title">What to look for</div>
          <ul className="qz-look">
            {active.look.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      )}

      {last && (
        <div className="qz-step" key={shownCount + last.gate}>
          <b>Step {shownCount}: {last.gate}{last.theta !== undefined ? " (" + last.theta.toFixed(2) + " rad)" : ""}</b>
          <span>{INFO[last.gate]}</span>
        </div>
      )}

      {!active && !last && (
        <p className="sub">Pick a preset, or drag a gate onto a wire, to see an explanation here.</p>
      )}
    </div>
  );
}