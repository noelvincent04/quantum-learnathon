import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { runCircuit, getProbabilities } from "./sim.js";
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

  const state = runCircuit(numQubits, gates);
  const probs = getProbabilities(state);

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
  }

  function removeGate(index) {
    const copy = [];
    for (let i = 0; i < gates.length; i++) {
      if (i !== index) copy.push(gates[i]);
    }
    setGates(copy);
  }

  function changeQubits(n) {
    setNumQubits(n);
    setGates([]);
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
        <button onClick={() => setGates([])}>Clear circuit</button>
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
                <div key={i} className="slot" onClick={() => removeGate(i)}>
                  {cellFor(g, q) !== "" ? <div className="gate">{cellFor(g, q)}</div> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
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
    </div>
  );
}

export default App;