import { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { TextField } from "@mui/material";
import PenalizacionesManager from "./PenalizacionesManager";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import './Gestion2.css';

function Gestion2() {
  const MySwal = withReactContent(Swal);

  const campeonatoIdLocal = localStorage.getItem("campeonatoProgresoId");
  const competicionIdLocal = localStorage.getItem("competicionId");
  // Estados para el campeonato
  const [campeonatoId, setCampeonatoId] = useState(campeonatoIdLocal); // En el futuro esto vendra por localStorage
  const [campeonato, setCampeonato] = useState("");

  // Estados para la competicion
  const [competicionId, setCompeticionId] = useState(competicionIdLocal); // En el futuro esto vendra por localStorage
  const [competicion, setCompeticion] = useState("");

  // Estado para guardar los pasos del stepper
  const [steps, setSteps] = useState([]);

  // Estado para el paso activo del stepper
  const [activeStep, setActiveStep] = useState(0);

  //Estado para gusradar todos los ids de las rondas competiciones
  const [idsRondaCompeticion, setIdsRondaCompeticion] = useState([]);

  // Estado para tener el idCompeticionActivo
  const [idActivo, setIdActivo] = useState("");

  //Estado para sacar las tandas activas
  const [tandasActivas, setTandasActivas] = useState([]);

  // Estado para los datos de la tabla
  const [participantes, setParticipantes] = useState([]);
  const [todosParticipantes, setTodosParticipantes] = useState([]);

  // Estado para controlar la tanda seleccionada
  const [tandaSeleccionada, setTandaSeleccionada] = useState("");

  // Estado para el numero total de pepitas
  const [totalPepitas, setTotalPepitas] = useState("");

  //Estado para los ids de los ersultados por cada tanda
  const [idsResultados, setIdsResultados] = useState([]);

  // Estado para controlar si una ronda esta completamente publicada
  const [rondaTerminada, setRondaTerminada] = useState(false);

  // Estados para controlar qué botones están habilitados
  const [gruposAsignados, setGruposAsignados] = useState(false);
  const [resultadosCalculados, setResultadosCalculados] = useState(false);
  const [tandaPublicada, setTandaPublicada] = useState(false);
  const [asignacionCompletada, setAsignacionCompletada] = useState(false);

  const [penalizacionesPorParticipante, setPenalizacionesPorParticipante] =
    useState({});

  const [penalizacionesDisponibles, setPenalizacionesDisponibles] = useState(
    []
  );

  const [tandasProcesadas, setTandasProcesadas] = useState([]);

  // Funciones para navegar entre pasos
  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  //Parte para obtener el nombre del campeonato y de la categoria
  useEffect(() => {
    fetch(
      `https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${campeonatoId}/competicion/${competicionId}`
    )
      .then((response) => response.json())
      .then((data) => {
        console.log(data);
        setCampeonato(data.nombreCampeonato);
        setCompeticion(data.nombreCompeticion);
      })
      .catch((error) =>
        console.error("Error al obtener competiciones:", error)
      );
  }, []);

  // useffect para sacar los nombres de las rondas competiciones y sus ids
  useEffect(() => {
    fetch(
      `https://daw2b4.iesmontenaranco.com:8000/api/competiciones/${campeonatoId}/${competicionId}`
    )
      .then((response) => response.json())
      .then((responseData) => {
        let data = responseData.data;
        const idsRondas = [];
        const nombresRondas = [];

        if (data && data.rondas && Array.isArray(data.rondas)) {
          for (let i = data.rondas.length - 1; i >= 0; i--) {
            idsRondas.push(data.rondas[i].id_ronda_competicion);
            nombresRondas.push(data.rondas[i].nombre);
          }
        }
        console.log("Datos completos:", data);

        setSteps(nombresRondas);
        setIdsRondaCompeticion(idsRondas);
      })
      .catch((error) =>
        console.error("Error al obtener competiciones:", error)
      );
  }, [campeonatoId, competicionId]);

  // Luego, un useEffect para establecer el ID activo cuando cambien los IDs de ronda
  useEffect(() => {
    if (idsRondaCompeticion.length > 0) {
      setIdActivo(idsRondaCompeticion[0]);
      console.log("ID activo establecido:", idsRondaCompeticion[0]);
    }
  }, [idsRondaCompeticion]);

  // Función para encontrar las tandas según el ID activo
  const encontrarTandasPorIdRonda = (data, idRonda) => {
    if (!data || !data.rondas || !Array.isArray(data.rondas) || !idRonda)
      return [];

    // Encuentra la ronda correspondiente al ID
    const ronda = data.rondas.find(
      (ronda) => String(ronda.id_ronda_competicion) === String(idRonda)
    );

    // Devuelve las tandas si existen
    return ronda && ronda.tandas ? ronda.tandas : [];
  };

  // Finalmente, el useEffect para obtener las tandas activas cuando cambie el ID activo
  useEffect(() => {
    if (idActivo) {
      console.log("Buscando tandas para ID activo:", idActivo);

      fetch(
        `https://daw2b4.iesmontenaranco.com:8000/api/competiciones/${campeonatoId}/${competicionId}`
      )
        .then((response) => response.json())
        .then((responseData) => {
          let data = responseData.data;
          console.log("Datos recibidos para tandas:", data);

          const tandasRondaActiva = encontrarTandasPorIdRonda(data, idActivo);
          console.log("Tandas encontradas:", tandasRondaActiva);

          // Crear array con solo id, num_tanda y subheat
          const tandasSimplificadas = tandasRondaActiva.map((tanda) => ({
            id: tanda.id,
            num_tanda: tanda.num_tanda,
            subheat: tanda.subheat,
          }));

          setTandasActivas(tandasSimplificadas);
          console.log("Tandas simplificadas:", tandasSimplificadas);
        })
        .catch((error) => console.error("Error al obtener tandas:", error));
    }
  }, [idActivo, campeonatoId, competicionId]);

  const handleTandaChange = (event) => {
    const tandaId = event.target.value;
    setTandaSeleccionada(tandaId);

    // Resetear estados relevantes
    setResultadosCalculados(false);
    setTandaPublicada(false);

    // Verificar si esta tanda ya fue procesada
    const tandaYaProcesada = tandasProcesadas.includes(tandaId);
    if (tandaYaProcesada) {
      // Si la tanda ya fue procesada, deshabilitar los botones de cálculo
      setGruposAsignados(false);
      console.log("Esta tanda ya fue procesada previamente");
    } else {
      setGruposAsignados(true);
    }

    // Llamar a la función para obtener el máximo de pepitas
    obtenerMaximoPepitas(tandaId);
  };

  // Función para asignar tanda y cajones
  const asignarTandaYCajon = () => {
    // Verificar que haya un ID activo
    if (!idActivo) {
      console.error("No hay un ID de ronda activo");
      return;
    }

    console.log("Llamando a la API para asignar tanda y cajón...");
    console.log("ID Ronda activo:", idActivo);

    // Hacer la llamada a la API
    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/asignarGrupoYCajones/${idActivo}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error en la respuesta del servidor");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Datos recibidos:", data);

        // Guardar todos los participantes
        if (data && data.data) {
          // Formatear todos los datos para uso posterior
          const participantesFormateados = data.data.map((p) => ({
            id: p.id_resultado,
            id_tanda: p.id_tanda, // Asegúrate de incluir este campo
            nombre: p.grupo_nombre,
            grupo_id: p.grupo_id,
            pais: p.pais,
            tiempo: p.tiempo_pulsador || "N/A",
            cajon: p.cajon,
            pepitas_encontradas: p.pepitas_encontradas,
            subheat: p.subheat,
            region: p.region,
          }));

          console.log(
            "Todos los participantes formateados:",
            participantesFormateados
          );

          // Guardar todos los participantes
          setTodosParticipantes(participantesFormateados);

          // Habilitar el siguiente botón y desactivar este botón
          setGruposAsignados(true);
          setAsignacionCompletada(true);
        }
      })
      .catch((error) => {
        console.error("Error al asignar grupos y cajones:", error);
      });
  };

  // Filtrar participantes cuando cambie la tanda seleccionada y actualiza el estado de idResultado
  useEffect(() => {
    console.log("Ejecutando efecto de filtrado...");
    console.log("Tanda seleccionada:", tandaSeleccionada);
    console.log("Total de participantes:", todosParticipantes.length);

    if (tandaSeleccionada && todosParticipantes.length > 0) {
      try {
        // Filtrar los participantes por la tanda seleccionada
        const filtrados = todosParticipantes.filter((p) => {
          // Verificar que p y p.id_tanda existan antes de comparar
          if (!p || p.id_tanda === undefined) {
            console.warn("Participante sin id_tanda:", p);
            return false;
          }

          const coincide = String(p.id_tanda) === String(tandaSeleccionada);
          console.log(
            `Comparando: ${p.id_tanda} con ${tandaSeleccionada} = ${coincide}`
          );
          return coincide;
        });

        console.log(
          `Participantes filtrados para tanda ${tandaSeleccionada}:`,
          filtrados
        );

        // Actualizar el estado de participantes
        setParticipantes(filtrados);

        // Extraer y almacenar los IDs de los resultados
        const idsDeResultados = filtrados.map((p) => p.id);
        console.log("IDs de resultados para esta tanda:", idsDeResultados);
        setIdsResultados(idsDeResultados);
      } catch (error) {
        console.error("Error al filtrar participantes:", error);
        setParticipantes([]);
        setIdsResultados([]); // Limpiar los IDs de resultados en caso de error
      }
    } else {
      // Si no hay tanda seleccionada o no hay datos, limpiar la tabla y los IDs
      console.log(
        "No hay tanda seleccionada o no hay participantes, limpiando tabla"
      );
      setParticipantes([]);
      setIdsResultados([]); // Limpiar los IDs de resultados
    }
  }, [tandaSeleccionada, todosParticipantes]);

  const handleNumeroChange = (event) => {
    setTotalPepitas(event.target.value);
  };

  const obtenerMaximoPepitas = (idTanda) => {
    if (!idTanda) return;

    console.log("Obteniendo máximo de pepitas para tanda:", idTanda);

    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/numeroPepitas/${idTanda}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error en la respuesta del servidor");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Datos de máximo pepitas recibidos:", data);

        // Verificar si data es null, undefined o 0
        if (data === null || data === undefined || data === 0) {
          console.log("No hay datos de pepitas, estableciendo a 0");
          setTotalPepitas("0");
        } else {
          // Si hay datos, los usamos
          setTotalPepitas(data.toString());
        }
      })
      .catch((error) => {
        console.error("Error al obtener máximo de pepitas:", error);
        // En caso de error también establecemos a 0
        setTotalPepitas("0");
      });
  };

  // Función para actualizar el número de pepitas para una tanda específica
  const actualizarPepitasTanda = () => {
    // Verificar que hay una tanda seleccionada y un valor de pepitas
    if (!tandaSeleccionada) {
      console.error("No hay tanda seleccionada para actualizar");
      MySwal.fire({
        title: <strong>Atención</strong>,
        html: <p>Por favor, seleccione una tanda primero.</p>,
        icon: "warning",
        confirmButtonText: "Aceptar",
        background: "#2C3E50",
        color: "#ECF0F1",
        confirmButtonColor: "#3b82f6",
        customClass: {
          title: "text-gold",
          confirmButton: "swal-confirm-button"
        }
      });
      return;
    }
  
    // Verificar que totalPepitas sea un número válido
    const numeroPepitas = parseInt(totalPepitas, 10);
    if (isNaN(numeroPepitas) || numeroPepitas < 0) {
      console.error("El número de pepitas no es válido");
      MySwal.fire({
        title: <strong>Valor incorrecto</strong>,
        html: <p>Por favor, ingrese un número válido de pepitas.</p>,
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
      return;
    }
  
    console.log(
      `Actualizando pepitas para tanda ${tandaSeleccionada} a ${numeroPepitas}`
    );
  
    // Datos a enviar a la API
    const datosActualizacion = {
      numero_pepitas: numeroPepitas,
    };
  
    // Llamada a la API para actualizar las pepitas
    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/insertarPepitas/${tandaSeleccionada}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datosActualizacion),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error en la respuesta del servidor");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Pepitas actualizadas exitosamente:", data);
        // Mostrar mensaje de éxito
        MySwal.fire({
          title: <strong>¡Éxito!</strong>,
          html: <p>Número de pepitas actualizado correctamente.</p>,
          icon: "success",
          timer: 2000,
          timerProgressBar: true,
          background: "#2C3E50",
          color: "#ECF0F1",
          showConfirmButton: false,
          customClass: {
            title: "text-gold"
          }
        });
        setGruposAsignados(true);
      })
      .catch((error) => {
        console.error("Error al actualizar pepitas:", error);
        MySwal.fire({
          title: <strong>Error</strong>,
          html: <p>Error al actualizar las pepitas. Por favor, intente de nuevo.</p>,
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
      });
  };
  
  // Función actualizada para calcular resultados con SweetAlert para errores
  const calcularResultados = () => {
    // Verificar que hay IDs de resultados para calcular
    if (!idsResultados.length) {
      console.error("No hay resultados para calcular");
      MySwal.fire({
        title: <strong>No hay datos</strong>,
        html: <p>No hay resultados disponibles para calcular.</p>,
        icon: "info",
        confirmButtonText: "Aceptar",
        background: "#2C3E50",
        color: "#ECF0F1",
        confirmButtonColor: "#3b82f6",
        customClass: {
          title: "text-gold",
          confirmButton: "swal-confirm-button"
        }
      });
      return;
    }
  
    console.log("Calculando resultados para los IDs:", idsResultados);
  
    // Mostrar mensaje de carga
    MySwal.fire({
      title: <strong>Procesando</strong>,
      html: <p>Calculando resultados, por favor espere...</p>,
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
  
    // Llamada a la API para calcular resultados
    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/insertarResultados`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idsResultados: idsResultados }), // Enviar directamente el array de IDs
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error en la respuesta del servidor");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Resultados calculados exitosamente:", data);
  
        // Actualizar el estado de participantes con los datos recibidos
        if (data && data.data && Array.isArray(data.data)) {
          // Formatear los datos recibidos si es necesario
          const participantesActualizados = data.data.map((p) => ({
            id: p.id_resultado,
            id_tanda: p.id_tanda,
            nombre: p.grupo_nombre,
            grupo_id: p.grupo_id,
            pais: p.pais,
            tiempo: p.tiempo_pulsador || "N/A",
            cajon: p.cajon,
            pepitas_encontradas: p.pepitas_encontradas,
            subheat: p.subheat,
            region: p.region,
            // Añadir aquí cualquier otro campo que devuelva la API
          }));
  
          // Actualizar el estado con los nuevos datos
          setParticipantes(participantesActualizados);
  
          console.log(
            "Estado de participantes actualizado con los nuevos resultados"
          );
  
          // Habilitar el siguiente botón
          setResultadosCalculados(true);
          setGruposAsignados(false);
  
          // Mostrar mensaje de éxito
          MySwal.fire({
            title: <strong>¡Completado!</strong>,
            html: <p>Resultados calculados correctamente.</p>,
            icon: "success",
            timer: 2000,
            timerProgressBar: true,
            background: "#2C3E50",
            color: "#ECF0F1",
            showConfirmButton: false,
            customClass: {
              title: "text-gold"
            }
          });
        }
      })
      .catch((error) => {
        console.error("Error al calcular resultados:", error);
        MySwal.fire({
          title: <strong>Error</strong>,
          html: <p>Error al calcular los resultados. Por favor, intente de nuevo.</p>,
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
      });
  };
  
  // Función actualizada para publicar la tanda con SweetAlert
  const publicarTanda = () => {
    if (!tandaSeleccionada) {
      console.error("No hay tanda seleccionada para publicar");
      MySwal.fire({
        title: <strong>Atención</strong>,
        html: <p>Por favor, seleccione una tanda para publicar.</p>,
        icon: "warning",
        confirmButtonText: "Aceptar",
        background: "#2C3E50",
        color: "#ECF0F1",
        confirmButtonColor: "#3b82f6",
        customClass: {
          title: "text-gold",
          confirmButton: "swal-confirm-button"
        }
      });
      return;
    }
  
    // Mostrar confirmación antes de publicar
    MySwal.fire({
      title: <strong>¿Publicar tanda?</strong>,
      html: <p>Esta acción publicará los resultados de la tanda seleccionada.</p>,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Publicar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#3b82f6",
      cancelButtonColor: "#64748b",
      background: "#2C3E50",
      color: "#ECF0F1",
      customClass: {
        title: "text-gold",
        confirmButton: "swal-confirm-button"
      }
    }).then((result) => {
      if (result.isConfirmed) {
        // Si el usuario confirma, mostrar loading
        MySwal.fire({
          title: <strong>Publicando</strong>,
          html: <p>Procesando la publicación de la tanda...</p>,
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
  
        console.log("Publicando tanda:", tandaSeleccionada);
  
        fetch(`https://daw2b4.iesmontenaranco.com:8000/api/publicarTanda/${tandaSeleccionada}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error("Error en la respuesta del servidor");
            }
            return response.json();
          })
          .then((data) => {
            console.log("Respuesta de publicar tanda:", data);
  
            // Marcar esta tanda como procesada
            if (tandaSeleccionada) {
              setTandasProcesadas((prev) => [...prev, tandaSeleccionada]);
            }
            setTandaPublicada(false);
  
            if (data && data.ronda_terminada === true) {
              console.log("¡Ronda completa terminada y publicada!");
              setRondaTerminada(true);
  
              // Desactivar todos los botones de flujo normal
              setGruposAsignados(false);
              setResultadosCalculados(false);
              setTandaPublicada(false);
  
              // Mostrar mensaje de ronda terminada
              MySwal.fire({
                title: <strong>¡Ronda Completa!</strong>,
                html: <p>La ronda ha sido completamente terminada y publicada.</p>,
                icon: "success",
                confirmButtonText: "Continuar",
                background: "#2C3E50",
                color: "#ECF0F1",
                confirmButtonColor: "#3b82f6",
                customClass: {
                  title: "text-gold",
                  confirmButton: "swal-confirm-button"
                }
              });
            } else {
              setRondaTerminada(false);
              
              // Mostrar mensaje de tanda publicada
              MySwal.fire({
                title: <strong>¡Publicado!</strong>,
                html: <p>Tanda publicada correctamente.</p>,
                icon: "success",
                timer: 2000,
                timerProgressBar: true,
                background: "#2C3E50",
                color: "#ECF0F1",
                showConfirmButton: false,
                customClass: {
                  title: "text-gold"
                }
              });
            }
          })
          .catch((error) => {
            console.error("Error al publicar la tanda:", error);
            MySwal.fire({
              title: <strong>Error</strong>,
              html: <p>Error al publicar la tanda. Por favor, intente de nuevo.</p>,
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
          });
      }
    });
  };

   // función para manejar las actualizaciones de penalizaciones
   const handlePenalizacionesUpdate = (resultadoId, penalizaciones) => {
    // Transformar las penalizaciones al formato requerido
    const penalizacionesTransformadas = penalizaciones.map((pen) => ({
      id_penalizacion: pen.id_penalizacion,
      cantidad: pen.cantidad,
      observaciones: pen.observaciones || null,
    }));
 
    // Obtener el ID de ronda actual del participante
    const participante = participantes.find((p) => p.id === resultadoId);
    const idRondaCompeticion = idActivo; // Usar el ID de ronda activo
 
    // Actualizar el estado con formato correcto
    setPenalizacionesPorParticipante((prev) => {
      // Verificar si el participante ya tiene penalizaciones registradas
      const existingIndex = Object.values(prev).findIndex(
        (item) => item.id_resultado === resultadoId
      );
 
      const nuevoItem = {
        id_resultado: resultadoId,
        id_ronda_competicion: idRondaCompeticion,
        penalizaciones: penalizacionesTransformadas,
      };
 
      let nuevoEstado;
      if (existingIndex >= 0) {
        // Si ya existe, actualizar ese item
        nuevoEstado = [...Object.values(prev)];
        nuevoEstado[existingIndex] = nuevoItem;
      } else {
        // Si no existe, añadir un nuevo item
        nuevoEstado = [...Object.values(prev), nuevoItem];
      }
 
      console.log(
        `Penalizaciones actualizadas en formato requerido:`,
        nuevoEstado
      );
      return nuevoEstado;
    });
  };
 
  const obtenerPenalizacionesDisponibles = () => {
    fetch("https://daw2b4.iesmontenaranco.com:8000/api/penalizaciones")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error al obtener penalizaciones");
        }
        return response.json();
      })
      .then((data) => {
        // Asumiendo que la API devuelve un array de penalizaciones
        console.log("Penalizaciones obtenidas:", data);
        // Pasar las penalizaciones obtenidas al componente
        setPenalizacionesDisponibles(data);
      })
      .catch((error) => {
        console.error("Error al obtener penalizaciones:", error);
      });
  };
 
  useEffect(() => {
    obtenerPenalizacionesDisponibles();
  }, []);

  const enviarPenalizaciones = () => {
    if (
      !penalizacionesPorParticipante ||
      penalizacionesPorParticipante.length === 0
    ) {
      console.error("No hay penalizaciones para enviar");
      MySwal.fire({
        title: <strong>Información</strong>,
        html: <p>No hay penalizaciones para enviar.</p>,
        icon: "info",
        confirmButtonText: "Aceptar",
        background: "#2C3E50",
        color: "#ECF0F1",
        confirmButtonColor: "#3b82f6",
        customClass: {
          title: "text-gold",
          confirmButton: "swal-confirm-button"
        }
      });
      return;
    }
  
    // Mostrar indicador de carga
    MySwal.fire({
      title: <strong>Enviando</strong>,
      html: <p>Enviando penalizaciones, por favor espere...</p>,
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
  
    console.log("Enviando penalizaciones:", penalizacionesPorParticipante);
  
    fetch("https://daw2b4.iesmontenaranco.com:8000/api/insertarPenalizaciones", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(penalizacionesPorParticipante),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error al guardar penalizaciones");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Penalizaciones guardadas exitosamente:", data);
        // Actualizar estados
        setTandaPublicada(true);
        setResultadosCalculados(false);
        
        // Mostrar mensaje de éxito
        MySwal.fire({
          title: <strong>¡Guardado!</strong>,
          html: <p>Penalizaciones guardadas correctamente.</p>,
          icon: "success",
          timer: 2000,
          timerProgressBar: true,
          background: "#2C3E50",
          color: "#ECF0F1",
          showConfirmButton: false,
          customClass: {
            title: "text-gold"
          }
        });
      })
      .catch((error) => {
        console.error("Error al enviar penalizaciones:", error);
        MySwal.fire({
          title: <strong>Error</strong>,
          html: <p>Error al guardar las penalizaciones. Por favor, intente de nuevo.</p>,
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
      });
  };
  
  // Función actualizada para calcular progreso con SweetAlert
  const calcularProgreso = () => {
    // Verificar que se haya terminado la ronda
    if (!rondaTerminada) {
      console.error("La ronda aún no está completamente terminada");
      MySwal.fire({
        title: <strong>Atención</strong>,
        html: <p>La ronda debe estar completamente terminada para calcular el progreso.</p>,
        icon: "warning",
        confirmButtonText: "Aceptar",
        background: "#2C3E50",
        color: "#ECF0F1",
        confirmButtonColor: "#3b82f6",
        customClass: {
          title: "text-gold",
          confirmButton: "swal-confirm-button"
        }
      });
      return;
    }
  
    // Pedir confirmación antes de calcular progreso
    MySwal.fire({
      title: <strong>¿Calcular progreso?</strong>,
      html: <p>Esta acción calculará el progreso de la ronda y avanzará a los participantes a la siguiente fase.</p>,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Continuar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#3b82f6",
      cancelButtonColor: "#64748b",
      background: "#2C3E50",
      color: "#ECF0F1",
      customClass: {
        title: "text-gold",
        confirmButton: "swal-confirm-button"
      }
    }).then((result) => {
      if (result.isConfirmed) {
        // Si el usuario confirma, mostrar loading
        MySwal.fire({
          title: <strong>Procesando</strong>,
          html: <p>Calculando el progreso, por favor espere...</p>,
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
  
        console.log("Calculando progreso para la ronda:", idActivo);
  
        // Llamada a la API para calcular progreso
        fetch(`https://daw2b4.iesmontenaranco.com:8000/api/publicarProgreso/${idActivo}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // Puedes enviar datos adicionales si es necesario
          // body: JSON.stringify({ datos_adicionales: valor }),
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error("Error en la respuesta del servidor");
            }
            return response.json();
          })
          .then((data) => {
            console.log("Progreso calculado exitosamente:", data);
  
            // Notificar al usuario
            MySwal.fire({
              title: <strong>¡Éxito!</strong>,
              html: <p>Progreso calculado correctamente. Los participantes han avanzado a la siguiente ronda.</p>,
              icon: "success",
              confirmButtonText: "Continuar",
              background: "#2C3E50",
              color: "#ECF0F1",
              confirmButtonColor: "#3b82f6",
              customClass: {
                title: "text-gold",
                confirmButton: "swal-confirm-button"
              }
            }).then(() => {
              // Avanzar al siguiente paso del stepper
              handleNext();
            });
          })
          .catch((error) => {
            console.error("Error al calcular progreso:", error);
            MySwal.fire({
              title: <strong>Error</strong>,
              html: <p>Error al calcular el progreso. Por favor, intente de nuevo.</p>,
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
          });
      }
    });
  };

  return (
    <div className="gestion2-container">
      {/* Stepper horizontal en la parte superior */}
      <Box sx={{ width: "100%", padding: "20px" }}>
        <div className="custom-stepper">
          <Stepper 
            activeStep={activeStep} 
            alternativeLabel
            sx={{
              '& .MuiStepLabel-root .Mui-completed': {
                color: 'var(--gold-primary)',
              },
              '& .MuiStepLabel-root .Mui-active': {
                color: 'var(--gold-primary)',
              },
              '& .MuiStepConnector-line': {
                borderColor: 'var(--gold-primary)',
              },
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{ 
                  color: 'var(--text-light)',
                  '& .MuiStepLabel-label': {
                    color: 'var(--text-light)',
                  },
                  '& .MuiStepLabel-label.Mui-active': {
                    color: 'var(--gold-primary)',
                    fontWeight: 'bold',
                  },
                  '& .MuiStepLabel-label.Mui-completed': {
                    color: 'var(--gold-primary)',
                  },
                }}>
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          <Box sx={{ mt: 2, mb: 1 }}>
            <Box>
              <Box sx={{ display: "flex", flexDirection: "row", pt: 2 }}>
                <Button
                  className="action-button"
                  color="inherit"
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  sx={{ 
                    mr: 1,
                    border: '2px solid var(--gold-primary)',
                    color: 'var(--gold-primary)',
                    '&:hover': {
                      background: 'var(--gold-primary)',
                      color: 'var(--text-dark)',
                      transform: 'translateY(-2px)',
                    },
                    '&.Mui-disabled': {
                      borderColor: 'rgba(255, 215, 0, 0.3)',
                      color: 'rgba(255, 215, 0, 0.3)',
                    }
                  }}
                >
                  Atrás
                </Button>
                <Button 
                  className="action-button"
                  variant="contained" 
                  onClick={handleNext}
                  sx={{ 
                    background: 'linear-gradient(145deg, var(--bg-secondary), #34495E)',
                    border: '2px solid var(--gold-primary)',
                    color: 'var(--gold-primary)',
                    '&:hover': {
                      background: 'var(--gold-primary)',
                      color: 'var(--text-dark)',
                      transform: 'translateY(-2px)',
                    }
                  }}
                >
                  Siguiente
                </Button>
              </Box>
            </Box>
          </Box>
        </div>
      </Box>
  
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          padding: "20px",
        }}
        className="md:flex md:flex-row"
      >
        {/* Columna izquierda - Botones de workflow */}
        <div className="workflow-buttons-container">
          {/* Primer botón - Activo hasta completar asignación */}
          <button
            className={`workflow-button ${asignacionCompletada || rondaTerminada ? 'disabled' : ''}`}
            onClick={() => {
              asignarTandaYCajon();
              setAsignacionCompletada(true);
            }}
            disabled={asignacionCompletada || rondaTerminada}
          >
            Asignar tanda y cajon
          </button>
  
          {/* Línea conectora */}
          <div className="line-connector"></div>
  
          {/* Segundo botón - Se activa cuando se actualizan las pepitas */}
          <button
            className={`workflow-button ${
              gruposAsignados &&
              !tandasProcesadas.includes(tandaSeleccionada) &&
              !rondaTerminada
                ? "active"
                : "disabled"
            }`}
            onClick={calcularResultados}
            disabled={
              !gruposAsignados ||
              tandasProcesadas.includes(tandaSeleccionada) ||
              rondaTerminada
            }
          >
            Calcular tiempo total
          </button>
  
          {/* Línea conectora */}
          <div className="line-connector"></div>
  
          {/* Tercer botón - Se activa después de calcular resultados */}
          <button
            className={`workflow-button ${
              resultadosCalculados &&
              !tandasProcesadas.includes(tandaSeleccionada) &&
              !rondaTerminada
                ? "active"
                : "disabled"
            }`}
            onClick={enviarPenalizaciones}
            disabled={
              !resultadosCalculados ||
              tandasProcesadas.includes(tandaSeleccionada) ||
              rondaTerminada
            }
          >
            Enviar Penalizaciones
          </button>
  
          {/* Línea conectora */}
          <div className="line-connector"></div>
  
          {/* Cuarto botón - Se activa después de enviar penalizaciones */}
          <button
            className={`workflow-button ${
              tandaPublicada &&
              !tandasProcesadas.includes(tandaSeleccionada) &&
              !rondaTerminada
                ? "active"
                : "disabled"
            }`}
            onClick={publicarTanda}
            disabled={
              !tandaPublicada ||
              tandasProcesadas.includes(tandaSeleccionada) ||
              rondaTerminada
            }
          >
            Publicar tanda
          </button>
  
          {/* Línea conectora */}
          <div className="line-connector"></div>
  
          {/* Quinto botón - Activado cuando la ronda está terminada */}
          <button
            className={`workflow-button ${rondaTerminada ? "active" : "disabled"}`}
            disabled={!rondaTerminada}
            onClick={calcularProgreso}
          >
            Calcular Progreso
          </button>
        </div>
  
        {/* Columna derecha - Tabla MUI */}
        <div className="table-section" style={{ width: "70%" }}>
          <h2 
            style={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              marginBottom: "1rem",
              color: "#FFD700",
              textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
              borderBottom: "1px solid rgba(255, 215, 0, 0.3)",
              paddingBottom: "0.5rem"
            }}
          >
            {campeonato} - {competicion}
          </h2>
          
          <Box sx={{ mb: 2 }}>
            <FormControl 
              fullWidth 
              variant="outlined"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  color: '#FFD700',
                  borderRadius: '8px',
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
                '& .MuiSvgIcon-root': {
                  color: '#FFD700',
                },
                '& .MuiSelect-select': {
                  color: '#FFD700'
                },
                '& .MuiMenuItem-root': {
                  color: '#2C3E50'
                }
              }}
            >
              <InputLabel id="tanda-select-label">Seleccionar Tanda</InputLabel>
              <Select
                labelId="tanda-select-label"
                id="tanda-select"
                value={tandaSeleccionada}
                onChange={handleTandaChange}
                label="Seleccionar Tanda"
                MenuProps={{
                  PaperProps: {
                    sx: {
                      backgroundColor: '#1A252F',
                      '& .MuiMenuItem-root': {
                        color: '#ECF0F1',
                        '&:hover': {
                          backgroundColor: 'rgba(255, 215, 0, 0.1)',
                        },
                        '&.Mui-selected': {
                          backgroundColor: 'rgba(255, 215, 0, 0.2)',
                          color: '#FFD700',
                          '&:hover': {
                            backgroundColor: 'rgba(255, 215, 0, 0.3)',
                          }
                        }
                      }
                    }
                  }
                }}
              >
                {tandasActivas.length > 0 ? (
                  tandasActivas.map((tanda) => (
                    <MenuItem key={tanda.id} value={tanda.id}>
                      Tanda {tanda.num_tanda} - {tanda.subheat}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled value="">
                    No hay tandas disponibles
                  </MenuItem>
                )}
              </Select>
            </FormControl>
            
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mt: 2,
                p: 2,
                borderRadius: "8px",
                border: "2px solid #FFD700",
                backgroundColor: "rgba(44, 62, 80, 0.95)",
              }}
            >
              <Typography 
                sx={{ 
                  mr: 2, 
                  fontWeight: "medium", 
                  color: "#FFD700" 
                }}
              >
                Número de pepitas en esta ronda:
              </Typography>
              <TextField
                type="number"
                variant="outlined"
                value={totalPepitas}
                onChange={handleNumeroChange}
                InputProps={{ 
                  inputProps: { min: 0 },
                  sx: {
                    color: '#FFD700',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#FFD700',
                      borderWidth: '2px'
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#FFD700',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#FFD700',
                    }
                  }
                }}
                size="small"
                sx={{ width: "100px" }}
              />
              <button
                onClick={() => {
                  actualizarPepitasTanda();
                }}
                style={{
                  backgroundColor: "#3b82f6",
                  color: "#fff",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "2px solid #FFD700",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  marginLeft: "16px",
                  height: "36px",
                  background: "linear-gradient(145deg, #2C3E50, #34495E)",
                  color: "#FFD700",
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "#FFD700";
                  e.currentTarget.style.color = "#2C3E50";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "linear-gradient(145deg, #2C3E50, #34495E)";
                  e.currentTarget.style.color = "#FFD700";
                  e.currentTarget.style.transform = "translateY(0px)";
                }}
              >
                Actualizar pepitas de la tanda
              </button>
            </Box>
          </Box>
          
          <TableContainer 
            component={Paper} 
            className="custom-table"
            sx={{
              background: 'rgba(44, 62, 80, 0.8)',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '2px solid var(--gold-primary)',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)',
            }}
          >
            <Table sx={{ minWidth: 650 }} aria-label="tabla de participantes">
              <TableHead
                sx={{
                  background: 'linear-gradient(145deg, var(--bg-secondary), #34495E)',
                }}
              >
                <TableRow>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Grupo</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Pais</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Region</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Cajon</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Total Pepitas</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Pepitas Encontradas</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Penalizacion</TableCell>
                  <TableCell 
                    sx={{ 
                      color: 'var(--gold-primary)',
                      fontWeight: 600,
                      borderBottom: '2px solid var(--gold-primary)'
                    }}
                  >Tiempo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {participantes.length > 0 ? (
                  participantes.map((row) => (
                    <TableRow
                      key={row.id}
                      sx={{ 
                        "&:last-child td, &:last-child th": { border: 0 },
                        "&:nth-of-type(even)": { background: "rgba(255, 215, 0, 0.06)" },
                        "&:nth-of-type(odd)": { background: "rgba(255, 215, 0, 0.03)" },
                        "&:hover": { background: "rgba(255, 215, 0, 0.1)" }
                      }}
                    >
                      <TableCell 
                        component="th" 
                        scope="row"
                        sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}
                      >
                        {row.nombre}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {row.pais}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {row.region}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {row.cajon}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {totalPepitas}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {row.pepitas_encontradas}
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        <PenalizacionesManager
                          resultadoId={row.id}
                          penalizacionesDisponibles={penalizacionesDisponibles}
                          onUpdate={(penalizaciones) =>
                            handlePenalizacionesUpdate(row.id, penalizaciones)
                          }
                        />
                      </TableCell>
                      <TableCell sx={{ color: 'var(--text-light)', borderBottom: '1px solid rgba(255, 215, 0, 0.15)' }}>
                        {row.tiempo}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3, color: 'var(--text-light)' }}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          padding: "20px",
                        }}
                      >
                        <p
                          style={{
                            fontSize: "16px",
                            fontWeight: "bold",
                            marginBottom: "10px",
                            color: "var(--gold-primary)"
                          }}
                        >
                          Asigna y selecciona la tanda para continuar
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
}

export default Gestion2;
