import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [skinType, setSkinType] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await register({ username, email, password, skinType });
      navigate("/login");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-page">
    <section className="auth-card">
      <h1><em>Create account</em></h1>
      <form onSubmit={handleSubmit}>
        <label className="field-label"> Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="..." required/>
        </label>
        <label className="field-label"> Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" required/>
        </label>
        <label className="field-label"> Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="..." required/>
        </label>
        <label className="field-label"> Skin type
          <select value={skinType} onChange={(e) => setSkinType(e.target.value)} required>
            <option value="" disabled>Choose skin type</option>
            <option value="Dry">Dry</option>
            <option value="Oily">Oily</option>
            <option value="Normal">Normal</option>
            <option value="Combination">Combination</option>
            <option value="Sensitive">Sensitive</option>
          </select>
        </label>
        {message && <div className="inline-alert">{message}</div>}
        <button className="button-primary" type="submit" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="auth-foot">Have an account? <Link to="/login"> Login</Link></p>
    </section>
  </main>;
}
