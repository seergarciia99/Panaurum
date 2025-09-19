import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import "./Championsips.css";

const Championsips = () => {
  const { t } = useTranslation();
  const [campeonatos, setCampeonatos] = useState([]);
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  useEffect(() => {
    fetchCampeonatos();
  }, []);

  const fetchCampeonatos = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/campeonatos", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleUnauthorized();
        }
        throw new Error("Error al obtener los campeonatos");
      }

      const data = await response.json();
      setCampeonatos(data.data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleUnauthorized = () => {
    MySwal.fire({
      title: "Sesión expirada",
      text: "Debes iniciar sesión nuevamente.",
      icon: "warning",
      confirmButtonText: "Aceptar",
    }).then(() => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/login");
      window.location.reload();
    });
  };

  const handleVerProgreso = (id) => {
    localStorage.setItem("campeonatoProgresoId", id); // ✅ Guardar como "campeonatoProgresoId"
    
    navigate("/categorias-progreso");
  };

  const handleEditar = (id) => {
    localStorage.setItem("campeonatoId", id);
    navigate("/crear-campeonato");
  };

  const handleEliminar = async (id) => {
    const { value: confirmar } = await MySwal.fire({
      title: <strong>¿Confirmar eliminación?</strong>,
      html: `<p>Esta acción es irreversible<br><small>ID: ${id}</small></p>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
      background: "#2C3E50",
      color: "#ECF0F1",
      customClass: {
        popup: "custom-swal-popup",
        title: "gold-title",
      },
    });

    if (!confirmar) return;

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/borrarCampeonato/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleUnauthorized();
        }
        throw new Error("Error al eliminar el campeonato");
      }

      MySwal.fire({
        title: <strong>¡Eliminado!</strong>,
        html: "<p>El campeonato fue eliminado exitosamente</p>",
        icon: "success",
        timer: 2000,
        timerProgressBar: true,
        background: "#2C3E50",
        color: "#ECF0F1",
        showConfirmButton: false,
      });

      fetchCampeonatos();
    } catch (error) {
      MySwal.fire({
        title: <strong>¡Error!</strong>,
        html: `<p>${error.message}</p>`,
        icon: "error",
        background: "#2C3E50",
        color: "#ECF0F1",
      });
    }
  };

  const handleActivar = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/activarCampeonato/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleUnauthorized();
        }
        throw new Error("Error al activar el campeonato");
      }

      // ✅ Guardar como "campeonatoId" al activar
      localStorage.setItem("campeonatoId", id);

      MySwal.fire({
        title: <strong>¡Activado!</strong>,
        html: "<p>El campeonato está ahora activo</p>",
        icon: "success",
        timer: 2000,
        timerProgressBar: true,
        background: "#2C3E50",
        color: "#ECF0F1",
        showConfirmButton: false,
      });

      fetchCampeonatos();
    } catch (error) {
      MySwal.fire({
        title: <strong>¡Error!</strong>,
        html: `<p>${error.message}</p>`,
        icon: "error",
        background: "#2C3E50",
        color: "#ECF0F1",
      });
    }
  };

  return (
    <div className="mis-campeonatos-container">
      <div className="background-effect"></div>
      <h1 className="page-title">{t("Mis Campeonatos")}</h1>

      {campeonatos.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-trophy"></i>
          <h3>{t("No hay campeonatos registrados")}</h3>
        </div>
      ) : (
        <div className="campeonatos-grid">
          {campeonatos.map((campeonato) => (
            <div className="campeonato-card" key={campeonato.id}>
              <div className="card-header">
                <h2>{campeonato.nombre}</h2>
                <span
                  className={`estado-badge ${
                    campeonato.activo ? "estado-activo" : "estado-inactivo"
                  }`}
                >
                  {campeonato.activo ? "Activo" : "Inactivo"}
                </span>
              </div>

              <p>{campeonato.descripcion}</p>

              <div className="button-group">
                {!campeonato.activo && (
                  <button className="btn btn-success" onClick={() => handleActivar(campeonato.id)}>
                    <i className="fas fa-power-off"></i> {t("Activar")}
                  </button>
                )}
                <button className="btn btn-primary" onClick={() => handleVerProgreso(campeonato.id)}>
                  <i className="fas fa-chart-line"></i> {t("Progreso")}
                </button>
                <button className="btn btn-secondary" onClick={() => handleEditar(campeonato.id)}>
                  <i className="fas fa-edit"></i> {t("Editar")}
                </button>
                <button className="btn btn-danger" onClick={() => handleEliminar(campeonato.id)}>
                  <i className="fas fa-trash-alt"></i> {t("Eliminar")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Championsips;
