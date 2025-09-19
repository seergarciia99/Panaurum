// App.jsx
import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./ComponentesNavbar/NavBar";
import Footer from "./ComponenteFooter/Footer";
import Championsips from "./ComponenteChampionips/Championsips";
import Campeonato from "./componentesFormulario/Campeonato";
import { FormProvider } from "./componentesFormulario/FormProvider";
import Galeria from "./ComponenteGaleria/Galeria";
import Login from "./ComponenteLogin/Login";
import Calendario from "./ComponenteCalendario/Calendario";
import Inicio from "./ComponenteInicio/Inicio";
import Clasificacion from "./ComponenteClasificacion/Clasificacion";
import CategoriasProgreso from "./ComponenteCategoriasProgreso/CategoriasProgreso";

import Gestion2 from "./ComponenteGestion/Gestion2";

function App() {
  const location = useLocation(); 
  
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  useEffect(() => {
    const isHomePage = location.pathname === '/inicio' || location.pathname === '/';
    document.body.classList.toggle('homepage', isHomePage);
    document.body.classList.toggle('not-homepage', !isHomePage);
  }, [location.pathname]);

  return (
    
    <FormProvider>
      <Navbar 
        rol={user?.rol} 
        fotoPerfil={user?.fotoPerfil} 
        setUser={setUser} 
        isHomePage={location.pathname === '/inicio' || location.pathname === '/'} 
      />
      <Routes>
        <Route path="/" element={<Navigate to="/inicio" replace />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/campeonatos" element={<Championsips />} />
        <Route path="/crear-campeonato" element={<Campeonato />} />
        <Route path="/galeria" element={<Galeria />} />
        <Route path="/galeria/:id" element={<Galeria />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/clasificacion" element={<Clasificacion />} />
        <Route path="/categorias-progreso" element={<CategoriasProgreso />} />
        <Route path="/gestion" element={<Gestion2 />} />
      </Routes>
      <Footer />

    </FormProvider>
  );
}

export default App;
