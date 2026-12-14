import { Link } from "react-router-dom";

export default function Login() {
  return <main className="auth-page">
    <section className="auth-card">
      <h1><em>Welcome back</em></h1>

      <form onSubmit={(e) => e.preventDefault()}>
        <label className="field-label">Email
          <input type="email" placeholder="name@email.com" required/>
        </label>
        <label className="field-label">Password
          <input type="password" placeholder="Enter your password..." required/>
        </label>
        <button className="button-primary" type="submit">Login</button>
        </form><p className="auth-foot">Don't have an account?<Link to="/register"> Create one</Link></p>
    </section>
  </main>;
}
