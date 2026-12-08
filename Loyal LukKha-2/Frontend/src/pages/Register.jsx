import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, CheckCircle, Coffee, Eye, EyeOff, IdCard, Lock, Mail, Phone, ShieldCheck, TriangleAlert, User, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";
import Confetti from "../components/Confetti";

const roleOptions = [
  { name: "Customer", description: "Collect rewards", icon: User },
  { name: "Staff", description: "Serve customers", icon: ShieldCheck },
  { name: "Cafe Owner", description: "Grow your cafe", icon: Coffee },
];

const dashboardPath = {
  Customer: "/customer/dashboard",
  Staff: "/staff/dashboard",
  "Cafe Owner": "/owner/dashboard",
};

function strengthOf(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const strengthLabel = ["Too short", "Weak", "Okay", "Good", "Strong"];

function Register() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { register } = useAuth();

  const requested = params.get("role");
  const initialRole = roleOptions.some((r) => r.name === requested) ? requested : "Customer";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: initialRole,
    staffId: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);

  const strength = useMemo(() => strengthOf(formData.password), [formData.password]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please try again.");
      return;
    }
    if (formData.role === "Staff" && !formData.staffId.trim()) {
      setError("Please enter your Staff ID.");
      return;
    }

    const result = register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      staffId: formData.staffId,
      password: formData.password,
    });

    if (result.success) setSuccessOpen(true);
    else setError(result.message || "Unable to create your account.");
  };

  return (
    <>
      <AuthShell
        title="Join the"
        accent="Rewards Club"
        text="Create your free account in under a minute and start collecting."
        benefits={["Free for every customer", "Works across all shops", "Instant digital stamps"]}
        stamps={3}
      >
        <header className="auth-head">
          <h2>Create your account</h2>
          <p>Tell us who you are, then fill in your details.</p>
        </header>

        <div className="role-tiles" role="radiogroup" aria-label="Account type">
          {roleOptions.map((r) => {
            const Icon = r.icon;
            const on = formData.role === r.name;
            return (
              <button
                type="button"
                key={r.name}
                role="radio"
                aria-checked={on}
                className={`role-tile ${on ? "on" : ""}`}
                onClick={() => {
                  setFormData((p) => ({ ...p, role: r.name, staffId: "" }));
                  setError("");
                }}
              >
                <span className="rt-ico"><Icon size={22} /></span>
                <strong>{r.name}</strong>
                <small>{r.description}</small>
                {on && <BadgeCheck size={20} className="rt-check" />}
              </button>
            );
          })}
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="register-name">Full name</label>
            <div className="input">
              <UserRound size={19} />
              <input id="register-name" name="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} autoComplete="name" />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="register-email">Email address</label>
              <div className="input">
                <Mail size={19} />
                <input id="register-email" name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} autoComplete="email" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="register-phone">Phone <span>(optional)</span></label>
              <div className="input">
                <Phone size={19} />
                <input id="register-phone" name="phone" type="tel" placeholder="Phone number" value={formData.phone} onChange={handleChange} autoComplete="tel" />
              </div>
            </div>
          </div>

          {formData.role === "Staff" && (
            <div className="field">
              <label htmlFor="register-staff">Staff ID</label>
              <div className="input">
                <IdCard size={19} />
                <input id="register-staff" name="staffId" placeholder="Enter your Staff ID" value={formData.staffId} onChange={handleChange} />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="field">
              <label htmlFor="register-password">Password</label>
              <div className="input">
                <Lock size={19} />
                <input id="register-password" name="password" type={showPassword ? "text" : "password"} placeholder="6+ characters" value={formData.password} onChange={handleChange} autoComplete="new-password" />
                <button type="button" className="eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            <div className="field">
              <label htmlFor="register-confirm">Confirm password</label>
              <div className="input">
                <Lock size={19} />
                <input id="register-confirm" name="confirmPassword" type={showConfirm ? "text" : "password"} placeholder="Repeat it" value={formData.confirmPassword} onChange={handleChange} autoComplete="new-password" />
                <button type="button" className="eye" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? "Hide password" : "Show password"}>
                  {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
          </div>

          {formData.password && (
            <div className={`meter s${strength}`} aria-live="polite">
              <i /><i /><i /><i />
              <span>{strengthLabel[strength]}</span>
            </div>
          )}

          {error && (
            <p className="alert alert-error" role="alert">
              <TriangleAlert size={18} /> {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            Create Account <ArrowRight size={20} />
          </button>
        </form>

        <p className="auth-switch">
          Already a member? <Link to="/login">Login now</Link>
        </p>
      </AuthShell>

      {successOpen && (
        <div className="modal-overlay">
          <div className="modal-card" role="dialog" aria-modal="true">
            <Confetti />
            <div className="modal-ico ok"><CheckCircle size={32} /></div>
            <h3>Account created!</h3>
            <p>Welcome to Loyal LukKha. Your account is ready to use.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => navigate("/")}>Back to Home</button>
              <button type="button" className="btn btn-primary" onClick={() => navigate(dashboardPath[formData.role] || "/")}>
                Open my dashboard <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Register;
