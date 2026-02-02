
import { useState } from "react";
import supabase from "../supabaseClient";
import Authnavbar from "../components/Authnavbar";
export default function ClientResetPassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handlePasswordUpdate = async () => {
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage("❌ Error: " + error.message);
    } else {
      setMessage("✅ Password updated! You can now log in.");
    }
  };

  return (
    <div>
      <Authnavbar/>
      <h2>Set New Password</h2>
      <input
        type="password"
        placeholder="Enter new password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handlePasswordUpdate}>Update Password</button>
      <p>{message}</p>
    </div>
  );
}
