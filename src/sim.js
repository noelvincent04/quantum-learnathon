// src/sim.js
// Complex numbers are objects like { re: 0.5, im: 0 }
// Qubit 0 is the rightmost bit (same as Qiskit). State index 3 = |11>
import { runCircuit, getProbabilities, getBlochVector } from "./sim.js";
import BlochSphere from "./Blochsphere.jsx";

function c(re, im) { return { re: re, im: im }; }
function cAdd(a, b) { return c(a.re + b.re, a.im + b.im); }
function cMul(a, b) {
  return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}
function cConj(a) { return c(a.re, -a.im); }
function cAbs2(a) { return a.re * a.re + a.im * a.im; }

function getBit(index, qubit) {
  return Math.floor(index / Math.pow(2, qubit)) % 2;
}

export function getGateMatrix(name, theta) {
  const r = 1 / Math.sqrt(2);
  if (theta === undefined) { theta = 0; }
  const cs = Math.cos(theta / 2);
  const sn = Math.sin(theta / 2);

  if (name === "H") return [[c(r, 0), c(r, 0)], [c(r, 0), c(-r, 0)]];
  if (name === "X") return [[c(0, 0), c(1, 0)], [c(1, 0), c(0, 0)]];
  if (name === "Y") return [[c(0, 0), c(0, -1)], [c(0, 1), c(0, 0)]];
  if (name === "Z") return [[c(1, 0), c(0, 0)], [c(0, 0), c(-1, 0)]];
  if (name === "S") return [[c(1, 0), c(0, 0)], [c(0, 0), c(0, 1)]];
  if (name === "T") return [[c(1, 0), c(0, 0)], [c(0, 0), c(r, r)]];
  if (name === "RX") return [[c(cs, 0), c(0, -sn)], [c(0, -sn), c(cs, 0)]];
  if (name === "RY") return [[c(cs, 0), c(-sn, 0)], [c(sn, 0), c(cs, 0)]];
  if (name === "RZ") return [[c(cs, -sn), c(0, 0)], [c(0, 0), c(cs, sn)]];
  return null;
}

export function makeInitialState(n) {
  const size = Math.pow(2, n);
  const state = [];
  for (let i = 0; i < size; i++) {
    state.push(c(0, 0));
  }
  state[0] = c(1, 0);
  return state;
}

export function applySingleGate(state, n, matrix, target) {
  const size = state.length;
  const step = Math.pow(2, target);
  const newState = [];
  for (let i = 0; i < size; i++) {
    newState.push(state[i]);
  }
  for (let i = 0; i < size; i++) {
    if (getBit(i, target) === 0) {
      const j = i + step;
      const a0 = state[i];
      const a1 = state[j];
      newState[i] = cAdd(cMul(matrix[0][0], a0), cMul(matrix[0][1], a1));
      newState[j] = cAdd(cMul(matrix[1][0], a0), cMul(matrix[1][1], a1));
    }
  }
  return newState;
}

export function applyCNOT(state, n, control, target) {
  const size = state.length;
  const step = Math.pow(2, target);
  const newState = [];
  for (let i = 0; i < size; i++) {
    newState.push(state[i]);
  }
  for (let i = 0; i < size; i++) {
    if (getBit(i, control) === 1 && getBit(i, target) === 0) {
      const j = i + step;
      newState[i] = state[j];
      newState[j] = state[i];
    }
  }
  return newState;
}

// gates example:
// [{ gate: "H", target: 0 }, { gate: "CNOT", control: 0, target: 1 },
//  { gate: "RX", target: 0, theta: 1.57 }]
export function runCircuit(n, gates) {
  let state = makeInitialState(n);
  for (let k = 0; k < gates.length; k++) {
    const g = gates[k];
    if (g.gate === "CNOT") {
      state = applyCNOT(state, n, g.control, g.target);
    } else {
      const m = getGateMatrix(g.gate, g.theta);
      state = applySingleGate(state, n, m, g.target);
    }
  }
  return state;
}

export function getProbabilities(state) {
  const probs = [];
  for (let i = 0; i < state.length; i++) {
    probs.push(cAbs2(state[i]));
  }
  return probs;
}

// Bloch vector of one qubit (works even if it is entangled).
// Entangled qubit gives a vector shorter than 1.
export function getBlochVector(state, n, qubit) {
  const step = Math.pow(2, qubit);
  let rho00 = 0;
  let rho11 = 0;
  let rho01 = c(0, 0);
  for (let i = 0; i < state.length; i++) {
    if (getBit(i, qubit) === 0) {
      const j = i + step;
      rho00 = rho00 + cAbs2(state[i]);
      rho11 = rho11 + cAbs2(state[j]);
      rho01 = cAdd(rho01, cMul(state[i], cConj(state[j])));
    }
  }
  return { x: 2 * rho01.re, y: -2 * rho01.im, z: rho00 - rho11 };
}