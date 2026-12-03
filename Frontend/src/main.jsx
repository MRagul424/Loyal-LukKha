
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";


import "./styles/global.css";
import "./styles/navbar.css";
import "./styles/home.css";
import "./styles/howItWorks.css";
import "./styles/features.css";
import "./styles/shops.css";
import "./styles/contact.css";
import "./styles/footer.css";
import "./styles/responsive.css";
import "./styles/auth.css";
import "./styles/register.css";

import { AuthProvider } from "./context/AuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
