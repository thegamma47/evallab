import { useState } from "react";
import Auth from "./Auth.jsx";
import Datasets from "./Datasets.jsx";
import Playground from "./Playground.jsx";
import "./App.css";

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem("token"));
  const [tab, setTab] = useState("playground");

  if (!authed) return <Auth onDone={() => setAuthed(true)} />;

  const logout = () => {
    localStorage.removeItem("token");
    setAuthed(false);
  };

  return (
    <div className="wrap">
      <header>
        <h1>EvalLab</h1>
        <nav>
          <button className={tab === "datasets" ? "on" : ""} onClick={() => setTab("datasets")}>Datasets</button>
          <button className={tab === "playground" ? "on" : ""} onClick={() => setTab("playground")}>Playground</button>
          <button className="ghost" onClick={logout}>Logout</button>
        </nav>
      </header>
      {tab === "datasets" ? <Datasets /> : <Playground />}
    </div>
  );
}