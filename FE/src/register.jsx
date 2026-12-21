import { useState } from "react";
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiUser } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import AuthLegalNote from "./components/auth/AuthLegalNote";
import { register as registerRequest } from "./services/auth";
import { savePendingOtpSession } from "./utils/authStorage";
import {
  EMAIL_ERROR,
  PASSWORD_ERROR,
  validateEmail,
  validatePassword,
} from "./utils/validation";
import { showServerErrorToast, showServerSuccessToast } from "./utils/toast";

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittedEmail = formData.email.trim().toLowerCase();
  const emailError = errorMessage === EMAIL_ERROR ? errorMessage : "";
  const passwordError = errorMessage === PASSWORD_ERROR ? errorMessage : "";
  const formError = emailError || passwordError ? "" : errorMessage;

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

    if (!validateEmail(submittedEmail)) {
      setErrorMessage(EMAIL_ERROR);
      setIsSubmitting(false);
      return;
    }

    if (!validatePassword(formData.password)) {
      setErrorMessage(PASSWORD_ERROR);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await registerRequest({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: submittedEmail,
        phoneNumber: formData.mobile.trim(),
        password: formData.password,
      });

      if (!response.data?.requiresOtp || !response.data?.otpSessionId) {
        setErrorMessage("Unable to start verification. Please try again.");
        return;
      }

      showServerSuccessToast(response.message);

      savePendingOtpSession({
        otpSessionId: response.data.otpSessionId,
        email: response.data.email || submittedEmail,
        flow: "signup",
      });

      navigate("/otp", {
        state: {
          otpSessionId: response.data.otpSessionId,
          email: response.data.email || submittedEmail,
          flow: "signup",
        },
      });
    } catch (error) {
      if (error.data?.message) {
        showServerErrorToast(error);
      } else {
        setErrorMessage("Unable to create account. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form className="auth-split__form" onSubmit={handleSubmit} aria-label="Sign up">
        {formError ? (
          <p className="ui-alert ui-alert--error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="auth-split__pair">
          <div className="ui-field">
            <label className="ui-label" htmlFor="first-name">
              First name
            </label>
            <div className="ui-input-wrap">
              <FiUser className="ui-input-icon" size={18} aria-hidden="true" />
              <input
                id="first-name"
                name="firstName"
                type="text"
                className="ui-input"
                placeholder="First"
                value={formData.firstName}
                onChange={handleChange}
                autoComplete="given-name"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="ui-field">
            <label className="ui-label" htmlFor="last-name">
              Last name
            </label>
            <div className="ui-input-wrap">
              <FiUser className="ui-input-icon" size={18} aria-hidden="true" />
              <input
                id="last-name"
                name="lastName"
                type="text"
                className="ui-input"
                placeholder="Last"
                value={formData.lastName}
                onChange={handleChange}
                autoComplete="family-name"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        <div className="auth-split__pair auth-split__pair--stack">
          <div className="ui-field">
            <label className="ui-label" htmlFor="register-email">
              Email
            </label>
            <div className="ui-input-wrap">
              <FiMail className="ui-input-icon" size={18} aria-hidden="true" />
              <input
                id="register-email"
                name="email"
                type="email"
                className="ui-input"
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? "register-email-error" : undefined}
                required
                disabled={isSubmitting}
              />
            </div>
            {emailError ? (
              <p className="ui-field-error" id="register-email-error" role="alert">
                {emailError}
              </p>
            ) : null}
          </div>

          <div className="ui-field">
            <label className="ui-label" htmlFor="register-mobile">
              Phone number
            </label>
            <div className="ui-input-wrap">
              <FiPhone className="ui-input-icon" size={18} aria-hidden="true" />
              <input
                id="register-mobile"
                name="mobile"
                type="tel"
                className="ui-input"
                placeholder="Mobile number"
                value={formData.mobile}
                onChange={handleChange}
                autoComplete="tel"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        <div className="ui-field">
          <label className="ui-label" htmlFor="register-password">
            Password
          </label>
          <div className="ui-input-wrap">
            <FiLock className="ui-input-icon" size={18} aria-hidden="true" />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              className="ui-input"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby="register-password-hint"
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
            <p className="ui-field-error" id="register-password-hint" role="alert">
              {passwordError}
            </p>
          ) : (
            <p className="ui-field-hint" id="register-password-hint">
              At least 8 characters, with letters and numbers.
            </p>
          )}
        </div>

        <button type="submit" className="ui-btn ui-btn--primary ui-btn--block" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Sign Up"}
        </button>

        <p className="auth-split__note">
          Already have an account?{" "}
          <Link className="ui-link" to="/login">
            Login
          </Link>
        </p>
      </form>

      <AuthLegalNote />
    </>
  );
}

export default Register;
