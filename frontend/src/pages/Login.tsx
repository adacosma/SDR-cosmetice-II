import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/recommendations");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-page">
    <section className="auth-card">
      <h1><em>Welcome back</em></h1>

      <form onSubmit={handleSubmit}>
        <label className="field-label">Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" required/>
        </label>
        <label className="field-label">Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password..." required/>
        </label>
        {message && <div className="inline-alert">{message}</div>}
        <button className="button-primary" type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
      </form>
      <p className="auth-foot">Don't have an account?<Link to="/register"> Create one</Link></p>
    </section>
  </main>;
}
