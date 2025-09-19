import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, Typography, TextField } from "@mui/material";
import "./CategoriasProgreso.css";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import FaceIcon from '@mui/icons-material/Face';
import Face3Icon from '@mui/icons-material/Face3';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Diversity2Icon from '@mui/icons-material/Diversity2';
import GroupsIcon from "@mui/icons-material/Groups";
import GroupIcon from '@mui/icons-material/Group';
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import ChildCareIcon from '@mui/icons-material/ChildCare';
import FlagIcon from '@mui/icons-material/Flag';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import Looks6Icon from '@mui/icons-material/Looks6';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const iconMap = {
  "Proficient Men": <FaceIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Proficient Women": <Face3Icon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Juniors U16": (
    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
      <LooksOneIcon fontSize="large" sx={{ color: "#FFD700" }} />
      <Looks6Icon fontSize="large" sx={{ color: "#FFD700" }} />
    </div>
  ),
  "Juniors U12": (
    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
      <LooksOneIcon fontSize="large" sx={{ color: "#FFD700" }} />
      <LooksTwoIcon fontSize="large" sx={{ color: "#FFD700" }} />
    </div>
  ),
  "Veterans": <MilitaryTechIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Classic Pan": <PanoramaFishEyeIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Two Person Team": <GroupIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Three Person Team": <GroupsIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Five Person Team": <Diversity2Icon fontSize="large" sx={{ color: "#FFD700" }} />,
  "National Team": <FlagIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Pikkies": <ChildCareIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Under the moon": <DarkModeIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Blind date": <VisibilityOffIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Pinchin Trophy": <EmojiEventsIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Golden Masters": <EmojiEventsOutlinedIcon fontSize="large" sx={{ color: "#FFD700" }} />,
  "Family": <FamilyRestroomIcon fontSize="large" sx={{ color: "#FFD700" }} />,
};

const CategoriasProgreso = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const campeonatoId = localStorage.getItem("campeonatoProgresoId");

  useEffect(() => {
    if (!campeonatoId) {
      setError("No hay un campeonato seleccionado.");
      return;
    }

    const fetchCategorias = async () => {
      setLoading(true);
      setError(null);

      // Mostrar indicador de carga
      MySwal.fire({
        title: <strong>Cargando categorías</strong>,
        html: <p>Obteniendo información, por favor espere...</p>,
        allowOutsideClick: false,
        didOpen: () => {
          MySwal.showLoading();
        },
        background: "#2C3E50",
        color: "#ECF0F1",
        customClass: {
          title: "text-gold"
        }
      });

      try {
        const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/competicionesPorCampeonato/${campeonatoId}`);
        if (!response.ok) throw new Error("Error al obtener las categorías");

        const data = await response.json();
        if (data.data && Array.isArray(data.data)) {
          console.log(data.data);
          const categoriasProcesadas = data.data.map((categoria) => {
            return {
              id: categoria.id, // ID de la COMPETICIÓN
              nombre: categoria.categoria
            };
          });

          setCategorias(categoriasProcesadas);
          MySwal.close(); // Cerrar el indicador de carga
        } else {
          setError("Formato de datos incorrecto.");
          MySwal.fire({
            title: <strong>Error</strong>,
            html: <p>Formato de datos incorrecto.</p>,
            icon: "error",
            confirmButtonText: "Aceptar",
            background: "#2C3E50",
            color: "#ECF0F1",
            confirmButtonColor: "#3b82f6",
            customClass: {
              title: "text-gold",
              confirmButton: "swal-confirm-button"
            }
          });
        }
      } catch (err) {
        setError("No se pudo cargar la información.");
        MySwal.fire({
          title: <strong>Error</strong>,
          html: <p>No se pudo cargar la información. Por favor, intente de nuevo.</p>,
          icon: "error",
          confirmButtonText: "Aceptar",
          background: "#2C3E50",
          color: "#ECF0F1",
          confirmButtonColor: "#3b82f6",
          customClass: {
            title: "text-gold",
            confirmButton: "swal-confirm-button"
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCategorias();
  }, [campeonatoId]);

  // Filtrar categorías según la búsqueda
  let categoriasFiltradas = categorias.filter((categoria) =>
    categoria.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Guardar ID de competición en localStorage al hacer clic
  const handleCategoriaClick = (idCompeticion) => {
    localStorage.setItem("competicionId", idCompeticion);
    navigate("/gestion");
  };

  return (
    <div className="categorias-container" style={{
      background: "linear-gradient(145deg, #1A252F, #2C3E50)",
      minHeight: "100vh",
      color: "#ECF0F1",
      paddingTop: "20px"
    }}>
      <h2 style={{
        fontSize: "1.75rem",
        fontWeight: "bold",
        marginBottom: "1.5rem",
        color: "#FFD700",
        textAlign: "center",
        textShadow: "0 1px 2px rgba(0, 0, 0, 0.5)",
        borderBottom: "2px solid rgba(255, 215, 0, 0.3)",
        paddingBottom: "0.75rem",
        maxWidth: "900px",
        margin: "0 auto 1.5rem"
      }}>
        Categorías del Campeonato
      </h2>

      {/* Contenedor para la búsqueda */}
      <div style={{
        maxWidth: "900px",
        margin: "0 auto 1.5rem",
        padding: "1rem",
        background: "rgba(44, 62, 80, 0.7)",
        borderRadius: "12px",
        border: "2px solid #FFD700"
      }}>
        {/* Barra de búsqueda */}
        <TextField
          label="Buscar categoría"
          variant="outlined"
          fullWidth
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: '#FFD700',
              '& fieldset': {
                borderColor: '#FFD700',
                borderWidth: '2px'
              },
              '&:hover fieldset': {
                borderColor: '#FFD700',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#FFD700',
              }
            },
            '& .MuiInputLabel-root': {
              color: '#FFD700',
              '&.Mui-focused': {
                color: '#FFD700',
              }
            },
            '& .MuiInputBase-input': {
              color: '#ECF0F1'
            }
          }}
        />
      </div>

      {loading ? (
        <p className="text-center" style={{ color: "#ECF0F1", fontSize: "1.1rem" }}>
          Cargando categorías...
        </p>
      ) : error ? (
        <p style={{ 
          textAlign: "center", 
          color: "#FF4444", 
          fontSize: "1.1rem",
          backgroundColor: "rgba(255, 68, 68, 0.1)",
          border: "1px solid #FF4444",
          padding: "10px",
          borderRadius: "8px",
          maxWidth: "600px",
          margin: "0 auto"
        }}>
          {error}
        </p>
      ) : categoriasFiltradas.length > 0 ? (
        <div className="categorias-grid" style={{
          maxWidth: "900px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "1.5rem",
          justifyItems: "center"
        }}>
          {categoriasFiltradas.map((categoria) => (
            <Card 
              key={categoria.id} 
              onClick={() => handleCategoriaClick(categoria.id)}
              sx={{
                width: "180px",
                height: "180px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                backgroundColor: "rgba(44, 62, 80, 0.9)",
                boxShadow: "0 8px 25px rgba(0, 0, 0, 0.3)",
                border: "2px solid #FFD700",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-10px) scale(1.05)",
                  boxShadow: "0 15px 30px rgba(255, 215, 0, 0.2)",
                  backgroundColor: "rgba(44, 62, 80, 0.95)",
                }
              }}
            >
              <CardContent sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                padding: "16px",
              }}>
                <div style={{ 
                  marginBottom: "15px",
                  width: "60px",
                  height: "60px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(26, 37, 47, 0.7)",
                  borderRadius: "50%",
                  padding: "10px",
                  border: "1px solid rgba(255, 215, 0, 0.3)"
                }}>
                  {iconMap[categoria.nombre] || <SportsSoccerIcon fontSize="large" sx={{ color: "#FFD700" }} />}
                </div>
                <Typography 
                  variant="h6" 
                  sx={{
                    fontWeight: "bold",
                    color: "#ECF0F1",
                    fontSize: "1rem",
                    textAlign: "center",
                    lineHeight: 1.3
                  }}
                >
                  {categoria.nombre}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div style={{
          textAlign: "center",
          padding: "30px",
          margin: "20px auto",
          maxWidth: "600px",
          backgroundColor: "rgba(44, 62, 80, 0.7)",
          borderRadius: "12px",
          border: "2px solid rgba(255, 215, 0, 0.3)"
        }}>
          <SportsSoccerIcon sx={{ fontSize: 60, color: "rgba(255, 215, 0, 0.5)", marginBottom: "16px" }} />
          <Typography variant="h6" sx={{ color: "#ECF0F1" }}>
            No hay categorías disponibles.
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(236, 240, 241, 0.7)", marginTop: "8px" }}>
            Intente con otros criterios de búsqueda o compruebe el campeonato seleccionado.
          </Typography>
        </div>
      )}
    </div>
  );
};

export default CategoriasProgreso;