import { useState, useContext, useEffect } from "react";
import { 
  Container, 
  Box, 
  Button, 
  Backdrop, 
  CircularProgress, 
  Snackbar,
  Alert,
  Typography,
  Paper
} from "@mui/material";
import StepMenu from "./StepMenu";
import BasicFormulario from "./BasicFormulario";
import RegistrationDataForm from "./RegistrationDataForm";
import CustomizationForm from "./CustomizationForm";
import MakeItRealForm from "./MakeItRealForm";
import { FormContext } from "./FormProvider";
import "./ChampionshipStyles.css"; // Importar los nuevos estilos

function Campeonato() {
  // Estados para pasos e información del campeonato
  const [activeStep, setActiveStep] = useState(0);
  const [createdChampions, setCreatedChampions] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState({});
  const [dobleHeats, setDobleHeats] = useState({});

  // Estados para datos necesarios en el paso MakeItReal
  const [slots, setSlots] = useState([]);
  const [competiciones, setCompeticiones] = useState([]);
  const [patrocinadores, setPatrocinadores] = useState([]);

  const steps = [
    "Información básica",
    "Datos de registro",
    "Personalización",
    "Hazlo realidad",
  ];

  const { formData, setFormData } = useContext(FormContext);

  // Estado para controlar el spinner
  const [loading, setLoading] = useState(false);

  // Estados para el Snackbar (mensaje de éxito)
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  
  // -----------------------------------------------------------------
  // Función handleChange: actualiza el formData con el valor de un input
  // -----------------------------------------------------------------
  const handleChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  // -----------------------------------------------------------------
  // Función handleBack: retrocede un paso en el wizard
  // -----------------------------------------------------------------
  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  // -----------------------------------------------------------------
  // Función handleNext: avanza al siguiente paso o ejecuta el PATCH final
  // Se activa el spinner en los momentos lentos (transición 2->3 y al guardar)
  // -----------------------------------------------------------------
  const handleNext = async () => {
    console.log("Avanzando al siguiente paso");

    // Paso 0: crear o actualizar campeonato
    if (activeStep === 0) {
      if (createdChampions) {
        console.log("Actualizando campeonato existente...");
        await handleUpdate();
      } else {
        console.log("Creando un nuevo campeonato...");
        await handleCreate();
      }
    }

    // Si estamos en el paso 2, activamos el spinner mientras se envían categorías y se obtienen los datos
    if (activeStep === 2) {
      setLoading(true);
      await postSelectedCategories();
      await fetchAllDataForMakeItReal();
      setLoading(false);
    }

    // Si es el último paso, activamos el spinner mientras se realiza el PATCH final
    if (activeStep === steps.length - 1) {
      setLoading(true);
      await handlePathRequest();
      setLoading(false);
      // Reiniciamos el formulario y mostramos el mensaje de éxito con Snackbar
      setFormData({});
      setCreatedChampions(null);
      setSelectedCategories({});
      setDobleHeats({});
      setSlots([]);
      setCompeticiones([]);
      setPatrocinadores([]);
      setActiveStep(0);
      setSnackbarMessage("¡Competición creada con éxito!");
      setSnackbarOpen(true);
    } else {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  // -----------------------------------------------------------------
  // Helper: combina una fecha y una hora en un string ISO
  // -----------------------------------------------------------------
  const combineDateTime = (date, time) => `${date}T${time}`;

  // -----------------------------------------------------------------
  // handleCreate: crea el campeonato (Paso 0)
  // -----------------------------------------------------------------
  const handleCreate = async () => {
    const fechaInicioFormat = combineDateTime(formData.startDate, formData.startTime);
    const fechaFinFormat = combineDateTime(formData.endDate, formData.endTime);
    const dataToSend = {
      nombre: formData.name,
      logo: formData.logo,
      descripcion: formData.description,
      fecha_inicio: fechaInicioFormat,
      fecha_fin: fechaFinFormat,
      cajones: formData.numClaims,
      duracion_heat_minutos: formData.heatDuration,
      penalizacion_pepita_no_encontrada: formData.penalty,
      activo: false,
    };

    console.log("Datos a enviar:", dataToSend);

    try {
      const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/crearCampeonato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const result = await response.json();
      console.log("Respuesta del servidor:", result);
      if (result.id) {
        setCreatedChampions(result.id);
      } else {
        console.error("No se encontró el ID en la respuesta del servidor.");
      }
    } catch (error) {
      console.error("Error al insertar los datos:", error);
    }
  };

  // -----------------------------------------------------------------
  // handleUpdate: actualiza el campeonato (Paso 0 si ya existe)
  // -----------------------------------------------------------------
  const handleUpdate = async () => {
    if (!createdChampions) return;
    const fechaInicioFormat = combineDateTime(formData.startDate, formData.startTime);
    const fechaFinFormat = combineDateTime(formData.endDate, formData.endTime);
    const dataToSend = {
      nombre: formData.name,
      logo: formData.logo,
      descripcion: formData.description,
      fecha_inicio: fechaInicioFormat,
      fecha_fin: fechaFinFormat,
      cajones: formData.numClaims,
      duracion_heat_minutos: formData.heatDuration,
      penalizacion_pepita_no_encontrada: formData.penalty,
      activo: false,
    };

    console.log("Datos a actualizar:", dataToSend);

    try {
      const response = await fetch(
        `https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${createdChampions}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dataToSend),
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const result = await response.json();
      console.log("Campeonato actualizado:", result);
    } catch (error) {
      console.error("Error al actualizar los datos:", error);
    }
  };

  // -----------------------------------------------------------------
  // postSelectedCategories: envía las categorías seleccionadas (Paso 2)
  // -----------------------------------------------------------------
  const postSelectedCategories = async () => {
    if (!createdChampions || !Object.keys(selectedCategories).length) return;
    const categoriasSeleccionadas = Object.values(selectedCategories).map(
      (category) => ({
        categoria_id: category.id_categoria,
        doble_heat: dobleHeats[category.id_categoria] || false,
        num_grupos: category.num_grupos,
      })
    );
    try {
      const response = await fetch(
        `https://daw2b4.iesmontenaranco.com:8000/api/competiciones/${createdChampions}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(categoriasSeleccionadas),
        }
      );
      if (!response.ok) {
        throw new Error(
          `Error en la API al POST de competiciones: ${response.status} ${response.statusText}`
        );
      }
      console.log("Envio de categorías correcto");
      const responseData = await response.json();
      console.log("Respuesta del servidor POST competiciones:", responseData);
    } catch (error) {
      console.error("Error al enviar las categorías:", error);
    }
  };

  // -----------------------------------------------------------------
  // fetchAllDataForMakeItReal: obtiene competiciones, franjas (slots) y patrocinadores (después del POST de categorías)
  // -----------------------------------------------------------------
  const fetchAllDataForMakeItReal = async () => {
    try {
      // 1) Obtener competiciones
      const compResponse = await fetch(
        `https://daw2b4.iesmontenaranco.com:8000/api/competicionesPorCampeonato/${createdChampions}`
      );
      if (!compResponse.ok) {
        throw new Error(`Error GET competiciones: ${compResponse.status}`);
      }
      const compData = await compResponse.json();
      setCompeticiones(compData.data || []);
      console.log("Competiciones obtenidas:", compData.data);

      // 2) Obtener franjas (slots)
      const slotsResponse = await fetch(
        `https://daw2b4.iesmontenaranco.com:8000/api/franjas/${createdChampions}`
      );
      if (!slotsResponse.ok) {
        throw new Error(`Error GET franjas: ${slotsResponse.status}`);
      }
      const slotsData = await slotsResponse.json();
      // Mapear las franjas y ordenarlas de menor a mayor día
      const mappedSlots = slotsData
        .map((slot) => ({
          franja_id: slot.id,
          day: new Date(slot.inicio).toLocaleDateString(),
          time: `${new Date(slot.inicio).toLocaleTimeString()} - ${new Date(
            new Date(slot.inicio).getTime() + slot.duracion_minutos * 60000
          ).toLocaleTimeString()}`,
          category: "",
          round: "",
          heat: "",
          subheat: "",
          tanda_id: null,
          patrocinador_id: null,
        }))
        .sort((a, b) => new Date(a.day) - new Date(b.day));
      setSlots(mappedSlots);
      console.log("Slots inicializados:", mappedSlots);

      // 3) Obtener patrocinadores
      const patResponse = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/patrocinadores");
      if (!patResponse.ok) {
        throw new Error(`Error GET patrocinadores: ${patResponse.status}`);
      }
      const patData = await patResponse.json();
      setPatrocinadores(patData);
      console.log("Patrocinadores obtenidos:", patData);
    } catch (error) {
      console.error("Error al obtener datos para MakeItReal:", error);
    }
  };

  // -----------------------------------------------------------------
  // handlePathRequest: envía el PATCH final con el array de slots (último paso)
  // -----------------------------------------------------------------

  function datos(slots){
   const array=[];
   slots.forEach((slot)=>{
    if(slot.tanda_id!=null ){
      array.push({
        franja_id: slot.franja_id,
                tanda_id: slot.tanda_id,
                patrocinador_id: slot.patrocinador_id
      })
    }
   })
   return array;
  }

  const handlePathRequest = async () => {
    let array = datos(slots);
    console.log(array);
    console.log(array[0]);
    
    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/actualizarFranjasRondas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(array),
      });
      
      if (!response.ok) {
        console.error(`Error actualizando los slots: ${response.status} ${response.statusText}`);
      } else {
        const data = await response.json();
        console.log("Respuesta recibida:", data);
      }

      console.log("datos enviados");
    } catch (error) {
      console.error("Error al actualizar los slots:", error);
    }
  };

  // -----------------------------------------------------------------
  // Renderizado de los pasos
  // -----------------------------------------------------------------
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return <BasicFormulario formData={formData} handleChange={handleChange} />;
      case 1:
        return (
          <RegistrationDataForm
            formData={formData}
            handleChange={handleChange}
            championshipId={createdChampions}
          />
        );
      case 2:
        return (
          <CustomizationForm
            formData={formData}
            handleChange={handleChange}
            campeonato={createdChampions}
            selectedCategories={selectedCategories}
            setSelectedCategories={setSelectedCategories}
            dobleHeats={dobleHeats}
            setDobleHeats={setDobleHeats}
          />
        );
      case 3:
        return (
          <MakeItRealForm
            formData={formData}
            handleChange={handleChange}
            campeonato={createdChampions}
            competiciones={competiciones}
            slots={slots}
            setSlots={setSlots}
            patrocinadores={patrocinadores}
          />
        );
      default:
        return "Paso desconocido";
    }
  };

  // Función para cerrar el Snackbar
  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  return (
    <div className="championship-container">
      <Container maxWidth="lg">
        <Box my={4}>
          <Typography variant="h4" className="championship-title">
            Championship Setup
          </Typography>
          
          {/* Menú de pasos clickeable con estilo dorado */}
          <Paper className="form-panel" elevation={3}>
            <StepMenu activeStep={activeStep} setActiveStep={setActiveStep} />
          </Paper>
          
          {/* Contenido del paso actual con estilo dorado */}
          <Paper className="form-panel" elevation={3} sx={{ mt: 3 }}>
            {getStepContent(activeStep)}
          </Paper>
          
          {/* Contenedor de botones con margen superior */}
          <Box mt={4} display="flex" justifyContent="space-between">
            <Button
              variant="contained"
              onClick={handleBack}
              disabled={activeStep === 0}
              className="gold-button"
            >
              Back
            </Button>
            
            <Button
              variant="contained"
              onClick={handleNext}
              className="gold-button"
            >
              {activeStep === steps.length - 1 ? "Guardar" : "Next"}
            </Button>
          </Box>
        </Box>
        
        {/* Spinner overlay con estilo dorado */}
        <Backdrop
          className="gold-backdrop"
          sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={loading}
        >
          <CircularProgress sx={{ color: '#FFD700' }} />
        </Backdrop>
        
        {/* Snackbar para mensaje de éxito con estilo dorado */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert 
            onClose={handleSnackbarClose} 
            severity="success" 
            className="gold-alert"
            sx={{ 
              backgroundColor: 'rgba(26, 37, 47, 0.95)',
              color: '#FFD700',
              border: '1px solid #FFD700',
              '& .MuiAlert-icon': {
                color: '#FFD700'
              }
            }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Container>
    </div>
  );
}

export default Campeonato;