import { useEffect, useState } from "react";
import { api } from "./api.js";

export default function Datasets() {
  const [datasets, setDatasets] = useState([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState(null);
  const [cases, setCases] = useState([]);
  const [input, setInput] = useState("");
  const [expected, setExpected] = useState("");
  const [error, setError] = useState("");

  const loadDatasets = () =>
    api("/api/datasets").then((d) => setDatasets(d.datasets)).catch((e) => setError(e.message));
  const loadCases = (id) =>
    api(`/api/datasets/${id}/cases`).then((d) => setCases(d.cases)).catch((e) => setError(e.message));

  useEffect(() => { loadDatasets(); }, []);
  useEffect(() => { if (selected) loadCases(selected); else setCases([]); }, [selected]);

  async function createDataset(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/api/datasets", { method: "POST", body: { name } });
      setName("");
      loadDatasets();
    } catch (err) { setError(err.message); }
  }

  async function removeDataset(id) {
    if (!confirm("This will delete the dataset and all its test cases. Continue?")) return;
    try {
      await api(`/api/datasets/${id}`, { method: "DELETE" });
      if (selected === id) setSelected(null);
      loadDatasets();
    } catch (err) { setError(err.message); }
  }

  async function addCase(e) {
    e.preventDefault();
    setError("");
    try {
      await api(`/api/datasets/${selected}/cases`, { method: "POST", body: { input, expected } });
      setInput(""); setExpected("");
      loadCases(selected);
    } catch (err) { setError(err.message); }
  }

  async function removeCase(id) {
    try {
      await api(`/api/datasets/${selected}/cases/${id}`, { method: "DELETE" });
      loadCases(selected);
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Datasets</h2>
        <form onSubmit={createDataset} className="row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New dataset name" required />
          <button>Add</button>
        </form>
        <ul className="list">
          {datasets.map((d) => (
            <li key={d._id} className={selected === d._id ? "sel" : ""}>
              <span onClick={() => setSelected(d._id)}>{d.name}</span>
              <button className="ghost" onClick={() => removeDataset(d._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Test cases</h2>
        {!selected ? (
          <p className="muted">Select a dataset first</p>
        ) : (
          <>
            <form onSubmit={addCase} className="col">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Input (question)" required />
              <input value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Expected answer" required />
              <button>Add test case</button>
            </form>
            <table>
              <thead><tr><th>Input</th><th>Expected</th><th></th></tr></thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c._id}>
                    <td>{c.input}</td>
                    <td>{c.expected}</td>
                    <td><button className="ghost" onClick={() => removeCase(c._id)}>x</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
      {error && <p className="error">{error}</p>}
    </div>
  );
}