import { Link } from "react-router-dom";
export default function Register() {
  return <main className="auth-page">
    <section className="auth-card">
      <h1><em>Create account</em></h1>
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="field-label"> Username
          <input placeholder="..." required/>
        </label>
        <label className="field-label"> Email
          <input type="email" placeholder="name@email.com" required/>
        </label>
        <label className="field-label"> Password
          <input type="password" placeholder="..." required/>
        </label>
        <label className="field-label"> Skin type
          <select required defaultValue="">
            <option value="" disabled>Choose skin type</option>
            <option value="Dry">Uscat</option>
            <option value="Oily">Gras</option>
            <option value="Normal">Normal</option>
            <option value="Combination">Mixt</option>
            <option value="Sensitive">Sensibil</option>
          </select>
        </label>
        <button className="button-primary" type="submit">Create account</button>
        </form><p className="auth-foot">Have an account? <Link to="/login"> Login</Link></p>
    </section>
  </main>;
}
