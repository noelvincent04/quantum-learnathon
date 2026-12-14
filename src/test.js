import { runCircuit, getProbabilities, getBlochVector } from "./sim.js";

const bell = runCircuit(2, [
  { gate: "H", target: 0 },
  { gate: "CNOT", control: 0, target: 1 },
]);
console.log("Bell probs (want 0.5, 0, 0, 0.5):", getProbabilities(bell));
console.log("Bell qubit 0 Bloch (want all 0):", getBlochVector(bell, 2, 0));

const plus = runCircuit(1, [{ gate: "H", target: 0 }]);
console.log("H|0> Bloch (want x=1):", getBlochVector(plus, 1, 0));

const one = runCircuit(1, [{ gate: "X", target: 0 }]);
console.log("X|0> Bloch (want z=-1):", getBlochVector(one, 1, 0));