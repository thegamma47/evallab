import { useEffect, useState } from "react";
import { api } from "./api.js";

const MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b"];

export default function Playground() {
  const [datasets, setDatasets] = useState([]);
  const [datasetId, setDatasetId] = useState("");
  const [prompt, setPrompt] = useState("Answer with only the answer, no extra words.");
  const [models, setModels] = useState(MODELS);
  const [usage, setUsage] = useState(null);
  const [run, setRun] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadUsage = () => api("/api/runs/usage").then(setUsage).catch(() => {});

  useEffect(() => {
    api("/api/datasets").then((d) => {
      setDatasets(d.datasets);
      if (d.datasets[0]) setDatasetId(d.datasets[0]._id);
    });
    loadUsage();
  }, []);

  const toggle = (m) =>
    setModels((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]));

  async function runIt() {
    setError(""); setRun(null); setLoading(true);
    try {
      const d = await api("/api/runs", { method: "POST", body: { datasetId, prompt, models } });
      setRun(d.run);
    } catch (e) { setError(e.message); }
    setLoading(false);
    loadUsage();
  }

  return (
    <div>
      <section className="card col">
        <div className="between">
          <h2>Run a prompt</h2>
          {usage && <span className="badge">{usage.remaining} / {usage.limit} calls left today</span>}
        </div>

        <label>Dataset</label>
        <select value={datasetId} onChange={(e) => setDatasetId(e.target.value)}>
          {datasets.length === 0 && <option value="">Create a dataset in the Datasets tab first</option>}
          {datasets.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>

        <label>System prompt</label>
        <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />

        <label>Models</label>
        <div className="row">
          {MODELS.map((m) => (
            <label key={m} className="check">
              <input type="checkbox" checked={models.includes(m)} onChange={() => toggle(m)} /> {m}
            </label>
          ))}
        </div>

        <button onClick={runIt} disabled={loading || !datasetId || models.length === 0 || !prompt}>
          {loading ? "Running..." : "Run"}
        </button>
        {error && <p className="error">{error}</p>}
      </section>

      {run && (
        <section className="card">
          <h2>Results</h2>
          <div className="row">
            {run.summary.map((s) => (
              <div key={s.model} className="stat">
                <b>{s.model}</b>
                <span>{s.passed} / {s.total} passed</span>
                <span className="muted">avg {s.avgLatencyMs} ms</span>
              </div>
            ))}
          </div>
          <table>
            <thead>
              <tr>
                <th>Input</th><th>Expected</th>
                {run.summary.map((s) => <th key={s.model}>{s.model}</th>)}
              </tr>
            </thead>
            <tbody>
              {run.results.map((r, i) => (
                <tr key={i}>
                  <td>{r.input}</td>
                  <td>{r.expected}</td>
                  {r.outputs.map((o) => (
                    <td key={o.model} className={o.pass ? "pass" : "fail"}>
                      {o.error ? `Error: ${o.error}` : o.output || "(empty)"}
                      <div className="muted">{o.pass ? "PASS" : "FAIL"} · {o.latencyMs} ms</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}