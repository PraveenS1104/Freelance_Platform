import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import supabase from "../supabaseClient";

import {
  FiUser,
  FiMail,
  FiLock,
  FiBriefcase,
  FiFileText,
  FiMapPin,
  FiUpload,
  FiArrowRight,
} from "react-icons/fi";

export default function WorkerSignup() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    category: "",
    proof_type: "Aadhar",
    document_no: "",
    zipcode: "",
    proof: null,
    previous_work_proof: null,
  });

  const [passwordStrength, setPasswordStrength] = useState("");

  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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

  /* ---------------- INPUT ---------------- */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "password") {
      setForm((p) => ({ ...p, password: value }));
      checkPasswordStrength(value);
      return;
    }

    if (files) {
      setForm((p) => ({ ...p, [name]: files[0] }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  /* ---------------- GEO ---------------- */
  const fetchCoordinates = async (zipcode) => {
    try {
      const apiKey = "d3c0560e7bfa4437838d43420696cc8c";

      const res = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${zipcode},India&key=${apiKey}`
      );

      const data = await res.json();

      if (data.results.length > 0) {
        return {
          latitude: data.results[0].geometry.lat,
          longitude: data.results[0].geometry.lng,
        };
      }
    } catch (err) {
      console.error("Geocode error:", err);
    }

    return { latitude: null, longitude: null };
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setMessage("");

    /* Password validation */
    if (passwordStrength !== "Strong") {
      setMessage("Password must be STRONG");
      setIsLoading(false);
      return;
    }

    /* Required fields */
    if (
      !form.full_name ||
      !form.email ||
      !form.password ||
      !form.category ||
      !form.proof ||
      !form.previous_work_proof ||
      !form.zipcode ||
      !form.document_no
    ) {
      setMessage("All fields are required.");
      setIsLoading(false);
      return;
    }

    try {
      /* Upload Proof */
      const proofPath = `proof-${Date.now()}-${form.proof.name}`;

      const { data: proofData, error: proofError } =
        await supabase.storage
          .from("worker-proofs")
          .upload(proofPath, form.proof);

      if (proofError) throw proofError;

      const prevProofPath = `prev-proof-${Date.now()}-${form.previous_work_proof.name}`;

      const { data: prevProofData, error: prevProofError } =
        await supabase.storage
          .from("worker-proofs")
          .upload(prevProofPath, form.previous_work_proof);

      if (prevProofError) throw prevProofError;

      /* Location */
      const { latitude, longitude } = await fetchCoordinates(form.zipcode);

      /* Auth */
      const { data: signupData, error: signupError } =
        await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: `${window.location.origin}/workeremailconfirmed`,
          },
        });

      if (signupError) throw signupError;

      const userId = signupData.user?.id;

      /* DB */
      const { error: insertError } = await supabase.from("workers").insert({
        user_id: userId,
        full_name: form.full_name,
        email: form.email,
        category: form.category,
        proof_type: form.proof_type,
        document_no: form.document_no,
        proof_url: proofData.path,
        previous_work_proof_url: prevProofData.path,
        zipcode: form.zipcode,
        latitude,
        longitude,
        email_verified: false,
        is_verified: false,
      });

      if (insertError) throw insertError;

      setMessage("Signup successful! Check your email.");

      setForm({
        full_name: "",
        email: "",
        password: "",
        category: "",
        proof_type: "Aadhar",
        document_no: "",
        zipcode: "",
        proof: null,
        previous_work_proof: null,
      });

      setTimeout(() => {
        navigate("/workerlogin");
      }, 3000);
    } catch (err) {
      console.error(err);
      setMessage("Error: " + err.message);
    }

    setIsLoading(false);
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="card-header">
          <h2>Worker Signup</h2>
          <p>Create your worker account</p>
        </div>

        {message && (
          <div
            className={`message ${
              message.includes("Error") ? "error-message" : "success-message"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="signup-form">

          {/* NAME */}
          <input
            name="full_name"
            placeholder="Full Name"
            value={form.full_name}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* EMAIL */}
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* PASSWORD */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* STRENGTH */}
          {form.password && (
            <div
              style={{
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

          {/* CATEGORY */}
          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* DOC NO */}
          <input
            name="document_no"
            placeholder="Document Number"
            value={form.document_no}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* ZIP */}
          <input
            name="zipcode"
            placeholder="Zipcode"
            value={form.zipcode}
            onChange={handleChange}
            required
            className="form-input"
          />

          {/* FILES */}
          <input type="file" name="proof" onChange={handleChange} required />
          <input
            type="file"
            name="previous_work_proof"
            onChange={handleChange}
            required
          />

          {/* BUTTON */}
          <button
            type="submit"
            className="signup-button"
            disabled={isLoading || passwordStrength !== "Strong"}
          >
            {isLoading ? "Signing up..." : "Create Account"}
          </button>
        </form>

        <div className="signup-links">
          <p>
            Already have an account?{" "}
            <Link to="/workerlogin">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
