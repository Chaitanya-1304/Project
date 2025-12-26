// Auth.jsx (Final)
import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Auth.css"; // Global styles
import axios from "axios";
import Login from "./Login";
import Register from "./Register";
import { generateOtp } from "./OTP";
const Auth = () => {
  const navigate = useNavigate();
  const [activeCard, setActiveCard] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login State
  const [loginData, setLoginData] = useState({
    userID: "",
    password: "",
  });

  // Register State
  const [registerData, setRegisterData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    otp: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [correctOtp, setCorrectOtp] = useState(null);
  const [validationErrors, setValidationErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    otp: "",
  });

  // Handlers for Login (Verification Logic is here)
  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  // *** CORE LOGIN SUBMISSION LOGIC ***
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError(null);

    const id = loginData.userID.trim();
    const pwd = loginData.password;

    if (!id) {
      setError("User ID cannot be empty");
      return;
    }
    if (!pwd) {
      setError("Password cannot be empty");
      return;
    }
    setLoading(true);
    let redirectPath = null;
    try {
      const { adminMap, operatorMap } = maps;

      // Check credentials against the loaded maps
      if (adminMap.has(id) && adminMap.get(id) === pwd) {
        console.log("Admin login successful");
        redirectPath = "/admin"; // Navigate to Admin Dashboard
      } else if (operatorMap.has(id) && operatorMap.get(id) === pwd) {
        console.log("Operator login successful");
        redirectPath = "/operator"; // Navigate to Operator Dashboard
      } else {
        setError("Invalid credentials");
        return;
      }
    } finally {
      setLoading(false);
    }

    if (redirectPath) {
      navigate(redirectPath);
    }
  };

  // Handlers for Register
  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    let error = "";

    if ((name === "firstName" || name === "lastName") && value) {
      if (!/^[a-zA-Z\s]*$/.test(value)) {
        error = `${
          name === "firstName" ? "First" : "Last"
        } name should only contain letters`;
      }
    }

    if (name === "email" && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        error = "Please enter a valid email format";
      }
    }

    if (name === "phoneNumber" && value) {
      if (!/^\d{0,10}$/.test(value)) {
        error = "Phone number should only contain digits";
      } else if (value.length > 0 && value.length !== 10) {
        error = "Phone number should be exactly 10 digits";
      }
    }

    if (name === "otp" && value) {
      if (!/^\d*$/.test(value)) {
        error = "OTP should only contain digits";
      }
    }

    setValidationErrors({
      ...validationErrors,
      [name]: error,
    });

    setRegisterData({
      ...registerData,
      [name]: value,
    });
  };

  const handleSendOtp = (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
      setValidationErrors({
        ...validationErrors,
        email: "Please enter a valid email format",
      });
      return;
    }

    const newOtp = generateOtp();
    setCorrectOtp(newOtp);
    setOtpSent(true);

    alert(
      "OTP sent to your email: " +
        registerData.email +
        "\n\nYour OTP: " +
        newOtp
    );
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();

    if (otpSent && registerData.otp !== correctOtp) {
      alert("Invalid OTP! Please enter the correct OTP.");
      return;
    }

    console.log("Register Data:", registerData);
    alert("Registration successful! Redirecting to login page.");

    setRegisterData({
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      otp: "",
    });
    setOtpSent(false);
    setCorrectOtp(null);
    setValidationErrors({
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      otp: "",
    });
    setActiveCard("login");
  };

  const isRegistrationValid = () => {
    const { firstName, lastName, email, phoneNumber, otp } = registerData;

    if (!firstName || !lastName || !email || !phoneNumber) {
      return false;
    }

    if (!otpSent || otp !== correctOtp) {
      return false;
    }

    if (
      validationErrors.firstName ||
      validationErrors.lastName ||
      validationErrors.email ||
      validationErrors.phoneNumber ||
      validationErrors.otp
    ) {
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return false;
    }

    if (phoneNumber.length !== 10 || !/^\d{10}$/.test(phoneNumber)) {
      return false;
    }

    if (!/^[a-zA-Z\s]*$/.test(firstName) || !/^[a-zA-Z\s]*$/.test(lastName)) {
      return false;
    }

    return true;
  };

  const handleCardClick = (cardType) => {
    setActiveCard(cardType);
  };

  const location = useLocation();
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      const open = params.get('open');
      if (open === 'login' || open === 'register') {
        setActiveCard(open);
      } else if (open === 'both') {
        setActiveCard(null);
      }
    } catch (err) {
    }
  }, [location.search]);

  const switchToLogin = () => {
    setActiveCard("login");
  };

  const switchToRegister = () => {
    setActiveCard("register");
  };

  const [adminCredentials, setAdminCredentials] = useState([]);
  const [operatorCredentials, setOperatorCredentials] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await axios.get("/Credentials.json");

        const admin = Array.isArray(data?.admin) ? data.admin : [];
        const operator = Array.isArray(data?.operator) ? data.operator : [];

        if (mounted) {
          setAdminCredentials(admin);
          setOperatorCredentials(operator);
        }
      } catch (e) {
        setError(
          "Failed to fetch credentials. Please check file path or server status."
        );
        console.error("Credential Fetch Error:", e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const maps = useMemo(() => {
    const toMap = (arr) => {
      const m = new Map();
      arr.forEach((item) => {
        if (typeof item?.userID == "string") {
          m.set(item.userID.trim(), item.password);
        }
      });
      return m;
    };
    return {
      adminMap: toMap(adminCredentials),
      operatorMap: toMap(operatorCredentials),
    };
  }, [adminCredentials, operatorCredentials]);

  return (
    <div className="auth-container">
      {/* Navigation */}
      {/* <div className="container">
        <div className="navbar-brand">
          <span className="brand-icon">⚙️</span>
          <span className="brand-text">EquipTrack</span>
        </div>
      </div> */}

      {/* Auth Content */}
      <div className="auth-content" style={{ paddingTop: "120px" }}>
        <div className="container">
          <div className="text-center mb-5 auth-header">
            <h1 className="auth-main-title">Welcome to EquipTrack</h1>
            <p className="auth-subtitle">
              Choose an option to get started with your equipment management
              journey
            </p>
          </div>

          <div className="row justify-content-center">
            {/* Login Card - Uses <Login /> component */}
            <div
              className={`col-lg-5 col-md-6 mb-4 ${
                activeCard === "register" ? "inactive-card" : ""
              }`}
            >
              <div
                className={`auth-card login-card ${
                  activeCard === "login" ? "expanded" : ""
                } ${activeCard === "register" ? "collapsed" : ""}`}
                onClick={() =>
                  activeCard !== "login" && handleCardClick("login")
                }
              >
                <div className="auth-card-header">
                  <div className="auth-icon">🔐</div>
                  <h3 className="auth-card-title">Login</h3>
                  {activeCard !== "login" && (
                    <p className="auth-card-subtitle">
                      Click here to login to your account
                    </p>
                  )}
                </div>

                {activeCard === "login" && (
                  <Login
                    loginData={loginData}
                    handleLoginChange={handleLoginChange}
                    handleLoginSubmit={handleLoginSubmit}
                    switchToRegister={switchToRegister}
                    loading={loading}
                    error={error}
                  />
                )}
              </div>
            </div>

            {/* Register Card - Uses <Register /> component */}
            <div
              className={`col-lg-5 col-md-6 mb-4 ${
                activeCard === "login" ? "inactive-card" : ""
              }`}
            >
              <div
                className={`auth-card register-card ${
                  activeCard === "register" ? "expanded" : ""
                } ${activeCard === "login" ? "collapsed" : ""}`}
                onClick={() =>
                  activeCard !== "register" && handleCardClick("register")
                }
              >
                <div className="auth-card-header">
                  <div className="auth-icon">📝</div>
                  <h3 className="auth-card-title">Register</h3>
                  {activeCard !== "register" && (
                    <p className="auth-card-subtitle">
                      Click here to create a new account
                    </p>
                  )}
                </div>

                {activeCard === "register" && (
                  <Register
                    registerData={registerData}
                    handleRegisterChange={handleRegisterChange}
                    handleRegisterSubmit={handleRegisterSubmit}
                    handleSendOtp={handleSendOtp}
                    isRegistrationValid={isRegistrationValid}
                    otpSent={otpSent}
                    validationErrors={validationErrors}
                    switchToLogin={switchToLogin}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Additional Info */}
          {!activeCard && (
            <div className="row mt-5 fade-in">
              <div className="col-md-12">
                <div className="auth-info-section">
                  <h4 className="text-center mb-4">Why Choose EquipTrack?</h4>
                  <div className="row">
                    <div className="col-md-4 text-center mb-3">
                      <div className="info-icon">⚡</div>
                      <h6>Fast & Efficient</h6>
                      <p>
                        Streamline your operations with our intuitive platform
                      </p>
                    </div>
                    <div className="col-md-4 text-center mb-3">
                      <div className="info-icon">🔒</div>
                      <h6>Secure & Reliable</h6>
                      <p>Enterprise-grade security for your data protection</p>
                    </div>
                    <div className="col-md-4 text-center mb-3">
                      <div className="info-icon">📊</div>
                      <h6>Real-Time Insights</h6>
                      <p>Access powerful analytics and reporting tools</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
