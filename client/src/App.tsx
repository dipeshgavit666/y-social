import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { GrainBackground } from "./components/backdrop";
import { ThemeToggle } from "@/components/theme-switcher";

type BackendResponse = {
  message: string;
  service: string;
  timestamp: string;
};

const API_URL =
  import.meta.env.VITE_API_URL ??
  "https://ysocial-backend-50048629338.development.catalystappsail.in";

function App() {
  const [data, setData] = useState<BackendResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const checkBackend = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/hello`);
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
      setData((await res.json()) as BackendResponse);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <div className="relative min-h-dvh">
      <GrainBackground fixed />
      <main className="relative z-10 text-foreground">
        <ThemeToggle />
        <h1>Y Social</h1>
        <p className="subtitle">
          Frontend (Slate) talking to Y Social backend (AppSail)
        </p>

        <div className="card">
          <span className="label">API URL</span>
          <code>{API_URL}</code>
        </div>

        <div className="card">
          <span className="label">Backend status</span>
          {loading && <p>Checking…</p>}
          {error && <p className="error">Error: {error}</p>}
          {data && (
            <>
              <p className="success">{data.message}</p>
              <p>Service: {data.service}</p>
              <p>Time: {data.timestamp}</p>
            </>
          )}
        </div>

        <button type="button" className="counter" onClick={checkBackend}>
          {loading ? "Checking…" : "Check backend again"}
        </button>
      </main>
    </div>
  );
}

export default App;
