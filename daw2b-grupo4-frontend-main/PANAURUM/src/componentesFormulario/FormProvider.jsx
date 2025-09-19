import { createContext, useEffect, useState } from "react";

export const FormContext = createContext();

export const FormProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    description: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    numClaims: "",
    heatDuration: "",
    penalty: ""
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [participantes, setParticipantes] = useState([]); // Nuevo estado para los participantes
  const [idCampeonatoEditar, setIdCampeonatoEditar]=useState("");

  const handleChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const combineDateTime = (date, time) => `${date}T${time}`;

//Cargar datos en el formulario para edición
  const loadFormData = async (id) => {
    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${id}`);
      if (!response.ok) throw new Error("Error al obtener los datos");

      const data = await response.json();
      setFormData({
        name: data.nombre,
        logo: data.logo,
        description: data.descripcion,
        startDate: data.fecha_inicio.split('T')[0],
        endDate: data.fecha_fin.split('T')[0],
        startTime: data.fecha_inicio.split('T')[1]?.substring(0, 5),
        endTime: data.fecha_fin.split('T')[1]?.substring(0, 5),
        numClaims: data.cajones,
        heatDuration: data.duracion_heat_minutos,
        penalty: data.penalizacion_pepita_no_encontrada,
      });

      setEditingId(id);
      setIsEditing(true);
    } catch (error) {
      console.error("Error al cargar los datos:", error);
    }
  };

  // Llamada a la API para obtener los participantes
  useEffect(() => {
    const fetchParticipantes = async () => {
      try {
        const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/participantes");
        if (!response.ok) {
          throw new Error(`Error en la API: ${response.status}`);
        }
        const data = await response.json();
        setParticipantes(data); // Actualizamos el estado con los participantes
      } catch (error) {
        console.error("Error al obtener los participantes:", error);
      }
    };

    fetchParticipantes();
  }, []); // La llamada se realiza solo una vez cuando el componente se monta


  // Crear o actualizar campeonato
  const handleSubmit = async () => {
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
      penalizacion_pepita_no_encontrada: formData.penalty
    };

    const url = isEditing
      ? `https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${editingId}`
      : `https://daw2b4.iesmontenaranco.com:8000/api/crearCampeonato`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) throw new Error(`Error: ${response.statusText}`);

      console.log(isEditing ? "Campeonato actualizado" : "Campeonato creado");
      resetForm();
    } catch (error) {
      console.error("Error al procesar los datos:", error);
    }
  };

  // Eliminar campeonato
  const handleDelete = async () => {
    if (!isEditing) return;

    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${editingId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error(`Error: ${response.statusText}`);

      console.log("Campeonato eliminado");
      resetForm();
    } catch (error) {
      console.error("Error al eliminar el campeonato:", error);
    }
  };

  // Resetear formulario después de crear, actualizar o eliminar
  const resetForm = () => {
    setFormData({
      name: "",
      logo: "",
      description: "",
      startDate: "",
      endDate: "",
      startTime: "",
      endTime: "",
      numClaims: "",
      heatDuration: "",
      penalty: ""
    });
    setIsEditing(false);
    setEditingId(null);
  };

  // Subir imagen y actualizar formData
  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const imgData = new FormData();
    imgData.append("logo", file);

    try {
      const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/upload", {
        method: "POST",
        body: imgData,
      });

      if (!response.ok) throw new Error("Error al subir la imagen");

      const result = await response.json();
      console.log("Imagen subida exitosamente:", result);

      setFormData({ ...formData, logo: result.url });
    } catch (error) {
      console.error("Error al subir la imagen:", error);
    }
  };

  return (
    <FormContext.Provider
      value={{
        formData,
        setFormData,
        handleSubmit,
        handleImageChange,
        handleDelete,
        loadFormData,
        isEditing,
        participantes, 
        setParticipantes,
        idCampeonatoEditar, 
        setIdCampeonatoEditar
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

// // Hook para acceder al contexto
// export const useFormContext = () => {
//   return useContext(FormContext);
// };
