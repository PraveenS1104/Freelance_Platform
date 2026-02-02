import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import supabase from "../supabaseClient";
import axios from "axios";

import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiMapPin,
  FiArrowRight,
} from "react-icons/fi";

const ClientSignup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");

  const [phone, setPhone] = useState("");
  const [zip, setZip] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  /* ---------------- PASSWORD CHECK ---------------- */
  const checkPasswordStrength = (pass) => {
    let score = 0;

    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    let strength = "Very Weak";

    if (score <= 2) strength = "Weak";
    else if (score === 3) strength = "Good";
    else if (score >= 4) strength = "Strong";

    setPasswordStrength(strength);
  };

  /* ---------------- GEO ---------------- */
  const fetchCoordinates = async (zipCode, countryCode = "IN") => {
    const apiKey = "d3c0560e7bfa4437838d43420696cc8c";

    try {
      const response = await axios.get(
        `https://api.opencagedata.com/geocode/v1/json?q=${zipCode},${countryCode}&key=${apiKey}`
      );

      if (response.data.results.length === 0) return null;

      const { lat, lng } = response.data.results[0].geometry;

      return { lat, lng };
    } catch (error) {
      console.error("Geocode error:", error);
      return null;
    }
  };

  /* ---------------- SIGNUP ---------------- */
  const handleSignup = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      /* Password Validation */
      if (passwordStrength !== "Strong") {
        setError("Password must be STRONG");
        setLoading(false);
        return;
      }

      /* Location */
      const coords = await fetchCoordinates(zip);

      if (!coords) {
        setError("Invalid ZIP code");
        setLoading(false);
        return;
      }

      const { lat, lng } = coords;

      /* Auth */
      const { data: authData, error: authError } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              phone,
              zip,
              latitude: lat,
              longitude: lng,
            },
          },
        });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      /* DB */
      const { error: dbError } = await supabase.from("clients").insert([
        {
          id: authData.user.id,
          full_name: name,
          email,
          phone,
          zip_code: zip,
          latitude: lat,
          longitude: lng,
        },
      ]);

      if (dbError) {
        setError("DB Error: " + dbError.message);
        setLoading(false);
        return;
      }

      alert("Signup successful! Check email to verify.");
      navigate("/clientlogin");
    } catch (err) {
      setError("Unexpected error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="card-header">
          <h2>Client Signup</h2>
          <p>Create your client account</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSignup} className="signup-form">
          {/* NAME */}
          <div className="input-group">
            <div className="input-icon">
              <FiUser />
            </div>

            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="form-input"
            />
          </div>

          {/* EMAIL */}
          <div className="input-group">
            <div className="input-icon">
              <FiMail />
            </div>

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-input"
            />
          </div>

          {/* PASSWORD */}
          <div className="input-group">
            <div className="input-icon">
              <FiLock />
            </div>

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                const val = e.target.value;
                setPassword(val);
                checkPasswordStrength(val);
              }}
              required
              className="form-input"
            />
          </div>

          {/* PASSWORD STRENGTH */}
          {password && (
            <div
              style={{
                marginTop: "-10px",
                marginBottom: "15px",
                fontSize: "14px",
                fontWeight: "600",
                color:
                  passwordStrength === "Strong"
                    ? "green"
                    : passwordStrength === "Good"
                    ? "orange"
                    : "red",
              }}
            >
              Strength: {passwordStrength}
            </div>
          )}

          {/* PHONE */}
          <div className="input-group">
            <div className="input-icon">
              <FiPhone />
            </div>

            <input
              type="text"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="form-input"
            />
          </div>

          {/* ZIP */}
          <div className="input-group">
            <div className="input-icon">
              <FiMapPin />
            </div>

            <input
              type="text"
              placeholder="ZIP / Postal Code"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              required
              className="form-input"
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            className="signup-button"
            disabled={loading || passwordStrength !== "Strong"}
          >
            {loading ? (
              <div className="button-loading">
                Signing up...
              </div>
            ) : (
              <>
                <span>Create Account</span>
                <FiArrowRight className="signup-arrow" />
              </>
            )}
          </button>
        </form>

        {/* LINKS */}
        <div className="signup-links">
          <p>
            Already have an account?{" "}
            <Link to="/clientlogin">Login here</Link>
          </p>

          <div className="divider">
            <span>Or</span>
          </div>

          <p className="worker-redirect">
            Are you a worker?{" "}
            <button
              onClick={() => navigate("/signup/worker")}
              className="worker-button"
            >
              Sign up as Worker
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClientSignup;
