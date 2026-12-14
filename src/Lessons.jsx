import { useState } from "react";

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
    name: "Superposition", n: 1,
    gates: [{ gate: "H", target: 0 }],
    text: "H on |0> gives 50% |0> and 50% |1>. The arrow lies on the equator.",
  },
  {
    name: "Phase (H, Z)", n: 1,
    gates: [{ gate: "H", target: 0 }, { gate: "Z", target: 0 }],
    text: "The bars stay 50/50 after Z, but the arrow flips from |+> to |->. Phase is invisible in probabilities, but visible on the sphere.",
  },
  {
    name: "Bell state", n: 2,
    gates: [{ gate: "H", target: 0 }, { gate: "CNOT", control: 0, target: 1 }],
    text: "H then CNOT gives (|00> + |11>)/sqrt2. Measure one qubit and you know the other. Each qubit's arrow shrinks to the centre: that is entanglement.",
  },
  {
    name: "GHZ state", n: 3,
    gates: [
      { gate: "H", target: 0 },
      { gate: "CNOT", control: 0, target: 1 },
      { gate: "CNOT", control: 1, target: 2 },
    ],
    text: "Three qubits all entangled: (|000> + |111>)/sqrt2. Only the all-0 and all-1 outcomes are possible.",
  },
];

export default function Lessons({ gates, shownCount, onLoad }) {
  const [note, setNote] = useState("");
  const last = shownCount > 0 ? gates[shownCount - 1] : null;

  return (
    <div className="lessons">
      <h3>Lessons and presets</h3>
      <div className="row">
        {PRESETS.map((p) => (
          <button key={p.name} onClick={() => { onLoad(p.n, p.gates); setNote(p.text); }}>{p.name}</button>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
      {last && (
        <p className="note">
          <b>Last gate: {last.gate}{last.theta !== undefined ? " (" + last.theta.toFixed(2) + " rad)" : ""}.</b>{" "}
          {INFO[last.gate]}
        </p>
      )}
      {!last && <p className="sub">Add a gate or pick a preset to see an explanation here.</p>}
    </div>
  );
}