// src/pages/ClientForgotPassword.jsx
import { useState } from "react";
import supabase from "../supabaseClient";
import Authnavbar from "../components/Authnavbar";
export default function ClientForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleResetRequest = async () => {
    setIsLoading(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/resetpassword",
    });

    if (error) {
      setMessage("❌ Error: " + error.message);
    } else {
      setMessage("✅ Password reset link sent! Check your email.");
    }
    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleResetRequest();
    }
  };

  return (
    <>
    <Authnavbar/>
      <div className="forgot-password-container">
        <div className="forgot-password-card">
          <div className="card-header">
            <h2>Reset Your Password</h2>
            <p>Enter your email address and we'll send you a reset link</p>
          </div>

          <div className="input-group">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              className="email-input"
            />
            <svg
              className="input-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path>
            </svg>
          </div>

          <button
            onClick={handleResetRequest}
            disabled={isLoading}
            className={`reset-button ${isLoading ? "loading" : ""}`}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Sending...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>

          {message && (
            <div
              className={`message ${
                message.includes("❌") ? "error" : "success"
              }`}
            >
              {message}
            </div>
          )}

          <div className="back-link">
            <a href="/clientlogin">← Back to login</a>
          </div>
        </div>

        <div className="decoration">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>

        <style jsx>{`
          :root {
            --primary: #4f46e5;
            --primary-light: #6366f1;
            --primary-dark: #4338ca;
            --primary-gradient: linear-gradient(
              135deg,
              #4f46e5 0%,
              #6366f1 100%
            );
            --gray-50: #f9fafb;
            --gray-100: #f3f4f6;
            --gray-200: #e5e7eb;
            --gray-300: #d1d5db;
            --gray-400: #9ca3af;
            --gray-500: #6b7280;
            --gray-600: #4b5563;
            --gray-700: #374151;
            --gray-800: #1f2937;
            --gray-900: #111827;
          }

          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          .forgot-password-container {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--gray-50);
            padding: 20px;
            position: relative;
            overflow: hidden;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
              Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue",
              sans-serif;
          }

          .forgot-password-card {
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05),
              0 5px 10px rgba(0, 0, 0, 0.05);
            width: 100%;
            max-width: 440px;
            z-index: 10;
            position: relative;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }

          .forgot-password-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px rgba(79, 70, 229, 0.1),
              0 10px 20px rgba(79, 70, 229, 0.05);
          }

          .card-header {
            text-align: center;
            margin-bottom: 30px;
          }

          .card-header h2 {
            color: var(--gray-900);
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 8px;
          }

          .card-header p {
            color: var(--gray-500);
            font-size: 14px;
            line-height: 1.5;
          }

          .input-group {
            position: relative;
            margin-bottom: 24px;
          }

          .email-input {
            width: 100%;
            padding: 16px 16px 16px 48px;
            border: 1px solid var(--gray-200);
            border-radius: 12px;
            font-size: 16px;
            transition: all 0.3s ease;
            background: var(--gray-50);
            color: var(--gray-800);
          }

          .email-input:focus {
            outline: none;
            border-color: var(--primary-light);
            box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
            background: white;
          }

          .email-input::placeholder {
            color: var(--gray-400);
          }

          .input-icon {
            position: absolute;
            left: 16px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--gray-400);
            width: 20px;
            height: 20px;
            transition: color 0.3s ease;
          }

          .email-input:focus + .input-icon {
            color: var(--primary);
          }

          .reset-button {
            width: 100%;
            padding: 16px;
            background: var(--primary-gradient);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            position: relative;
            overflow: hidden;
          }

          .reset-button:before {
            content: "";
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255, 255, 255, 0.2),
              transparent
            );
            transition: 0.5s;
          }

          .reset-button:hover:before {
            left: 100%;
          }

          .reset-button:hover {
            background: linear-gradient(
              135deg,
              var(--primary-dark) 0%,
              var(--primary) 100%
            );
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
          }

          .reset-button:active {
            transform: translateY(0);
          }

          .reset-button:disabled {
            opacity: 0.7;
            cursor: not-allowed;
            transform: none;
          }

          .reset-button.loading {
            cursor: wait;
          }

          .spinner {
            width: 18px;
            height: 18px;
            border: 2px solid transparent;
            border-top: 2px solid white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          .message {
            margin-top: 20px;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 14px;
            text-align: center;
            animation: fadeIn 0.3s ease;
          }

          .message.success {
            background: rgba(16, 185, 129, 0.1);
            color: #065f46;
            border: 1px solid rgba(16, 185, 129, 0.2);
          }

          .message.error {
            background: rgba(239, 68, 68, 0.1);
            color: #7f1d1d;
            border: 1px solid rgba(239, 68, 68, 0.2);
          }

          .back-link {
            margin-top: 24px;
            text-align: center;
          }

          .back-link a {
            color: var(--gray-500);
            text-decoration: none;
            font-size: 14px;
            transition: color 0.3s ease;
          }

          .back-link a:hover {
            color: var(--primary);
          }

          .decoration {
            position: absolute;
            width: 100%;
            height: 100%;
            top: 0;
            left: 0;
            pointer-events: none;
          }

          .orb {
            position: absolute;
            border-radius: 50%;
            filter: blur(60px);
            opacity: 0.2;
            z-index: 1;
          }

          .orb-1 {
            width: 300px;
            height: 300px;
            background: var(--primary-light);
            top: -150px;
            right: -150px;
          }

          .orb-2 {
            width: 200px;
            height: 200px;
            background: var(--primary);
            bottom: 50px;
            left: 50px;
          }

          .orb-3 {
            width: 150px;
            height: 150px;
            background: var(--primary-dark);
            bottom: -50px;
            right: 30%;
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          /* Responsive design */
          @media (max-width: 480px) {
            .forgot-password-card {
              padding: 24px;
            }

            .card-header h2 {
              font-size: 20px;
            }
          }
        `}</style>
      </div>
    </>
  );
}
