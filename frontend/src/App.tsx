import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Catalogue from "./pages/Catalogue";
import Profile from "./pages/Profile";

export default function App() {
  return (
      <BrowserRouter>
        <div className="app">
          <Header />
          <Routes>
            <Route path="/catalog" element={<Catalogue />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
      </BrowserRouter>
  );
}