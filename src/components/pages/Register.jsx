// Register.jsx
import React from "react";
import "./Register.css";

const Register = ({
  registerData,
  handleRegisterChange,
  handleRegisterSubmit,
  handleSendOtp,
  isRegistrationValid,
  otpSent, // <-- This prop controls the button text
  validationErrors,
  switchToLogin,
}) => {
  return (
    <div className="auth-form slide-down">
      <p className="auth-card-subtitle-expanded">
        Create a new account to get started
      </p>
      {/* Registration Form Fields with Validation */}
      <form onSubmit={handleRegisterSubmit}>
        {/* ... (First Name, Last Name fields) ... */}

        <div className="form-group mb-3">
          <label htmlFor="firstName" className="form-label">
            First Name
          </label>
          <input
            type="text"
            className={`form-control ${
              validationErrors.firstName ? "is-invalid" : ""
            }`}
            id="firstName"
            name="firstName"
            placeholder="Enter your first name"
            value={registerData.firstName}
            onChange={handleRegisterChange}
            required
          />
          {validationErrors.firstName && (
            <div className="invalid-feedback d-block">
              {validationErrors.firstName}
            </div>
          )}
        </div>
        <div className="form-group mb-3">
          <label htmlFor="lastName" className="form-label">
            Last Name
          </label>
          <input
            type="text"
            className={`form-control ${
              validationErrors.lastName ? "is-invalid" : ""
            }`}
            id="lastName"
            name="lastName"
            placeholder="Enter your last name"
            value={registerData.lastName}
            onChange={handleRegisterChange}
            required
          />
          {validationErrors.lastName && (
            <div className="invalid-feedback d-block">
              {validationErrors.lastName}
            </div>
          )}
        </div>

        <div className="form-group mb-3">
          <label htmlFor="registerEmail" className="form-label">
            Email Address
          </label>
          <div className="input-group">
            <input
              type="email"
              className={`form-control ${
                validationErrors.email ? "is-invalid" : ""
              }`}
              id="registerEmail"
              name="email"
              placeholder="Enter your email"
              value={registerData.email}
              onChange={handleRegisterChange}
              required
            />
            <button
              className="btn btn-outline-primary"
              type="button"
              onClick={handleSendOtp}
              disabled={!registerData.email || validationErrors.email !== ""}
            >
              {otpSent ? "Resend OTP" : "Send OTP"} {/* <-- FIX APPLIED HERE */}
            </button>
          </div>
          {validationErrors.email && (
            <div className="invalid-feedback d-block">
              {validationErrors.email}
            </div>
          )}
        </div>

        {/* OTP Input Field (Conditional Rendering) */}
        {otpSent && (
          <div className="form-group mb-3">
            <label htmlFor="otp" className="form-label">
              Enter OTP
            </label>
            <input
              type="text"
              className={`form-control ${
                validationErrors.otp ? "is-invalid" : ""
              }`}
              id="otp"
              name="otp"
              placeholder="Enter the 6-digit OTP"
              value={registerData.otp}
              onChange={handleRegisterChange}
              maxLength="6"
              required
            />
            {validationErrors.otp && (
              <div className="invalid-feedback d-block">
                {validationErrors.otp}
              </div>
            )}
          </div>
        )}

        {/* ... (Phone Number field and Register button) ... */}

        <div className="form-group mb-3">
          <label htmlFor="phoneNumber" className="form-label">
            Phone Number
          </label>
          <input
            type="tel"
            className={`form-control ${
              validationErrors.phoneNumber ? "is-invalid" : ""
            }`}
            id="phoneNumber"
            name="phoneNumber"
            placeholder="Enter your phone number"
            value={registerData.phoneNumber}
            onChange={handleRegisterChange}
            maxLength="10"
            required
          />
          {validationErrors.phoneNumber && (
            <div className="invalid-feedback d-block">
              {validationErrors.phoneNumber}
            </div>
          )}
          {registerData.phoneNumber && !validationErrors.phoneNumber && (
            <small className="form-text text-muted">
              {registerData.phoneNumber.length}/10 digits
            </small>
          )}
        </div>
        {/* END Registration Form Fields with Validation */}

        <button
          type="submit"
          className="btn btn-primary w-100 auth-submit-btn"
          disabled={!isRegistrationValid()}
          style={{ background: "var(--primary-color)" }}
        >
          Register
        </button>
      </form>
      <div className="text-center mt-3">
        <span className="switch-text">Already have an account? </span>
        <button onClick={switchToLogin} className="btn-link-custom">
          Login
        </button>
      </div>
    </div>
  );
};

export default Register;
