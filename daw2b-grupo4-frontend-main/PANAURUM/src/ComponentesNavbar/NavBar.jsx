import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./NavBar.css";
import logo from "../assets/image.png";
import { useTranslation } from "react-i18next";

const Navbar = ({ rol, setUser, isHomePage }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Cargar el rol desde localStorage en caso de que la página se recargue
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const userRole = rol || storedUser?.roles?.[0]?.name || null; // Tomar el primer rol asignado
  const token = localStorage.getItem("token");


  useEffect(() => {
    const handleScroll = () => {
      const navbar = document.querySelector(".navbar");
      if (isHomePage) {
        navbar.classList.toggle("navbar-scrolled", window.scrollY > 50);
      }
    };
  
    if (isHomePage) {
      window.addEventListener("scroll", handleScroll);
    }
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      const navbar = document.querySelector(".navbar");
      navbar.classList.remove("navbar-scrolled");
    };
  }, [isHomePage]);

  const handleLogout = async () => {
    try {
      // Llamar a la API para cerrar sesión
      const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Enviar el token en el encabezado
        },
      });

      if (!response.ok) {
        throw new Error("Error al cerrar sesión en el servidor");
      }

      // Limpiar usuario en localStorage y actualizar estado
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);

      // Redirigir a la página de inicio y recargar la página
      navigate("/inicio");
      window.location.reload();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg">
      <div className="navbar-brand-container">
        <NavLink className="navbar-brand" to="/inicio">
          <img src={logo} alt="Logo" className="navbar-logo" />
        </NavLink>
      </div>

      <button
        className="navbar-toggler"
        type="button"
        data-toggle="collapse"
        data-target="#navbarContent"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarContent">
        <ul className="navbar-nav main-nav">
          {/* Elementos para ADMIN */}
          {userRole === "admin" && (
            <li className="nav-item">
              <NavLink className="nav-link" to="/crear-campeonato">
                {t("Crear Campeonato")}
              </NavLink>
            </li>
          )}


          {(userRole === "admin" || userRole === "juez") && (
            <li className="nav-item">
            <NavLink className="nav-link" to="/campeonatos">
              {t("Mis Campeonatos")}
            </NavLink>
          </li>
          )}

          {/* Elementos para TODOS los usuarios */}
          <li className="nav-item">
            <NavLink className="nav-link" to="/galeria">
              {t("Galeria")}
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink className="nav-link" to="/calendario">
              {t("Calendario")}
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink className="nav-link" to="/clasificacion">
              {t("Clasificación")}
            </NavLink>
          </li>
        </ul>

        {/* Sección de Login / Logout */}
        <ul className="navbar-nav auth-nav">
          {userRole ? (
            <li className="nav-item">
              <button
                className="nav-link logout-button"
                onClick={handleLogout}
                style={{
                  background: "none",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                  fontSize: "inherit",
                  fontFamily: "inherit",
                  padding: "0",
                }}
              >
                {t("Cerrar Sesión")}
              </button>
            </li>
          ) : (
            <li className="nav-item">
              <NavLink className="nav-link" to="/login">
                {t("Iniciar Sesión")}
              </NavLink>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
