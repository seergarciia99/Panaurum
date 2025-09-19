import { useState, useContext, useEffect } from "react";
import {
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Grid,
  Box
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { FormContext } from "./FormProvider";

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
      {/* Ajusta la ruta según tu diseño */}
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

  // Fetch de las categorías (infoPrimeraRonda)
  useEffect(() => {
    if (!campeonato) {
      console.error("Error: `campeonato` es undefined o null");
      return;
    }
    const fetchCategories = async () => {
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
      } catch (error) {
        console.error("Error al obtener las categorías:", error);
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

  // Se muestra todo en tarjetas (Box) en lugar de un acordeón, sin cambiar funcionalidad
  return (
    <div>
      <Typography variant="h5" gutterBottom>
        Personalización de Categorías
      </Typography>
      {datos.map((category) => (
        <Box
          key={category.id_categoria}
          sx={{
            border: "1px solid #ccc",
            borderRadius: 2,
            p: 2,
            mb: 2,
            boxShadow: 1,
          }}
        >
          <Typography variant="h6" gutterBottom>
            {category.categoria}
          </Typography>
          <FormControlLabel
            control={
              <CustomCheckbox
                checked={!!selectedCategories[category.id_categoria]}
                onChange={handleCategorySelect(category.id_categoria)}
              />
            }
            label="Seleccionar categoría"
          />
          <Grid container spacing={2} mt={2}>
            <Grid item xs={6} sm={4}>
              <TextField
                label="# Participantes"
                value={category.num_grupos || ""}
                fullWidth
                disabled
              />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField
                label="1ª Ronda"
                value={category.primera_ronda || ""}
                fullWidth
                disabled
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
                label="X2 Heats"
              />
            </Grid>
          </Grid>
        </Box>
      ))}
    </div>
  );
}

export default CustomizationForm;
