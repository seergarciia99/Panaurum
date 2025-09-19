import { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./Calendario.css"; // Para estilos personalizados

const Calendario = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);
  const campeonatoId = localStorage.getItem("campeonatoId");

  // Función para formatear la fecha a YYYY-MM-DD
  const formatFecha = (date) => {
    const año = date.getFullYear();
    const mes = String(date.getMonth() + 1).padStart(2, "0");
    const dia = String(date.getDate()).padStart(2, "0");
    return `${año}-${mes}-${dia}`;
  };

  useEffect(() => {
    const fetchPartidos = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/listarFranjas/${campeonatoId}`);
        if (!response.ok) throw new Error("Error al obtener los datos");

        const data = await response.json();
        console.log("Datos obtenidos de la API:", data);

        const partidosOrdenados = (data.data || []).sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        setPartidos(partidosOrdenados);

        if (partidosOrdenados.length > 0) {
          setSelectedDate(new Date(partidosOrdenados[0].fecha)); // Seleccionar primera fecha con partidos
        }
      } catch (err) {
        setError("No se pudo cargar la información.");
      } finally {
        setLoading(false);
      }
    };

    fetchPartidos();
  }, [campeonatoId]);

  // Crear un Set con las fechas donde hay partidos
  const fechasConPartidos = new Set(partidos.map((p) => p.fecha));

  // Obtener partidos del día seleccionado
  const partidosFiltrados = partidos.filter((p) => p.fecha === formatFecha(selectedDate));

  // Obtener categorías únicas del día seleccionado
  const categoriasDisponibles = [...new Set(partidosFiltrados.map((p) => p.categoria))];

  // Si la categoría seleccionada no existe en la nueva fecha, deseleccionarla
  useEffect(() => {
    setCategoriasSeleccionadas((prevCategorias) =>
      prevCategorias.filter((categoria) => categoriasDisponibles.includes(categoria))
    );
  }, [selectedDate, categoriasDisponibles]);

  // Función para manejar la selección de categorías
  const toggleCategoria = (categoria) => {
    setCategoriasSeleccionadas((prev) =>
      prev.includes(categoria) ? prev.filter((c) => c !== categoria) : [...prev, categoria]
    );
  };

  // Filtrar partidos por las categorías seleccionadas (si no hay selección, mostrar todas)
  const partidosAMostrar =
    categoriasSeleccionadas.length > 0
      ? partidosFiltrados.filter((p) => categoriasSeleccionadas.includes(p.categoria))
      : partidosFiltrados;

  return (
    <div className="calendario-container">
      <div className="calendario-content">
        {/* Sección del Calendario */}
        <div className="calendario-section">
          <h2 className="titulo-seccion">Selecciona una fecha</h2>
          {selectedDate && (
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              className="calendario-estilizado"
              tileClassName={({ date }) =>
                fechasConPartidos.has(formatFecha(date)) ? "highlighted-date" : ""
              }
            />
          )}
        </div>

        {/* Sección de Partidos */}
        <div className="partidos-section">
          <h2 className="titulo-seccion">
            {selectedDate ? `Partidos del ${selectedDate.toLocaleDateString("es-ES")}` : "Cargando..."}
          </h2>

          {/* Botones de categorías */}
          {categoriasDisponibles.length > 0 && (
            <div className="filtros-categorias">
              <button
                className={`filtro-btn ${categoriasSeleccionadas.length === 0 ? "activo" : ""}`}
                onClick={() => setCategoriasSeleccionadas([])}
              >
                Todas
              </button>
              {categoriasDisponibles.map((categoria, index) => (
                <button
                  key={index}
                  className={`filtro-btn ${categoriasSeleccionadas.includes(categoria) ? "activo" : ""}`}
                  onClick={() => toggleCategoria(categoria)}
                >
                  {categoria}
                </button>
              ))}
            </div>
          )}

          {/* Tabla de partidos */}
          {loading ? (
            <div className="cargando">Cargando partidos...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : partidosAMostrar.length > 0 ? (
            <table className="tabla-partidos">
              <thead>
                <tr>
                  <th>Hora Inicio</th>
                  <th>Hora Fin</th>
                  <th>Ronda</th>
                  <th>Categoría</th>
                </tr>
              </thead>
              <tbody>
                {partidosAMostrar.map((partido, index) => (
                  <tr key={index}>
                    <td>{partido.hora_inicio}</td>
                    <td>{partido.hora_fin}</td>
                    <td>{partido.ronda}</td>
                    <td>{partido.categoria}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="sin-partidos">No hay partidos programados para esta fecha.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendario;
