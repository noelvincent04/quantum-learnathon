import { useState } from "react";
import { zyzDecompose, zyzGates, nativeGates, gateListToMatrix, distanceUpToPhase, isUnitary } from "./decomp.js";

const R = 0.7071067811865476;
// each preset is [re00, im00, re01, im01, re10, im10, re11, im11]
const PRESETS = {
  H: [R, 0, R, 0, R, 0, -R, 0],
  X: [0, 0, 1, 0, 1, 0, 0, 0],
  Y: [0, 0, 0, -1, 0, 1, 0, 0],
  Z: [1, 0, 0, 0, 0, 0, -1, 0],
  S: [1, 0, 0, 0, 0, 0, 0, 1],
  T: [1, 0, 0, 0, 0, 0, R, R],
};

function fmtC(z) {
  return z.re.toFixed(3) + (z.im >= 0 ? "+" : "-") + Math.abs(z.im).toFixed(3) + "i";
}
function chip(g) {
  if (g.angle === undefined) return g.name;
  return g.name + "(" + g.angle.toFixed(3) + ")";
}

export default function Decomp() {
  const [vals, setVals] = useState(PRESETS.H.map(String));

  const nums = vals.map(parseFloat);
  const valid = nums.every((x) => !isNaN(x));
  let U = null, ok = false;
  if (valid) {
    U = [[{ re: nums[0], im: nums[1] }, { re: nums[2], im: nums[3] }],
         [{ re: nums[4], im: nums[5] }, { re: nums[6], im: nums[7] }]];
    ok = isUnitary(U, 1e-4);
  }

  let d = null, zyz = [], native = [], err1 = 0, err2 = 0;
  if (ok) {
    d = zyzDecompose(U);
    zyz = zyzGates(d);
    native = nativeGates(d);
    err1 = distanceUpToPhase(U, gateListToMatrix(zyz));
    err2 = distanceUpToPhase(U, gateListToMatrix(native));
  }

  function setVal(i, v) {
    const copy = vals.slice();
    copy[i] = v;
    setVals(copy);
  }

  const labels = ["U00 re", "U00 im", "U01 re", "U01 im", "U10 re", "U10 im", "U11 re", "U11 im"];

  return (
    <div className="decomp">
      <h2>Unitary decomposition</h2>
      <p className="sub">
        Every single-qubit gate is a rotation: U = e^(i·α) · Rz(β) · Ry(γ) · Rz(δ).
        Real IBM hardware only has Rz and SX, so we rewrite it again using those.
      </p>

      <div className="row">
        <span>Presets:</span>
        {Object.keys(PRESETS).map((k) => (
          <button key={k} onClick={() => setVals(PRESETS[k].map(String))}>{k}</button>
        ))}
      </div>

      <div className="mgrid">
        {labels.map((lab, i) => (
          <label key={i}>{lab}
            <input value={vals[i]} onChange={(e) => setVal(i, e.target.value)} />
          </label>
        ))}
      </div>

      {!valid && <p className="bad">Enter numbers only.</p>}
      {valid && !ok && <p className="bad">This matrix is not unitary (U†U is not the identity). A quantum gate must be unitary.</p>}

      {ok && (
        <div>
          <p className="sub">Matrix: [[{fmtC(U[0][0])}, {fmtC(U[0][1])}], [{fmtC(U[1][0])}, {fmtC(U[1][1])}]]</p>
          <p>α = {d.alpha.toFixed(3)} (global phase, has no physical effect)</p>
          <p>β = {d.beta.toFixed(3)}, γ = {d.gamma.toFixed(3)}, δ = {d.delta.toFixed(3)} rad</p>

          <h4>Step 1: rotation form (applied left to right)</h4>
          <div className="row">
            {zyz.map((g, i) => <div key={i} className="gate">{chip(g)}</div>)}
          </div>
          <p className="sub">Multiplied back, it matches U with error {err1.toExponential(1)}.</p>

          <h4>Step 2: IBM native gates (Rz and SX only)</h4>
          <div className="row">
            {native.map((g, i) => <div key={i} className="gate">{chip(g)}</div>)}
          </div>
          <p className="sub">Multiplied back, it matches U (up to global phase) with error {err2.toExponential(1)}.</p>
          <p className="sub">Rz is a virtual gate on IBM hardware (free, no pulse). SX is a quarter turn around X.</p>
        </div>
      )}
    </div>
  );
}