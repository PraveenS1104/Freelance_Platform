import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import Authnavbar from "./Authnavbar";
export default function SetPassword() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // When user lands on /set-password from email, they are already authenticated via access_token
    checkSession();
  }, []);

  const checkSession = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (!session || error) {
      setMessage("Invalid or expired token. Please use the email link again.");
    }
  };

  const handleSetPassword = async () => {
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage("Failed to update password: " + error.message);
    } else {
      setMessage("Password updated successfully. Redirecting to login...");
      setTimeout(() => navigate("/workerlogin"), 2000);
    }

    setLoading(false);
  };

return (
  <>
  <Authnavbar/>
    <div className="set-password-container">
      <div className="set-password-card">
        <h2>🔒 Set Your New Password</h2>
        <p className="instruction">
          Please enter your new password to secure your account.
        </p>

        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="form-input"
        />

        <button
          onClick={handleSetPassword}
          disabled={loading}
          className={`set-password-button ${loading ? "loading" : ""}`}
        >
          {loading ? "Setting..." : "Set Password"}
        </button>

        {message && (
          <div
            className={`message ${
              message.includes("successfully") ? "success" : "error"
            }`}
          >
            {message}
          </div>
        )}
      </div>

      <style>{`
      :root {
        --primary: #4f46e5;
        --primary-light: #6366f1;
        --primary-dark: #4338ca;
        --success: #16a34a;
        --error: #dc2626;
        --gray-50: #f9fafb;
        --gray-100: #f3f4f6;
        --gray-500: #6b7280;
        --gray-800: #1f2937;
      }

      .set-password-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: var(--gray-50);
        font-family: 'Segoe UI', sans-serif;
      }

      .set-password-card {
        background: white;
        padding: 40px;
        border-radius: 16px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.06);
        width: 100%;
        max-width: 420px;
        text-align: center;
      }

      .set-password-card h2 {
        font-size: 26px;
        color: var(--gray-800);
        margin-bottom: 10px;
      }

      .instruction {
        font-size: 15px;
        color: var(--gray-500);
        margin-bottom: 20px;
      }

      .form-input {
        width: 100%;
        padding: 14px 16px;
        border: 1px solid var(--gray-100);
        border-radius: 12px;
        font-size: 15px;
        margin-bottom: 20px;
        background: var(--gray-50);
        transition: all 0.3s ease;
      }

      .form-input:focus {
        outline: none;
        border-color: var(--primary-light);
        box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        background: white;
      }

      .set-password-button {
        width: 100%;
        padding: 14px;
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
        color: white;
        font-weight: 600;
        border: none;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 16px;
      }

      .set-password-button:hover {
        background: linear-gradient(135deg, var(--primary-dark), var(--primary));
        box-shadow: 0 8px 16px rgba(79, 70, 229, 0.2);
        transform: translateY(-1px);
      }

      .set-password-button:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .message {
        margin-top: 20px;
        padding: 12px 16px;
        border-radius: 10px;
        font-size: 14px;
        text-align: center;
        animation: fadeIn 0.3s ease;
      }

      .message.success {
        background: rgba(34, 197, 94, 0.1);
        color: var(--success);
        border: 1px solid rgba(34, 197, 94, 0.2);
      }

      .message.error {
        background: rgba(239, 68, 68, 0.1);
        color: var(--error);
        border: 1px solid rgba(239, 68, 68, 0.2);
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

      @media (max-width: 480px) {
        .set-password-card {
          padding: 24px;
        }
      }
    `}</style>
    </div>
  </>
);

}
