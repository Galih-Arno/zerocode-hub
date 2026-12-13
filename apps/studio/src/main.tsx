import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
if (apiBase && typeof window !== "undefined") {
  const origFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string" && input.startsWith("/api/")) {
      return origFetch(`${apiBase}${input}`, init);
    }
    return origFetch(input, init);
  };
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
