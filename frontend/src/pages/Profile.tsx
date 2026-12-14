export default function Profile() {
  const username = localStorage.getItem("skinmatch_username");

  return (
      <main className="page-shell profile-page">
        <span className="eyebrow">SPATIUL TAU PERSONAL</span>
        <h1>
          Profilul <em>meu.</em>
        </h1>
        <section className="profile-card">
          <div className="profile-avatar">♡</div>
          <div>
            <h2>{username || "Bine ai venit in SkinMatch"}</h2>
            <p>
              Informatiile profilului vor fi incarcate din endpointul de utilizator autentificat.
            </p>
          </div>
        </section>
        <div className="notice-state">
          Backend-ul actual nu expune inca un endpoint GET pentru profil si nici istoricul ratingurilor. Le putem adauga dupa ce stabilim fluxul de autentificare.
        </div>
      </main>
  );
}