
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Features from "./pages/Features";
import Shops from "./pages/Shops";
import Contact from "./pages/Contact";

import Login from "./pages/Login";
import Register from "./pages/Register";

import CustomerDashboard from "./pages/CustomerDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";

import { useAuth } from "./context/AuthContext";
import SiteEffects from "./components/SiteEffects";
import Splash from "./components/Splash";

function CustomerRoute() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "Customer") {
    return <Navigate to="/" replace />;
  }

  return <CustomerDashboard />;
}

function StaffRoute() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "Staff") {
    return <Navigate to="/" replace />;
  }

  return <StaffDashboard />;
}

function OwnerRoute() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "Cafe Owner") {
    return <Navigate to="/" replace />;
  }

  return <OwnerDashboard />;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-fade">
      <Routes>
        {/* PUBLIC WEBSITE */}
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/features" element={<Features />} />
        <Route path="/shops" element={<Shops />} />
        <Route path="/contact" element={<Contact />} />

        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* CUSTOMER DASHBOARD */}
        <Route
          path="/customer/dashboard"
          element={<CustomerRoute />}
        />

        {/* STAFF DASHBOARD */}
        <Route
          path="/staff/dashboard"
          element={<StaffRoute />}
        />

        {/* OWNER DASHBOARD */}
        <Route
          path="/owner/dashboard"
          element={<OwnerRoute />}
        />

        {/* UNKNOWN ROUTES */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Splash />
      <SiteEffects />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
