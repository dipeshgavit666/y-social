import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { GrainBackground } from "./components/backdrop";
import App from "./App.tsx";
import { BrowserRouter, Routes, Route } from "react-router";
import { ErrorPage } from "./pages/Error.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="relative min-h-dvh">
        <GrainBackground fixed dim />
        <main className="relative z-10 text-foreground">
          <Routes>
            <Route path="/*" element={<App />} />
            <Route path="/error" element={<ErrorPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  </StrictMode>,
);
