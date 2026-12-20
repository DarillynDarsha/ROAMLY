import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Compass, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await login(form.email, form.password);

      if (user.role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate(location.state?.from || "/", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Unable to login. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <Link to="/" className="auth-brand">
            <Compass size={30} />
            <span>ROAMLY.</span>
          </Link>

          <div className="auth-visual-text">
            <span>YOUR JOURNEY BEGINS HERE</span>
            <h1>Discover the world, one journey at a time.</h1>
            <p>
              Sign in and continue exploring unforgettable destinations
              and experiences.
            </p>
          </div>

          <span className="auth-visual-footer">
            EXPLORE MORE. TRAVEL BETTER.
          </span>
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <Link to="/" className="auth-mobile-brand">
            <Compass size={25} />
            ROAMLY.
          </Link>

          <span className="auth-eyebrow">WELCOME BACK</span>
          <h2>Sign in to ROAMLY</h2>
          <p className="auth-description">
            Enter your account details to continue your journey.
          </p>

          {error && <div className="auth-error">{String(error)}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>

          <Link to="/" className="auth-back-home">
            Back to homepage
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Login;
