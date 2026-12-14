import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { runCircuit, getProbabilities, getBlochVector } from "./sim.js";
import BlochSphere from "./Blochsphere.jsx";
import Decomp from "./Decomp.jsx";
import Lessons from "./Lessons.jsx";
import CursorFX from "./CursorFX.jsx";
import "./App.css";

const GATES = ["H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ", "CNOT"];

function gateClass(name) {
  if (name === "H") return "g-h";
  if (name === "X" || name === "Y" || name === "Z") return "g-pauli";
  if (name === "S" || name === "T") return "g-phase";
  if (name === "CNOT") return "g-cnot";
  return "g-rot";
}

function cellFor(g, q) {
  if (g.gate === "CNOT") {
    if (q === g.control) return "●";
    if (q === g.target) return "⊕";
    return "";
  }
  if (g.target === q) {
    if (g.theta !== undefined) return g.gate + "(" + g.theta.toFixed(2) + ")";
    return g.gate;
  }
  return "";
}

function f3(v) {
  return (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);
}

function App() {
  const [numQubits, setNumQubits] = useState(2);
  const [gates, setGates] = useState([]);
  const [theta, setTheta] = useState(1.57);
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(null);

  const shownCount = step === null || step > gates.length ? gates.length : step;
  const state = runCircuit(numQubits, gates.slice(0, shownCount));
  const probs = getProbabilities(state);

  const shownQubit = selected < numQubits ? selected : 0;
  const vec = getBlochVector(state, numQubits, shownQubit);
  const length = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z);

  const chartData = [];
  for (let i = 0; i < probs.length; i++) {
    let label = i.toString(2);
    while (label.length < numQubits) {
      label = "0" + label;
    }
    chartData.push({ name: "|" + label + ">", prob: probs[i] });
  }

  const qubitList = [];
  for (let q = 0; q < numQubits; q++) {
    qubitList.push(q);
  }

  function addGate(name, qubit) {
    if (!name) return;
    const g = { gate: name, target: qubit };
    if (name === "CNOT") {
      if (numQubits < 2) return;
      g.control = qubit;
      g.target = (qubit + 1) % numQubits;
    }
    if (name === "RX" || name === "RY" || name === "RZ") {
      g.theta = theta;
    }
    setGates(gates.concat([g]));
    setStep(null);
  }

  function removeGate(index) {
    const copy = [];
    for (let i = 0; i < gates.length; i++) {
      if (i !== index) copy.push(gates[i]);
    }
    setGates(copy);
    setStep(null);
  }

  function changeQubits(n) {
    setNumQubits(n);
    setGates([]);
    setSelected(0);
    setStep(null);
  }

  function loadPreset(n, list) {
    setNumQubits(n);
    setGates(list);
    setSelected(0);
    setStep(null);
  }

  return (
    <div className="app">
      <CursorFX />
      <header className="hero">
        <div>
          <h1>QubitLab<span>Z</span></h1>
          <p className="tag">Learn quantum circuits by playing: from gates, to the Bloch sphere, to real hardware gates.</p>
        </div>
      </header>

      <div className="steps">
        <div className="stepcard"><b>1</b><span>Drag gates onto the qubit wires</span></div>
        <div className="stepcard"><b>2</b><span>Watch the sphere and bars update live</span></div>
        <div className="stepcard"><b>3</b><span>Break any gate into hardware gates</span></div>
      </div>

      <div className="main">
        <div className="col">
          <section className="card">
            <h2>Circuit builder</h2>
            <div className="row">
              <span className="label">Qubits</span>
              {[1, 2, 3].map((n) => (
                <button key={n} className={n === numQubits ? "on" : ""} onClick={() => changeQubits(n)}>{n}</button>
              ))}
              <button onClick={() => { setGates([]); setStep(null); }}>Clear circuit</button>
            </div>

            <div className="row">
              {GATES.map((name) => (
                <div
                  key={name}
                  className={"gate palette " + gateClass(name)}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("gate", name)}
                  onClick={() => addGate(name, 0)}
                >
                  {name}
                </div>
              ))}
            </div>

            <div className="row">
              <span className="label">Rotation angle: {theta.toFixed(2)} rad</span>
              <input type="range" min="0" max="6.28" step="0.01" value={theta}
                onChange={(e) => setTheta(parseFloat(e.target.value))} />
            </div>

            <div className="circuit">
              {qubitList.map((q) => (
                <div
                  key={q}
                  className="wire"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => addGate(e.dataTransfer.getData("gate"), q)}
                >
                  <span className="qlabel">q{q}</span>
                  <div className="line">
                    {gates.map((g, i) => (
                      <div key={i} className={"slot" + (i >= shownCount ? " dim" : "")} onClick={() => removeGate(i)}>
                        {cellFor(g, q) !== "" ? <div className={"gate " + gateClass(g.gate)}>{cellFor(g, q)}</div> : null}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {gates.length === 0 && <p className="hint">Drag a gate here, or click one in the palette to add it to q0.</p>}
            </div>

            <div className="row">
              <span className="label">Step through: {shownCount} / {gates.length} gates applied</span>
              <input type="range" min="0" max={gates.length} step="1" value={shownCount}
                onChange={(e) => { const v = parseInt(e.target.value); setStep(v >= gates.length ? null : v); }} />
            </div>
          </section>

          <section className="card">
            <h2>Lessons and presets</h2>
            <Lessons gates={gates} shownCount={shownCount} numQubits={numQubits} onLoad={loadPreset} />
          </section>
        </div>

        <div className="col">
          <section className="card">
            <h2>Bloch sphere</h2>
            <div className="row">
              <span className="label">Show qubit</span>
              {qubitList.map((q) => (
                <button key={q} className={q === shownQubit ? "on" : ""} onClick={() => setSelected(q)}>q{q}</button>
              ))}
            </div>
            <div className="sphere-wrap">
              <BlochSphere vec={vec} />
            </div>
            <div className="coords">
              <div><i>x</i>{f3(vec.x)}</div>
              <div><i>y</i>{f3(vec.y)}</div>
              <div><i>z</i>{f3(vec.z)}</div>
              <div><i>length</i>{f3(length)}</div>
            </div>
            <p className="note">
              {length > 0.999
                ? "Pure state: the arrow touches the sphere."
                : "The arrow is inside the sphere: this qubit is entangled with another one."}
            </p>
            <p className="sub">Drag the sphere to rotate it.</p>
          </section>
        </div>
      </div>

      <div className="main2">
        <section className="card">
          <h2>Measurement probabilities</h2>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#9ab" />
                <YAxis domain={[0, 1]} stroke="#9ab" />
                <Tooltip
                  formatter={(v) => (v * 100).toFixed(1) + "%"}
                  contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8 }}
                  cursor={{ fill: "rgba(79,209,197,0.08)" }}
                />
                <Bar dataKey="prob" fill="#4fd1c5" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h2>Statevector</h2>
          <table>
            <tbody>
              {state.map((a, i) => (
                <tr key={i}>
                  <td>{chartData[i].name}</td>
                  <td>{f3(a.re)} + {f3(a.im)}i</td>
                  <td>{(probs[i] * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card">
        <h2>Unitary decomposition</h2>
        <Decomp />
      </section>

      <footer className="foot">Built during the Quantum Learn-a-thon · custom JavaScript statevector simulator · React + Three.js</footer>
    </div>
  );
}

export default App;