
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  User,
  Coffee,
  ShieldCheck,
  Eye,
  EyeOff,
  X,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const initialRole =
    location.state?.role ||
    new URLSearchParams(location.search).get("role") ||
    "";

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);

  const [credentials, setCredentials] = useState({
    email: "",
    staffId: "",
    password: "",
  });

  const roleOptions = [
    {
      name: "Customer",
      description: "View your stamps and rewards",
      icon: User,
    },
    {
      name: "Staff",
      description: "Manage customer stamps",
      icon: ShieldCheck,
    },
    {
      name: "Cafe Owner",
      description: "Manage your cafe",
      icon: Coffee,
    },
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;

    setCredentials((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const changeRole = (newRole) => {
    setRole(newRole);
    setError("");
    setShowPassword(false);

    setCredentials({
      email: "",
      staffId: "",
      password: "",
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!role) {
      setError("Please select your account type.");
      return;
    }

    let loginDetails = {};

    if (role === "Customer") {
      loginDetails = {
        email: credentials.email,
        password: credentials.password,
      };
    }

    if (role === "Staff") {
      loginDetails = {
        staffId: credentials.staffId,
        password: credentials.password,
      };
    }

    if (role === "Cafe Owner") {
      loginDetails = {
        email: credentials.email,
        password: credentials.password,
      };
    }

    const result = login(loginDetails, role);

    if (result?.success) {
      setSuccessOpen(true);
    } else {
      setError(
        result?.message || "Invalid login details. Please try again."
      );
    }
  };

  const handleContinue = () => {
    setSuccessOpen(false);

    if (role === "Customer") {
      navigate("/customer/dashboard");
    } else if (role === "Staff") {
      navigate("/staff/dashboard");
    } else if (role === "Cafe Owner") {
      navigate("/owner/dashboard");
    }
  };

  const renderPasswordField = (id, label = "Password") => (
    <div className="form-group" key={id}>
      <label htmlFor={id}>{label}</label>

      <div className="auth-password-wrapper">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          name="password"
          placeholder="Enter your password"
          value={credentials.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword((previous) => !previous)
          }
          aria-label={
            showPassword ? "Hide password" : "Show password"
          }
        >
          {showPassword ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <main className="auth-page">
      <div className="auth-card login-card">
        <button
          type="button"
          className="auth-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <header className="auth-header">
          <div className="ll-auth-brand">
            <BrandLogo variant="full" />
          </div>

          <h1>Welcome Back!</h1>
          <p>Login to your Loyal LukKha account</p>
        </header>

        {!role ? (
          <section className="auth-role-selection">
            <h2>Select Your Account</h2>
            <p>Choose your account type to continue.</p>

            <div className="auth-role-grid">
              {roleOptions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    className="auth-role-card"
                    key={item.name}
                    onClick={() => changeRole(item.name)}
                  >
                    <span className="auth-role-icon">
                      <Icon size={25} />
                    </span>

                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <>
            <div className="auth-selected-role">
              <span className="auth-selected-role-icon">
                {React.createElement(
                  roleOptions.find(
                    (item) => item.name === role
                  )?.icon || User,
                  { size: 25 }
                )}
              </span>

              <div className="auth-selected-role-details">
                <strong>{role} Login</strong>
                <p>Enter your login details below</p>
              </div>

              <button
                type="button"
                className="auth-change-role"
                onClick={() => changeRole("")}
              >
                Change
              </button>
            </div>

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >
              {role === "Customer" && (
                <>
                  <div className="form-group">
                    <label htmlFor="customer-email">
                      Email Address
                    </label>

                    <input
                      id="customer-email"
                      type="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={credentials.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>

                  {renderPasswordField("customer-password")}
                </>
              )}

              {role === "Staff" && (
                <>
                  <div className="form-group">
                    <label htmlFor="staff-id">
                      Staff ID
                    </label>

                    <input
                      id="staff-id"
                      type="text"
                      name="staffId"
                      placeholder="Enter your staff ID"
                      value={credentials.staffId}
                      onChange={handleChange}
                      autoComplete="username"
                      required
                    />
                  </div>

                  {renderPasswordField("staff-password")}
                </>
              )}

              {role === "Cafe Owner" && (
                <>
                  <div className="form-group">
                    <label htmlFor="owner-email">
                      Email Address
                    </label>

                    <input
                      id="owner-email"
                      type="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={credentials.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>

                  {renderPasswordField("owner-password")}
                </>
              )}

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit-button"
              >
                Login to Your Account
              </button>
            </form>
          </>
        )}

        <footer className="auth-footer">
          <p>
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/register")}
            >
              Register Now
            </button>
          </p>
        </footer>
      </div>

      {successOpen && (
        <div className="auth-modal-overlay">
          <div className="auth-modal">
            <button
              type="button"
              className="auth-modal-close"
              onClick={handleContinue}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="auth-modal-icon">
              <CheckCircle size={42} />
            </div>

            <h2>Login Successful!</h2>

            <p>
              Welcome to Loyal LukKha. You have logged in
              successfully.
            </p>

            <button
              type="button"
              className="auth-submit-button"
              onClick={handleContinue}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default Login;
