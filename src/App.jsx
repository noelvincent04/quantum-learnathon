import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { runCircuit, getProbabilities, getBlochVector } from "./sim.js";
import BlochSphere from "./Blochsphere.jsx";
import Decomp from "./Decomp.jsx";
import Lessons from "./Lessons.jsx";
import "./App.css";

const GATES = ["H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ", "CNOT"];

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
      <h1>QubitLabZ</h1>
      <p className="sub">Drag a gate onto a qubit wire. Click a gate in the circuit to remove it.</p>

      <div className="row">
        <span>Qubits:</span>
        {[1, 2, 3].map((n) => (
          <button key={n} className={n === numQubits ? "on" : ""} onClick={() => changeQubits(n)}>{n}</button>
        ))}
        <button onClick={() => { setGates([]); setStep(null); }}>Clear circuit</button>
      </div>

      <div className="row">
        {GATES.map((name) => (
          <div
            key={name}
            className="gate palette"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("gate", name)}
            onClick={() => addGate(name, 0)}
          >
            {name}
          </div>
        ))}
      </div>

      <div className="row">
        <span>Rotation angle: {theta.toFixed(2)} rad</span>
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
                  {cellFor(g, q) !== "" ? <div className="gate">{cellFor(g, q)}</div> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        <span>Step through: {shownCount} / {gates.length} gates applied</span>
        <input type="range" min="0" max={gates.length} step="1" value={shownCount}
          onChange={(e) => { const v = parseInt(e.target.value); setStep(v >= gates.length ? null : v); }} />
      </div>

      <Lessons gates={gates} shownCount={shownCount} onLoad={loadPreset} />

      <h3>Bloch sphere</h3>
      <div className="row">
        <span>Show qubit:</span>
        {qubitList.map((q) => (
          <button key={q} className={q === shownQubit ? "on" : ""} onClick={() => setSelected(q)}>q{q}</button>
        ))}
      </div>
      <div className="bloch-row">
        <BlochSphere vec={vec} />
        <div className="bloch-info">
          <p>x = {vec.x.toFixed(3)}</p>
          <p>y = {vec.y.toFixed(3)}</p>
          <p>z = {vec.z.toFixed(3)}</p>
          <p>Arrow length = {length.toFixed(3)}</p>
          <p className="sub">
            {length > 0.999
              ? "Pure state: the arrow touches the sphere."
              : "Arrow is inside the sphere: this qubit is entangled with another one."}
          </p>
        </div>
      </div>

      <h3>Probabilities</h3>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <XAxis dataKey="name" stroke="#9ab" />
            <YAxis domain={[0, 1]} stroke="#9ab" />
            <Tooltip />
            <Bar dataKey="prob" fill="#4fd1c5" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h3>Statevector</h3>
      <table>
        <tbody>
          {state.map((a, i) => (
            <tr key={i}>
              <td>{chartData[i].name}</td>
              <td>{a.re.toFixed(3)} + {a.im.toFixed(3)}i</td>
              <td>{(probs[i] * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Decomp />
    </div>
  );
}

export default App;