import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import "./styles/global.css";
import "./styles/site.css";
import "./styles/pages.css";
import "./styles/auth.css";
import "./styles/dashboard.css";
import "./styles/motion.css";
import "./styles/premium.css";
import "./styles/extras.css";
import "./styles/hero.css";
import "./styles/portal.css";

import { AuthProvider } from "./context/AuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
