import { useState, useContext, useEffect } from "react";
import {
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Grid,
  Box,
  Paper
} from "@mui/material";
import { FormContext } from "./FormProvider";
import "./ChampionshipStyles.css";

// Componente SVG personalizado para el icono (bate de oro)
function GoldBatIcon({ checked }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={checked ? "#FFD700" : "none"}
      stroke="#FFD700"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-7z" />
    </svg>
  );
}

// Componente Checkbox personalizado que usa el GoldBatIcon
function CustomCheckbox(props) {
  return (
    <Checkbox
      {...props}
      icon={<GoldBatIcon checked={false} />}
      checkedIcon={<GoldBatIcon checked={true} />}
      sx={{
        '&.Mui-checked': {
          '& svg': {
            animation: 'pulse 1.5s infinite',
            '@keyframes pulse': {
              '0%': { filter: 'drop-shadow(0 0 0px rgba(255, 215, 0, 0.7))' },
              '50%': { filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.9))' },
              '100%': { filter: 'drop-shadow(0 0 0px rgba(255, 215, 0, 0.7))' }
            }
          }
        }
      }}
    />
  );
}

function CustomizationForm({
  campeonato,
  handleChange,
  selectedCategories,
  setSelectedCategories,
  dobleHeats,
  setDobleHeats,
  formData,
}) {
  const { setFormData } = useContext(FormContext);
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch de las categorías (infoPrimeraRonda)
  useEffect(() => {
    if (!campeonato) {
      console.error("Error: `campeonato` es undefined o null");
      setError("No se ha seleccionado un campeonato válido");
      return;
    }
    
    const fetchCategories = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(
          `https://daw2b4.iesmontenaranco.com:8000/api/infoPrimeraRonda/${campeonato}`
        );
        if (!response.ok) {
          throw new Error(
            `Error en la API: ${response.status} ${response.statusText}`
          );
        }
        const data = await response.json();
        setDatos(data.data);
        setLoading(false);
      } catch (error) {
        console.error("Error al obtener las categorías:", error);
        setError("No se pudieron cargar las categorías. Intente nuevamente.");
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, [campeonato]);

  // Actualiza por defecto los estados selectedCategories y dobleHeats
  useEffect(() => {
    if (datos.length > 0) {
      const preselectedCategories = datos.reduce((acc, category) => {
        if (category.num_grupos > 0) {
          acc[category.id_categoria] = category;
        }
        return acc;
      }, {});
      setSelectedCategories(preselectedCategories);

      // Lista de categorías que queremos marcar como doble heat por defecto
      const dobleHeatPorDefecto = [
        "Proficient Men",
        "Proficient Women",
        "Juniors U16",
        "Juniors U12",
      ];
      const preselectedDobleHeats = datos.reduce((acc, category) => {
        acc[category.id_categoria] = dobleHeatPorDefecto.includes(
          category.categoria
        );
        return acc;
      }, {});
      setDobleHeats(preselectedDobleHeats);

      setFormData((prev) => ({
        ...prev,
        selectedCategories: preselectedCategories,
        dobleHeats: preselectedDobleHeats,
      }));
    }
  }, [datos, setFormData, setSelectedCategories, setDobleHeats]);

  // Funciones para manejar la selección de categoría y doble heats
  const handleCategorySelect = (categoryId) => (event) => {
    const value = event.target.checked;
    setSelectedCategories((prevState) => {
      const updated = { ...prevState };
      if (value) {
        const selectedCategory = datos.find((cat) => cat.id_categoria === categoryId);
        updated[categoryId] = selectedCategory;
      } else {
        delete updated[categoryId];
      }
      setFormData((prev) => ({ ...prev, selectedCategories: updated }));
      return updated;
    });
  };

  const handleDobleHeatsChange = (categoryId) => (event) => {
    const value = event.target.checked;
    setDobleHeats((prevState) => {
      const updated = { ...prevState, [categoryId]: value };
      setFormData((prev) => ({ ...prev, dobleHeats: updated }));
      return updated;
    });
  };

  return (
    <div>
      <Typography variant="h5" className="championship-title" sx={{ mb: 3 }}>
        Personalización de Categorías
      </Typography>
      
      {loading ? (
        <Typography variant="body1" textAlign="center" color="#ECF0F1">
          Cargando categorías...
        </Typography>
      ) : error ? (
        <Typography variant="body1" textAlign="center" sx={{ color: 'var(--error-red)' }}>
          {error}
        </Typography>
      ) : (
        datos.map((category) => (
          <Paper
            key={category.id_categoria}
            className="gold-card"
            sx={{
              p: 2,
              mb: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 15px 30px rgba(255, 215, 0, 0.2)',
              }
            }}
          >
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#FFD700', 
                borderBottom: '1px solid rgba(255, 215, 0, 0.3)',
                pb: 1,
                mb: 2
              }}
            >
              {category.categoria}
            </Typography>
            
            <FormControlLabel
              control={
                <CustomCheckbox
                  checked={!!selectedCategories[category.id_categoria]}
                  onChange={handleCategorySelect(category.id_categoria)}
                />
              }
              label={
                <Typography sx={{ color: '#ECF0F1' }}>
                  Seleccionar categoría
                </Typography>
              }
            />
            
            <Grid container spacing={2} mt={1}>
              <Grid item xs={6} sm={4}>
                <TextField
                  label="# Participantes"
                  value={category.num_grupos || ""}
                  fullWidth
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: '#ECF0F1',
                      '& fieldset': {
                        borderColor: 'rgba(255, 215, 0, 0.5)',
                      }
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 215, 0, 0.7)',
                    },
                    '& .Mui-disabled': {
                      '& .MuiOutlinedInput-input': {
                        color: '#ECF0F1',
                        opacity: 0.7
                      }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  label="1ª Ronda"
                  value={category.primera_ronda || ""}
                  fullWidth
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: '#ECF0F1',
                      '& fieldset': {
                        borderColor: 'rgba(255, 215, 0, 0.5)',
                      }
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 215, 0, 0.7)',
                    },
                    '& .Mui-disabled': {
                      '& .MuiOutlinedInput-input': {
                        color: '#ECF0F1',
                        opacity: 0.7
                      }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  label="# Heats 1ª Ronda"
                  value={
                    dobleHeats[category.id_categoria]
                      ? `${category.numero_tandas} x2`
                      : category.numero_tandas
                  }
                  fullWidth
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: '#ECF0F1',
                      '& fieldset': {
                        borderColor: 'rgba(255, 215, 0, 0.5)',
                      }
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 215, 0, 0.7)',
                    },
                    '& .Mui-disabled': {
                      '& .MuiOutlinedInput-input': {
                        color: '#ECF0F1',
                        opacity: 0.7
                      }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  label="# Personas/Heat"
                  value={
                    category.num_grupos_tanda
                      ? `${category.num_grupos_tanda.personas_tanda}${
                          category.num_grupos_tanda.resto
                            ? " + " + category.num_grupos_tanda.resto
                            : ""
                        }`
                      : "N/A"
                  }
                  fullWidth
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: '#ECF0F1',
                      '& fieldset': {
                        borderColor: 'rgba(255, 215, 0, 0.5)',
                      }
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 215, 0, 0.7)',
                    },
                    '& .Mui-disabled': {
                      '& .MuiOutlinedInput-input': {
                        color: '#ECF0F1',
                        opacity: 0.7
                      }
                    }
                  }}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <FormControlLabel
                  control={
                    <CustomCheckbox
                      checked={dobleHeats[category.id_categoria] || false}
                      onChange={handleDobleHeatsChange(category.id_categoria)}
                    />
                  }
                  label={
                    <Typography sx={{ color: '#ECF0F1' }}>
                      X2 Heats
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </Paper>
        ))
      )}
      
      {!loading && !error && datos.length === 0 && (
        <Box 
          textAlign="center" 
          p={4} 
          className="gold-card"
          sx={{ borderColor: 'rgba(255, 215, 0, 0.3)' }}
        >
          <Typography variant="h6" color="#FFD700">
            No hay categorías disponibles
          </Typography>
          <Typography variant="body1" color="#ECF0F1" mt={1}>
            Asegúrese de haber configurado correctamente el campeonato.
          </Typography>
        </Box>
      )}
    </div>
  );
}

export default CustomizationForm;