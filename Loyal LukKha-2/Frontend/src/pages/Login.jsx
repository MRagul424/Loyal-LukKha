import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BadgeCheck, CheckCircle, Coffee, Eye, EyeOff, IdCard, Lock, Mail, ShieldCheck, TriangleAlert, User } from "lucide-react";
import { useAuth } from "../context/useAuth";
import AuthShell from "../components/AuthShell";
import Confetti from "../components/Confetti";

const roleOptions = [
  { name: "Customer", description: "Stamps & rewards", icon: User },
  { name: "Staff", description: "Manage branch", icon: ShieldCheck },
  { name: "Cafe Owner", description: "Manage all branches", icon: Coffee },
];

const dashboardPath = {
  Customer: "/customer/dashboard",
  Staff: "/staff/dashboard",
  "Cafe Owner": "/owner/dashboard",
};

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const requested = location.state?.role || new URLSearchParams(location.search).get("role") || "";
  const initialRole = roleOptions.some((r) => r.name === requested) ? requested : "Customer";

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [credentials, setCredentials] = useState({ email: "", staffId: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((p) => ({ ...p, [name]: value }));
    setError("");
  };

  const changeRole = (next) => {
    setRole(next);
    setError("");
    setShowPassword(false);
    setCredentials({ email: "", staffId: "", password: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!role) {
      setError("Please select your account type.");
      return;
    }

    const loginDetails =
      role === "Staff"
        ? { staffId: credentials.staffId, password: credentials.password }
        : { email: credentials.email, password: credentials.password };

    const result = login(loginDetails, role);

    if (result?.success) {
      setLoggedInUser(result.user);
    } else {
      setError(result?.message || "Invalid login details. Please try again.");
    }
  };

  const handleContinue = () => {
    const targetRole = loggedInUser?.role || role;
    setLoggedInUser(null);
    navigate(dashboardPath[targetRole] || "/");
  };

  const isStaff = role === "Staff";
  const resolvedRole = loggedInUser?.role || role;

  return (
    <>
      <AuthShell
        title="Welcome"
        accent="back!"
        text="Pick up right where you left off across your Loyal LukKha cafe branches."
        benefits={["Branch-wise digital loyalty cards", "Live stamps and points tracking", "One login for Customer, Staff & Owner"]}
        stamps={5}
      >
        <header className="auth-head">
          <h2>Login to your account</h2>
          <p>Choose your role or sign in with your account details.</p>
        </header>

        <div className="role-tiles" role="radiogroup" aria-label="Account type">
          {roleOptions.map((r) => {
            const Icon = r.icon;
            const on = role === r.name;
            return (
              <button type="button" key={r.name} role="radio" aria-checked={on} className={`role-tile ${on ? "on" : ""}`} onClick={() => changeRole(r.name)}>
                <span className="rt-ico"><Icon size={20} /></span>
                <strong>{r.name}</strong>
                <small>{r.description}</small>
                {on && <BadgeCheck size={18} className="rt-check" />}
              </button>
            );
          })}
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isStaff ? (
            <div className="field">
              <label htmlFor="login-staff">Staff ID or Email</label>
              <div className="input">
                <IdCard size={19} />
                <input id="login-staff" name="staffId" placeholder="Enter your Staff ID or email" value={credentials.staffId} onChange={handleChange} autoComplete="username" />
              </div>
            </div>
          ) : (
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <div className="input">
                <Mail size={19} />
                <input id="login-email" name="email" type="email" placeholder={role === "Cafe Owner" ? "owner@example.com (dev: name@owner)" : "you@example.com"} value={credentials.email} onChange={handleChange} autoComplete="email" />
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="input">
              <Lock size={19} />
              <input id="login-password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={credentials.password} onChange={handleChange} autoComplete="current-password" />
              <button type="button" className="eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="alert alert-error" role="alert">
              <TriangleAlert size={18} /> {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            Login <ArrowRight size={20} />
          </button>
        </form>

        <p className="auth-switch">
          New customer to Loyal LukKha? <Link to="/register">Create an account</Link>
        </p>
      </AuthShell>

      {loggedInUser && (
        <div className="modal-overlay">
          <div className="modal-card" role="dialog" aria-modal="true">
            <Confetti />
            <div className="modal-ico ok"><CheckCircle size={32} /></div>
            <h3>Login successful</h3>
            <p>Welcome back, {loggedInUser.name}! Taking you to your {resolvedRole.toLowerCase()} dashboard.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={handleContinue}>
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Login;
