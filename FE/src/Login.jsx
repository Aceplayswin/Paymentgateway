import { useEffect, useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLegalNote from "./components/auth/AuthLegalNote";
import { login as loginRequest } from "./services/auth";
import { saveAuthSession } from "./utils/authStorage";
import {
  getPostLoginPath,
  syncMerchantOnboardingFromKycApi,
} from "./utils/onboardingStorage";
import { showServerErrorToast } from "./utils/toast";
import {
  EMAIL_ERROR,
  PASSWORD_ERROR,
  validateEmail,
  validatePassword,
} from "./utils/validation";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailError = errorMessage === EMAIL_ERROR ? errorMessage : "";
  const passwordError = errorMessage === PASSWORD_ERROR ? errorMessage : "";
  const formError = emailError || passwordError ? "" : errorMessage;

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    const savedEmail = localStorage.getItem("paygate_saved_email");
    const savedRemember = localStorage.getItem("paygate_remember") === "true";
    if (savedRemember && savedEmail) {
      setRememberMe(true);
      setFormData((previous) => ({ ...previous, email: savedEmail }));
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const submittedEmail = formData.email.trim().toLowerCase();
    const submittedPassword = formData.password;

    if (!validateEmail(submittedEmail)) {
      setErrorMessage(EMAIL_ERROR);
      setIsSubmitting(false);
      return;
    }

    if (!validatePassword(submittedPassword)) {
      setErrorMessage(PASSWORD_ERROR);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await loginRequest({
        email: submittedEmail,
        password: submittedPassword,
      });

      const user = response.data.user;

      saveAuthSession({
        user,
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      });

      if (user.role !== "admin") {
        await syncMerchantOnboardingFromKycApi();
      }

      if (rememberMe) {
        localStorage.setItem("paygate_remember", "true");
        localStorage.setItem("paygate_saved_email", submittedEmail);
      } else {
        localStorage.removeItem("paygate_remember");
        localStorage.removeItem("paygate_saved_email");
      }

      navigate(getPostLoginPath(user), { replace: true });
    } catch (error) {
      if (error.data?.message || error.isNetworkError) {
        showServerErrorToast(error);
        if (error.isNetworkError) {
          setErrorMessage(
            "Unable to reach the server. Make sure the API is running and try again."
          );
        }
      } else {
        setErrorMessage("Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form className="auth-split__form" onSubmit={handleSubmit} autoComplete="on" aria-label="Login">
        {successMessage ? (
          <p className="ui-alert ui-alert--success" role="status">
            {successMessage}
          </p>
        ) : null}
        {formError ? (
          <p className="ui-alert ui-alert--error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="ui-field">
          <label className="ui-label" htmlFor="login-email">
            Email
          </label>
          <div className="ui-input-wrap">
            <FiMail className="ui-input-icon" size={18} aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              className="ui-input"
              placeholder="you@company.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "login-email-error" : undefined}
              required
              disabled={isSubmitting}
            />
          </div>
          {emailError ? (
            <p className="ui-field-error" id="login-email-error" role="alert">
              {emailError}
            </p>
          ) : null}
        </div>

        <div className="ui-field">
          <label className="ui-label" htmlFor="login-password">
            Password
          </label>
          <div className="ui-input-wrap">
            <FiLock className="ui-input-icon" size={18} aria-hidden="true" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              className="ui-input"
              placeholder="Your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "login-password-error" : undefined}
              required
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="ui-icon-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((previous) => !previous)}
              disabled={isSubmitting}
            >
              {showPassword ? (
                <FiEyeOff size={20} aria-hidden="true" />
              ) : (
                <FiEye size={20} aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordError ? (
            <p className="ui-field-error" id="login-password-error" role="alert">
              {passwordError}
            </p>
          ) : null}
        </div>

        <div className="auth-split__row">
          <label className="ui-check" htmlFor="remember-me">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              disabled={isSubmitting}
            />
            Remember me
          </label>
          <Link className="ui-link" to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="ui-btn ui-btn--primary ui-btn--block" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </button>

        <p className="auth-split__note">
          Don&apos;t have an account?{" "}
          <Link className="ui-link" to="/register">
            Sign Up
          </Link>
        </p>
      </form>

      <AuthLegalNote />
    </>
  );
}

export default Login;
