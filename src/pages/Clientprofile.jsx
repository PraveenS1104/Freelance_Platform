import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import Clientnavigation from "../components/Clientnavigation";

export default function ClientProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    zip_code: "",
    latitude: "",
    longitude: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          navigate("/clientlogin");
          return;
        }

        const { data, error } = await supabase
          .from("clients")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setProfile(data);
          setForm(data);
        }
      } catch (err) {
        setError("Failed to fetch profile: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    setMessage("");
    try {
      const { error } = await supabase
        .from("clients")
        .update({
          full_name: form.full_name,
          phone: form.phone,
          email: form.email,
          zip_code: form.zip_code,
          latitude: form.latitude,
          longitude: form.longitude,
        })
        .eq("id", profile.id);

      if (error) throw error;

      setProfile(form);
      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setMessage("Error updating profile: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setForm(profile);
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) return <div className="status-message">Loading your profile...</div>;
  if (error) return <div className="status-message error">{error}</div>;
  if (!profile) return <div className="status-message">Could not find your profile.</div>;

  return (
    <>
      <Clientnavigation />
      <div className="profile-container">
        <div className="profile-card">
          <div className="card-header">
            <div className="avatar-placeholder">
              {form.full_name ? form.full_name.charAt(0).toUpperCase() : "C"}
            </div>
            <h2>{form.full_name}</h2>
            <p>{profile.email}</p>
          </div>

          {message && (
            <div
              className={`message ${
                message.includes("Error") ? "error" : "success"
              }`}
            >
              {message}
            </div>
          )}

          {isEditing ? (
            <div className="details-grid">
              <div className="detail-item">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={form.full_name || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Zip Code</label>
                <input
                  type="text"
                  name="zip_code"
                  value={form.zip_code || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Latitude</label>
                <input
                  type="number"
                  step="0.000001"
                  name="latitude"
                  value={form.latitude || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Longitude</label>
                <input
                  type="number"
                  step="0.000001"
                  name="longitude"
                  value={form.longitude || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>
          ) : (
            <div className="details-grid">
              <div className="detail-item">
                <strong>Phone Number:</strong>{" "}
                <span>{profile.phone || "Not provided"}</span>
              </div>
              <div className="detail-item">
                <strong>Email:</strong>{" "}
                <span>{profile.email || "Not provided"}</span>
              </div>
              <div className="detail-item">
                <strong>Zip Code:</strong>{" "}
                <span>{profile.zip_code || "Not provided"}</span>
              </div>
              <div className="detail-item">
                <strong>Latitude:</strong>{" "}
                <span>{profile.latitude || "Not provided"}</span>
              </div>
              <div className="detail-item">
                <strong>Longitude:</strong>{" "}
                <span>{profile.longitude || "Not provided"}</span>
              </div>
            </div>
          )}

          <div className="button-group">
            {isEditing ? (
              <>
                <button
                  onClick={handleUpdate}
                  className="save-button"
                  disabled={isUpdating}
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
                <button onClick={handleCancel} className="cancel-button">
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="edit-button"
              >
                Edit Profile
              </button>
            )}
          </div>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>

        <style jsx>{`
          /* --- Styles Section --- */
          :root {
            --primary: #4f46e5;
            --gray-50: #f9fafb;
            --gray-100: #f3f4f6;
            --gray-500: #6b7280;
            --gray-700: #374151;
            --gray-900: #111827;
          }
          .profile-container {
            min-height: 100vh;
            padding: 40px 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--gray-50);
            font-family: system-ui, sans-serif;
          }
          .profile-card {
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
            width: 100%;
            max-width: 700px;
          }
          .card-header {
            text-align: center;
            margin-bottom: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
          }
          .avatar-placeholder {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: var(--primary);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 32px;
            font-weight: 600;
            margin-bottom: 10px;
          }
          .card-header h2 {
            color: var(--gray-900);
            font-size: 28px;
            margin: 0;
          }
          .card-header p {
            color: var(--gray-500);
            font-size: 16px;
            margin: 0;
          }
          .message {
            margin-bottom: 20px;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 14px;
            text-align: center;
          }
          .message.success {
            background: rgba(16, 185, 129, 0.1);
            color: #065f46;
          }
          .message.error {
            background: rgba(239, 68, 68, 0.1);
            color: #7f1d1d;
          }
          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            border-top: 1px solid var(--gray-100);
            padding-top: 24px;
          }
          .detail-item {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .detail-item strong,
          .detail-item label {
            font-size: 14px;
            color: var(--gray-700);
            font-weight: 500;
          }
          .detail-item span {
            font-size: 16px;
            color: var(--gray-900);
          }
          .detail-item.full-width {
            grid-column: 1 / -1;
          }
          .address-display {
            font-size: 16px;
            color: var(--gray-900);
            line-height: 1.5;
          }
          .form-input,
          .form-textarea,
          .form-select {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            font-size: 16px;
            font-family: inherit;
          }
          .form-select:disabled {
            background-color: #f3f4f6;
            cursor: not-allowed;
          }
          .button-group {
            display: flex;
            gap: 12px;
            margin-top: 30px;
          }
          .edit-button,
          .save-button,
          .cancel-button {
            flex: 1;
            padding: 12px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
          }
          .edit-button {
            background: #f3f4f6;
            color: #374151;
          }
          .save-button {
            background: var(--primary);
            color: white;
          }
          .cancel-button {
            background: #e5e7eb;
            color: #374151;
          }
          .logout-button {
            width: 100%;
            padding: 16px;
            background: #4f46e5;
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.3s ease;
            margin-top: 12px;
          }
          @media (max-width: 640px) {
            .details-grid {
              grid-template-columns: 1fr;
            }
            .profile-card {
              padding: 24px;
            }
          }
        `}</style>
      </div>
    </>
  );
}

