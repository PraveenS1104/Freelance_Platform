import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import Workernavigation from "../components/Workernavigation";

export default function WorkerProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    category: "",
    proof_type: "",
    proof_url: "",
    previous_work_proof_url: "",
    zipcode: "",
    document_no: "",
  });

  const getPublicUrl = (bucket, path) => {
    if (!path) return null;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          navigate("/workerlogin");
          return;
        }

        const { data, error } = await supabase
          .from("workers")
          .select("*")
          .eq("email", user.email)
          .single();
        if (error) throw error;

        if (data) {
          const profileData = {
            ...data,
            proof_public_url: getPublicUrl("proof-of-id", data.proof_url),
            work_proof_public_url: getPublicUrl(
              "proof-of-work",
              data.previous_work_proof_url
            ),
          };
          setProfile(profileData);
          setForm(profileData);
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
      const updates = {
        full_name: form.full_name,
        category: form.category,
        proof_type: form.proof_type,
        zipcode: form.zipcode,
        document_no: form.document_no,
      };

      const { error: dbError } = await supabase
        .from("workers")
        .update(updates)
        .eq("email", profile.email);
      if (dbError) throw dbError;

      setProfile((prev) => ({ ...prev, ...updates }));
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
    navigate("/workerlogin");
  };

  if (loading) return <div className="status-message">Loading...</div>;
  if (error) return <div className="status-message error">{error}</div>;
  if (!profile) return <div className="status-message">Profile not found.</div>;

  return (
    <>
      <Workernavigation />
      <div className="profile-container">
        <div className="profile-card">
          <div className="card-header">
            <h2>{form.full_name}</h2>
            <p>{profile.email}</p>
            <span
              className={`status-badge ${
                profile.is_verified ? "verified" : "pending"
              }`}
            >
              {profile.is_verified ? "Verified ✔" : "Pending Approval"}
            </span>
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
                <label>Category</label>
                <input
                  type="text"
                  name="category"
                  value={form.category || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Proof Type</label>
                <input
                  type="text"
                  name="proof_type"
                  value={form.proof_type || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Zipcode</label>
                <input
                  type="text"
                  name="zipcode"
                  value={form.zipcode || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
              <div className="detail-item">
                <label>Document Number</label>
                <input
                  type="text"
                  name="document_no"
                  value={form.document_no || ""}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>
          ) : (
            <div className="details-grid">
              <div className="detail-item">
                <strong>Category:</strong> <span>{profile.category}</span>
              </div>
              <div className="detail-item">
                <strong>Proof Type:</strong> <span>{profile.proof_type}</span>
              </div>
              <div className="detail-item">
                <strong>Zipcode:</strong> <span>{profile.zipcode}</span>
              </div>
              <div className="detail-item">
                <strong>Document Number:</strong>{" "}
                <span>{profile.document_no || "Not provided"}</span>
              </div>
              <div className="detail-item">
                <strong>ID Proof:</strong>{" "}
                <a
                  href={profile.proof_public_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View
                </a>
              </div>
              <div className="detail-item">
                <strong>Work Proof:</strong>{" "}
                <a
                  href={profile.work_proof_public_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View
                </a>
              </div>
            </div>
          )}

          <div className="button-group">
            {isEditing ? (
              <>
                <button
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="save-button"
                >
                  {isUpdating ? "Saving..." : "Save"}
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
      </div>
      <style jsx>{`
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
        .avatar-image {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid var(--primary);
          margin-bottom: 8px;
        }
        .card-header h2 {
          color: var(--gray-900);
          font-size: 24px;
          margin: 0;
        }
        .card-header p {
          color: var(--gray-500);
          font-size: 16px;
          margin: 0;
        }
        .status-badge {
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
        }
        .status-badge.verified {
          background: rgba(16, 185, 129, 0.1);
          color: #065f46;
        }
        .status-badge.pending {
          background: rgba(234, 179, 8, 0.1);
          color: #92400e;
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
        .form-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 16px;
          font-family: inherit;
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
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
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
    </>
  );
}
