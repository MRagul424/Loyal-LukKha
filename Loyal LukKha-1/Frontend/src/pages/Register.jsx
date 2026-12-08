
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Gift,
  UserRound,
  Mail,
  Phone,
  Store,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Customer",
    staffId: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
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

    if (result.success) {
      setSuccessOpen(true);
    } else {
      setError(result.message || "Unable to create your account.");
    }
  };

  const goToHome = () => {
    setSuccessOpen(false);
    navigate("/");
  };

  return (
    <main className="auth-page register-page">
      <div className="auth-card register-card">
        <button
          type="button"
          className="register-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <header className="register-header">
          <div className="ll-auth-brand">
            <BrandLogo variant="full" />
          </div>

          <h1>Create Your Account</h1>

          <p className="register-description">
            Join Loyal LukKha and start enjoying exciting rewards.
          </p>
        </header>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-field">
            <label htmlFor="register-name">Full Name</label>
            <div className="register-input-wrap">
              <UserRound size={19} />
              <input
                id="register-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="register-email">Email Address</label>
            <div className="register-input-wrap">
              <Mail size={19} />
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="register-phone">
              Phone Number <span>(Optional)</span>
            </label>
            <div className="register-input-wrap">
              <Phone size={19} />
              <input
                id="register-phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="register-role">Account Type</label>
            <div className="register-input-wrap register-select-wrap">
              <Store size={19} />
              <select
                id="register-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="Customer">Customer</option>
                <option value="Staff">Staff</option>
                <option value="Cafe Owner">Cafe Owner</option>
              </select>
            </div>
          </div>

          {formData.role === "Staff" && (
            <div className="register-field">
              <label htmlFor="register-staff-id">Staff ID</label>
              <div className="register-input-wrap">
                <UserRound size={19} />
                <input
                  id="register-staff-id"
                  type="text"
                  name="staffId"
                  placeholder="Enter your staff ID"
                  value={formData.staffId}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          <div className="register-field">
            <label htmlFor="register-password">Password</label>
            <div className="register-input-wrap">
              <Lock size={19} />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="register-eye-button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <div className="register-field">
            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>
            <div className="register-input-wrap">
              <Lock size={19} />
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="register-eye-button"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="register-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="register-submit-button">
            <CheckCircle size={19} />
            Create Account
          </button>
        </form>

        <div className="register-login-link">
          Already have an account? <Link to="/login">Login Now</Link>
        </div>

        <footer className="register-footer">
          One Platform, Multiple Shops, Unlimited Rewards.
        </footer>
      </div>

      {successOpen && (
        <div className="register-success-overlay">
          <div
            className="register-success-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-success-title"
          >
            <button
              type="button"
              className="register-success-close"
              onClick={goToHome}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="register-success-icon">
              <CheckCircle size={42} />
            </div>

            <h2 id="register-success-title">Account Created!</h2>

            <p>
              Welcome to Loyal LukKha! Your account has been created
              successfully.
            </p>

            <button
              type="button"
              className="register-success-button"
              onClick={goToHome}
            >
              Continue to Home
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default Register;
