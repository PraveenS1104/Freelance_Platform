import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import supabase from "../supabaseClient";
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi";

export default function WorkerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // Step 1: Try Supabase auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Step 2: Check if worker exists but is unverified
      const { data: workerExists } = await supabase
        .from("workers")
        .select("*")
        .eq("email", email) // make sure you store email in workers table at signup
        .maybeSingle();

      if (workerExists && !workerExists.is_verified) {
        setMessage(
          "Your account exists but is not verified yet. Please wait for admin approval."
        );
      } else {
        setMessage("Invalid credentials. Please try again.");
      }

      setLoading(false);
      return;
    }

    const user = data.user;

    // Step 3: Fetch worker profile
    const { data: workerData, error: workerError } = await supabase
      .from("workers")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (workerError || !workerData) {
      setMessage("No worker profile found.");
      setLoading(false);
      return;
    }

    // Step 4: Check verification
    if (!workerData.is_verified) {
      setMessage(
        "Your account is not verified yet. Please wait for admin approval."
      );
      setLoading(false);
      return;
    }

    // ✅ Success
    setMessage(`Welcome back, ${workerData.full_name || "Worker"}!`);
    setLoading(false);

    setTimeout(() => {
      navigate("/workerdashboard");
    }, 1500);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="card-header">
          <h2>Worker Login</h2>
          <p>Access your professional account</p>
        </div>

        {message && (
          <div
            className={`message ${
              message.includes("Welcome") ? "success-message" : "error-message"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <div className="input-icon">
              <FiMail />
            </div>
            <input
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-input"
              type="email"
            />
          </div>

          <div className="input-group">
            <div className="input-icon">
              <FiLock />
            </div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>
          <div className="form-options">
            <label className="checkbox-container">
              Remember me
              <input type="checkbox" />
              <span className="checkmark"></span>
            </label>
            <a href="/forgot-password" className="forgot-link">
              Forgot Password?
            </a>
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? (
              <div className="button-loading">
                <span className="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
                Logging in...
              </div>
            ) : (
              <>
                <span>Sign In</span>
                <FiArrowRight className="login-arrow" />
              </>
            )}
          </button>
        </form>

        <div className="login-links">
          
                  <div className="signup-link">
                    Don't have an account?{" "}
                    <Link to="/signup/worker">Create Account</Link>
                  </div>
        </div>
        <div className="divider">
          <span>Or</span>
        </div>

        <p className="customer-redirect">
          Looking for services?{" "}
          <button
            onClick={() => navigate("/clientlogin")}
            className="customer-button"
          >
            Client Login
          </button>
        </p>
      </div>

      {/* Inline styles */}

      <style jsx>{`
        .login-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI",
            Roboto, Oxygen, Ubuntu, sans-serif;
          padding: 20px;
        }
        .divider {
          display: flex;
          align-items: center;
          margin: 20px 0;
          color: #a0aec0;
          font-size: 14px;
        }
        .divider::before,
        .divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }
        .divider span {
          padding: 0 15px;
        }
        .login-card {
          background: #fff;
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1),
            0 3px 10px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 440px;
          position: relative;
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .customer-redirect {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          color: #718096;
          flex-wrap: wrap;
        }
        .customer-button {
          padding: 10px 20px;
          background: #f7fafc;
          color: #4a5568;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .customer-button:hover {
          background: #edf2f7;
          border-color: #cbd5e0;
        }
        .login-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.15),
            0 5px 15px rgba(0, 0, 0, 0.07);
        }

        .card-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .card-header h2 {
          color: #2d3748;
          font-size: 28px;
          font-weight: 700;
          margin: 0 0 8px 0;
          letter-spacing: -0.5px;
        }

        .card-header p {
          color: #718096;
          font-size: 16px;
          margin: 0;
          font-weight: 400;
        }

        .error-message {
          background: rgba(231, 76, 60, 0.1);
          color: #e74c3c;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          border: 1px solid rgba(231, 76, 60, 0.2);
          font-size: 14px;
          display: flex;
          align-items: center;
        }

        .error-message::before {
          content: "⚠";
          margin-right: 8px;
          font-size: 16px;
        }

        .login-form {
          margin-bottom: 25px;
        }

        .input-group {
          position: relative;
          margin-bottom: 20px;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #a0aec0;
          width: 20px;
          height: 20px;
          z-index: 1;
        }

        .form-input {
          width: 100%;
          padding: 16px 20px 16px 48px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 16px;
          color: #2d3748;
          transition: all 0.3s ease;
          background: #fff;
          box-sizing: border-box;
          font-family: inherit;
        }

        .form-input:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.2);
        }

        .form-input::placeholder {
          color: #a0aec0;
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .checkbox-container {
          display: flex;
          align-items: center;
          color: #4a5568;
          cursor: pointer;
          position: relative;
          padding-left: 30px;
        }

        .checkbox-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
          height: 0;
          width: 0;
        }

        .checkmark {
          position: absolute;
          left: 0;
          height: 20px;
          width: 20px;
          background-color: #fff;
          border: 2px solid #e2e8f0;
          border-radius: 5px;
          transition: all 0.2s ease;
        }

        .checkbox-container input:checked ~ .checkmark {
          background-color: #4f46e5;
          border-color: #4f46e5;
        }

        .checkmark:after {
          content: "";
          position: absolute;
          display: none;
        }

        .checkbox-container input:checked ~ .checkmark:after {
          display: block;
        }

        .checkbox-container .checkmark:after {
          left: 6px;
          top: 2px;
          width: 5px;
          height: 10px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        .forgot-link {
          color: #4f46e5;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .forgot-link:hover {
          color: #4338ca;
          text-decoration: underline;
        }

        .login-button {
          width: 100%;
          padding: 16px 24px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
          font-family: inherit;
        }

        .login-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 20px rgba(79, 70, 229, 0.5);
          background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
        }

        .login-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .button-loading {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .loading-dots {
          display: inline-flex;
          gap: 4px;
        }

        .loading-dots span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: white;
          animation: pulse 1.4s ease-in-out infinite both;
        }

        .loading-dots span:nth-child(1) {
          animation-delay: -0.32s;
        }

        .loading-dots span:nth-child(2) {
          animation-delay: -0.16s;
        }

        .signin-arrow {
          width: 16px;
          height: 16px;
        }

        @keyframes pulse {
          0%,
          80%,
          100% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .signup-link {
          text-align: center;
          color: #718096;
          font-size: 15px;
        }

        .signup-link a {
          color: #4f46e5;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .signup-link a:hover {
          color: #4338ca;
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 30px 25px;
          }

          .social-login {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
