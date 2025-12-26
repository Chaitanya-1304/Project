import React, { useState } from "react";
import "./Login.css";
import { Link } from "react-router-dom";

const PwdReset = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    if (!email) {
      setMessage("Please enter your email.");
      return;
    }

    if (!email.includes("@gmail.com")) {
      setMessage("Invalid Email address");
      return;
    }

    try {
      const response = fetch("", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage("Password reset link has been sent to your email.");
      } else {
        setMessage("Error sending reset link. Please try again.");
      }
    } catch (error) {
      setMessage("Something went wrong. Please try again later.");
    }
  };

  return (
    <div className="login-page">
      <div className="card shadow-sm">
        <h3 className="login-title text-center">Forgot Your Password?</h3>
        <br />
        <p className="text-muted small">
          Enter email address here to receive a password reset link.
        </p>

        <form onSubmit={handleSubmit} className="mt-3" noValidate>
          {message && (
            <div className="alert alert-danger py-1 mb-3">{message}</div>
          )}

          <div className="mb-3">
            <input
              type="email"
              className="form-control"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            Send Reset Link
          </button>
        </form>

        <div className="mt-3 text-center small">
          <Link to="/auth" className="text-decoration-none fw-medium">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PwdReset;
