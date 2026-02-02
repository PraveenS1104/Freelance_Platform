import React, { useState } from "react";
import supabase from "../supabaseClient";
import "../Styles/job.css";

import {
  FiBriefcase,
  FiMapPin,
  FiPaperclip,
  FiCheckCircle,
  FiCheck,
  FiPhone,
  FiX,
} from "react-icons/fi";

import Clientnavigation from "../components/Clientnavigation";

const PostJobForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [files, setFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    jobTitle: "",
    category: "",
    otherCategory: "",
    description: "",
    address: "",
    pincode: "",
    startDate: "",
    endDate: "",
    contactEmail: "",
    primaryPhone: "",
    alternativePhone: "",
    linkedIn: "",
    latitude: null,
    longitude: null,
    price: 1000, // ✅ Budget
  });

  /* ---------------- INPUT ---------------- */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  /* ---------------- FILE ---------------- */
  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const removeFile = (index) => {
    setFiles((p) => p.filter((_, i) => i !== index));
  };

  /* ---------------- GEO ---------------- */
  const fetchCoordinates = async (pincode) => {
    try {
      const apiKey = "YOUR_API_KEY";

      const res = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${pincode}&key=${apiKey}`
      );

      const data = await res.json();

      if (data?.results?.length > 0) {
        const { lat, lng } = data.results[0].geometry;

        setFormData((p) => ({
          ...p,
          latitude: lat,
          longitude: lng,
        }));

        return { lat, lng };
      }
    } catch (err) {
      console.error(err);
    }

    return { lat: null, lng: null };
  };

  /* ---------------- VALIDATION ---------------- */
  const validateStep = () => {
    setError(null);

    // Step 1
    if (currentStep === 1) {
      if (
        !formData.jobTitle ||
        !formData.category ||
        !formData.description ||
        (formData.category === "other" && !formData.otherCategory)
      ) {
        setError("Fill all fields in Job Basics");
        return false;
      }
    }

    // Step 2
    if (currentStep === 2) {
      if (
        !formData.address ||
        !formData.pincode ||
        !formData.startDate ||
        !formData.endDate
      ) {
        setError("Complete Location & Schedule");
        return false;
      }
    }

    // Step 3
    if (currentStep === 3) {
      if (!formData.contactEmail || !formData.primaryPhone) {
        setError("Email and Phone are required");
        return false;
      }
    }

    return true;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (currentStep !== 5) return;

    setIsSubmitting(true);
    setError(null);

    try {
      /* AUTH */
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) throw new Error("Login required");

      /* LOCATION */
      let { latitude, longitude } = formData;

      if (formData.pincode && (!latitude || !longitude)) {
        const coords = await fetchCoordinates(formData.pincode);
        latitude = coords.lat;
        longitude = coords.lng;
      }

      if (!latitude || !longitude) {
        throw new Error("Invalid location");
      }

      /* PAYLOAD */
      const formPayload = new FormData();

      Object.entries({
        ...formData,
        latitude,
        longitude,
      }).forEach(([key, value]) => {
        formPayload.append(key, value ?? "");
      });

      files.forEach((file) => {
        formPayload.append("files", file);
      });

      /* API */
      const response = await fetch(
        "http://localhost:5000/api/jobs/post-job",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          body: formPayload,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Post failed");
      }

      alert("✅ Job posted successfully!");

      setCurrentStep(1);
      setFiles([]);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------- STEPS ---------------- */
  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep((p) => Math.min(p + 1, 5));
    }
  };

  const prevStep = () => setCurrentStep((p) => Math.max(p - 1, 1));

  const steps = [
    "Job Basics",
    "Location & Schedule",
    "Contact Info",
    "Details & Files",
    "Review & Post",
  ];

  return (
    <>
      <Clientnavigation />

      <form className="form-container" onSubmit={handleSubmit}>
        {/* PROGRESS */}
        <div className="progress-bar">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`progress-step ${i + 1 <= currentStep ? "active" : ""}`}
            >
              <div className="step-indicator">
                {i + 1 < currentStep ? <FiCheck size={16} /> : i + 1}
              </div>
              <div className="step-label">{step}</div>
            </div>
          ))}
        </div>

        {/* BODY */}
        <div className="form-body">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <fieldset>
              <legend>
                <FiBriefcase /> Job Basics
              </legend>

              <input
                name="jobTitle"
                placeholder="Job Title"
                value={formData.jobTitle}
                onChange={handleInputChange}
                required
              />

              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
              >
                <option value="">Select</option>
                <option value="plumbing">Plumbing</option>
                <option value="electrical">Electrical</option>
                <option value="painting">Painting</option>
                <option value="it-support">IT Support</option>
                <option value="content-writing">Content Writing</option>
                <option value="other">Other</option>
              </select>

              {formData.category === "other" && (
                <input
                  name="otherCategory"
                  placeholder="Other Category"
                  value={formData.otherCategory}
                  onChange={handleInputChange}
                  required
                />
              )}

              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleInputChange}
                required
              />

              {/* PRICE SLIDER */}
              <div className="form-group">
                <label>Budget: ₹{formData.price}</label>

                <input
                  type="range"
                  name="price"
                  min="500"
                  max="50000"
                  step="500"
                  value={formData.price}
                  onChange={handleInputChange}
                />
              </div>
            </fieldset>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <fieldset>
              <legend>
                <FiMapPin /> Location
              </legend>

              <textarea
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleInputChange}
                required
              />

              <input
                name="pincode"
                placeholder="Pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                required
              />

              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                required
              />

              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                required
              />
            </fieldset>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <fieldset>
              <legend>
                <FiPhone /> Contact
              </legend>

              <input
                type="email"
                name="contactEmail"
                placeholder="Email"
                value={formData.contactEmail}
                onChange={handleInputChange}
                required
              />

              <input
                name="primaryPhone"
                placeholder="Phone"
                value={formData.primaryPhone}
                onChange={handleInputChange}
                required
              />

              <input
                name="alternativePhone"
                placeholder="Alt Phone"
                value={formData.alternativePhone}
                onChange={handleInputChange}
              />

              <input
                name="linkedIn"
                placeholder="LinkedIn (Optional)"
                value={formData.linkedIn}
                onChange={handleInputChange}
              />
            </fieldset>
          )}

          {/* STEP 4 */}
          {currentStep === 4 && (
            <fieldset>
              <legend>
                <FiPaperclip /> Files
              </legend>

              <input type="file" multiple onChange={handleFileChange} />

              {files.map((f, i) => (
                <div key={i}>
                  {f.name}
                  <button type="button" onClick={() => removeFile(i)}>
                    <FiX />
                  </button>
                </div>
              ))}
            </fieldset>
          )}

          {/* STEP 5 */}
          {currentStep === 5 && (
            <fieldset>
              <legend>
                <FiCheckCircle /> Review
              </legend>

              <p>
                <strong>{formData.jobTitle}</strong>
              </p>

              <p>{formData.address}</p>

              <p>
                {formData.startDate} → {formData.endDate}
              </p>

              <p>Budget: ₹{formData.price}</p>
            </fieldset>
          )}
        </div>

        {/* NAV */}
        <div className="form-navigation">
          {currentStep > 1 && (
            <button type="button" onClick={prevStep}>
              Back
            </button>
          )}

          {currentStep < 5 && (
            <button type="button" onClick={nextStep}>
              Next
            </button>
          )}

          {currentStep === 5 && (
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Posting..." : "Post Job"}
            </button>
          )}
        </div>

        {error && <p className="form-error">{error}</p>}
      </form>
    </>
  );
};

export default PostJobForm;
