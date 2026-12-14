const INFO = {
  H: { name: "Hadamard", text: "Puts the qubit into an equal superposition. From |0> the arrow swings to the equator (|+>)." },
  X: { name: "Pauli-X", text: "The quantum NOT gate. It flips |0> to |1>, a half turn around the X axis." },
  Y: { name: "Pauli-Y", text: "A half turn around the Y axis. It flips the qubit and also changes its phase." },
  Z: { name: "Pauli-Z", text: "A half turn around the Z axis. It changes the phase of |1> but not the probabilities." },
  S: { name: "S gate", text: "A quarter turn around the Z axis (a 90 degree phase shift)." },
  T: { name: "T gate", text: "An eighth turn around the Z axis (a 45 degree phase shift). Needed for universal quantum computing." },
  RX: { name: "X rotation", text: "Rotates the arrow around the X axis by the angle you picked." },
  RY: { name: "Y rotation", text: "Rotates the arrow around the Y axis by the angle you picked." },
  RZ: { name: "Z rotation", text: "Rotates the arrow around the Z axis by the angle you picked. It changes phase only, so the bars don't move." },
  CNOT: { name: "Controlled-NOT", text: "Flips the target qubit only if the control qubit is 1. With the control in superposition it creates entanglement." },
};

const PRESETS = [
  {
    name: "Superposition", icon: "|+>", color: "#4fd1c5", n: 1,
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

const CSS = `
.qzl { display: flex; flex-direction: column; gap: 12px; text-align: left; }
.qzl-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
@media (max-width: 480px) { .qzl-grid { grid-template-columns: 1fr; } }

.qzl-preset {
  display: flex; flex-direction: row; align-items: center; gap: 12px;
  width: 100%; text-align: left; cursor: pointer;
  background: #0f172a; color: #e6edf3; padding: 12px 14px; border-radius: 12px;
  border: 1px solid #1f2937; border-left: 4px solid var(--c);
  transition: transform .15s ease, box-shadow .2s ease, border-color .2s ease, background .2s ease;
}
.qzl-preset:hover { transform: translateY(-2px); border-color: var(--c); box-shadow: 0 8px 20px -10px var(--c); }
.qzl-preset:active { transform: scale(.98); }
.qzl-preset.active {
  background: #16233a;
  background: color-mix(in srgb, var(--c) 16%, #0f172a);
  border-color: var(--c);
  box-shadow: 0 0 0 1px var(--c), 0 0 26px -4px var(--c);
}
.qzl-ico {
  flex: none; width: 46px; height: 46px; box-sizing: border-box;
  display: flex; align-items: center; justify-content: center;
  border-radius: 12px; font-weight: 700; font-size: 14px; color: var(--c);
  background: #0b1220; border: 1px solid var(--c);
}
.qzl-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.qzl-name { display: block; font-size: 15px; font-weight: 600; }
.qzl-meta { display: block; font-size: 12px; color: #8b98a5; }

.qzl-card {
  padding: 16px 18px; border-radius: 14px; border: 1px solid var(--c);
  background: #16233a;
  background: linear-gradient(135deg, color-mix(in srgb, var(--c) 14%, #0f172a), #0f172a 70%);
  animation: qzl-in .35s ease;
}
.qzl-head { display: flex; align-items: center; gap: 12px; }
.qzl-head h4 { margin: 0; font-size: 18px; }
.qzl-desc { margin: 12px 0 14px; color: #cbd5e1; line-height: 1.5; }
.qzl-lookt { margin: 0 0 6px; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--c); }
.qzl-look { list-style: none; margin: 0; padding: 0; }
.qzl-look li { position: relative; padding: 4px 0 4px 24px; color: #e6edf3; }
.qzl-look li::before { content: "✓"; position: absolute; left: 0; color: var(--c); font-weight: