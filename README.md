# QubitLabZ

An interactive quantum circuit playground built for the Quantum Learn-a-thon, **Track 7: Qubits and Circuit Generation**. Drag gates onto qubit wires and watch the circuit, the Bloch sphere and the measurement probabilities update together.

**Live demo:** https://quantum-learnathon.vercel.app

![Bell state](docs/bell.png)

## What it does

- **Circuit builder:** drag-and-drop H, X, Y, Z, S, T, RX, RY, RZ and CNOT on 1 to 3 qubits, with an angle slider for rotation gates.
- **Three synced views:** the circuit, a 3D Bloch sphere, and a live probability chart plus statevector table.
- **Step-through:** scrub a slider to replay the circuit one gate at a time.
- **Entanglement made visible:** for an entangled qubit the Bloch arrow shrinks toward the centre, because its reduced state is mixed.
- **Phase made visible:** the phase presets show gates that change the arrow without changing the bars.
- **Presets and lessons:** Superposition, Phase, Bell and GHZ states build themselves, and every gate has a plain-English caption.
- **Unitary decomposition:** enter any 2x2 unitary (or pick a preset). It is split into Rz, Ry, Rz, then rewritten in IBM native gates (Rz and SX), with a check that multiplies the gates back and compares to the original.

![Phase](docs/phase.png)
![Decomposition](docs/decomp.png)

## How it works

- **Simulator:** a custom JavaScript statevector simulator (`src/sim.js`). Qubit 0 is the rightmost bit, the same convention as Qiskit.
- **Bloch vector:** computed from the reduced density matrix of the chosen qubit, so it also works for entangled states.
- **Decomposition:** `U = e^(i*alpha) Rz(beta) Ry(gamma) Rz(delta)`. Native form: `Rz(beta+pi) SX Rz(gamma+pi) SX Rz(delta)`, equal up to global phase.

## Testing

- The Bell state gives |00> and |11> at 50% each, and the GHZ state gives |000> and |111> at 50% each.
- Every decomposition is multiplied back and compared with the original matrix. The error is around 1e-16.

## Tech stack

React, Vite, Three.js (Bloch sphere), Recharts (probability chart), deployed on Vercel.

## Run locally

```bash
git clone https://github.com/noelvincent04/quantum-learnathon.git
cd quantum-learnathon
npm install
npm run dev
```

## Team

| Name | Reg. no. |
| --- | --- |
| Noel Vincent (GitHub: noelvincent04) | 26BQC1081 |
| Prathik P | 26BQ1054 |
| Deepak Raj K | 26BQC1046 |
| Sharvesh V | 26BDS1136 |

## Use of AI tools

We used AI assistance (Claude) for code and debugging. The team chose the design and features, tested the app and understands the code.

All code was written during the event on 14 December 2026.
