import { useState } from "react";
import { api } from "./api.js";

export default function Auth({ onDone }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api(`/api/auth/${mode}`, { method: "POST", body: { email, password } });
      localStorage.setItem("token", data.token);
      onDone();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="wrap narrow">
      <h1>EvalLab</h1>
      <p className="muted">Test prompts across models, side by side.</p>
      <form onSubmit={submit} className="card col">
        <h2>{mode === "login" ? "Login" : "Signup"}</h2>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button>{mode === "login" ? "Login" : "Create account"}</button>
        {error && <p className="error">{error}</p>}
        <p className="muted link" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "Create a new account" : "Already have an account? Log in"}
        </p>
      </form>
    </div>
  );
}