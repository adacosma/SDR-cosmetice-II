import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Catalogue from "./pages/Catalogue";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Recommendations from "./pages/Recommendations";
import Register from "./pages/Register";

export default function App() {
  return (
      <BrowserRouter>
        <div className="app">
          <Header />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/catalog" element={<Catalogue />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
      </BrowserRouter>
  );
}