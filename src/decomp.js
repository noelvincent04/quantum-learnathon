// src/decomp.js  -- single-qubit unitary decomposition
// U = e^(i*alpha) * Rz(beta) * Ry(gamma) * Rz(delta)
function c(re, im) { return { re: re, im: im }; }
function cMul(a, b) { return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
function cAdd(a, b) { return c(a.re + b.re, a.im + b.im); }
function cAbs(a) { return Math.sqrt(a.re * a.re + a.im * a.im); }
function cArg(a) { return Math.atan2(a.im, a.re); }
function expi(t) { return c(Math.cos(t), Math.sin(t)); }

export function matMul(A, B) {
  const R = [[c(0, 0), c(0, 0)], [c(0, 0), c(0, 0)]];
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 2; k++) R[i][j] = cAdd(R[i][j], cMul(A[i][k], B[k][j]));
  return R;
}

export function rzMat(t) { return [[expi(-t / 2), c(0, 0)], [c(0, 0), expi(t / 2)]]; }
export function ryMat(t) {
  const cs = Math.cos(t / 2), sn = Math.sin(t / 2);
  return [[c(cs, 0), c(-sn, 0)], [c(sn, 0), c(cs, 0)]];
}
export function sxMat() {
  return [[c(0.5, 0.5), c(0.5, -0.5)], [c(0.5, -0.5), c(0.5, 0.5)]];
}

export function isUnitary(U, tol) {
  const t = tol || 1e-6;
  const Ud = [[c(U[0][0].re, -U[0][0].im), c(U[1][0].re, -U[1][0].im)],
              [c(U[0][1].re, -U[0][1].im), c(U[1][1].re, -U[1][1].im)]];
  const P = matMul(Ud, U);
  return Math.abs(P[0][0].re - 1) < t && Math.abs(P[1][1].re - 1) < t &&
         cAbs(P[0][1]) < t && cAbs(P[1][0]) < t &&
         Math.abs(P[0][0].im) < t && Math.abs(P[1][1].im) < t;
}

export function zyzDecompose(U) {
  const det = cAdd(cMul(U[0][0], U[1][1]), cMul(c(-1, 0), cMul(U[0][1], U[1][0])));
  const alpha = cArg(det) / 2;
  const ph = expi(-alpha);
  const v00 = cMul(ph, U[0][0]);
  const v10 = cMul(ph, U[1][0]);
  const gamma = 2 * Math.atan2(cAbs(v10), cAbs(v00));
  let sum = 0;   // beta + delta
  let diff = 0;  // beta - delta
  if (cAbs(v00) > 1e-9) sum = -2 * cArg(v00);
  if (cAbs(v10) > 1e-9) diff = 2 * cArg(v10);
  const beta = (sum + diff) / 2;
  const delta = (sum - diff) / 2;
  return { alpha: alpha, beta: beta, gamma: gamma, delta: delta };
}

// gate lists are in TIME ORDER (first gate applied first)
export function zyzGates(d) {
  return [
    { name: "Rz", angle: d.delta },
    { name: "Ry", angle: d.gamma },
    { name: "Rz", angle: d.beta },
  ];
}

// IBM native: Rz(b+pi) SX Rz(g+pi) SX Rz(d)  (equal up to global phase)
export function nativeGates(d) {
  return [
    { name: "Rz", angle: d.delta },
    { name: "SX" },
    { name: "Rz", angle: d.gamma + Math.PI },
    { name: "SX" },
    { name: "Rz", angle: d.beta + Math.PI },
  ];
}

export function gateListToMatrix(list) {
  let M = [[c(1, 0), c(0, 0)], [c(0, 0), c(1, 0)]];
  for (let k = 0; k < list.length; k++) {
    const g = list[k];
    let G;
    if (g.name === "Rz") G = rzMat(g.angle);
    else if (g.name === "Ry") G = ryMat(g.angle);
    else G = sxMat();
    M = matMul(G, M);
  }
  return M;
}

// biggest entry difference after removing the global phase
export function distanceUpToPhase(A, B) {
  let ref = null;
  for (let i = 0; i < 2 && !ref; i++)
    for (let j = 0; j < 2 && !ref; j++)
      if (cAbs(A[i][j]) > 1e-6) ref = [i, j];
  const a = A[ref[0]][ref[1]], b = B[ref[0]][ref[1]];
  const p = cMul(a, c(b.re, -b.im));
  const phase = expi(cArg(p));
  let worst = 0;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const bb = cMul(phase, B[i][j]);
      worst = Math.max(worst, Math.hypot(A[i][j].re - bb.re, A[i][j].im - bb.im));
    }
  return worst;
}