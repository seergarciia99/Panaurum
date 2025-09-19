import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  Paper,
  Button,
  Pagination,
  Box,
  Typography,
  CircularProgress
} from "@mui/material";
import "./ChampionshipStyles.css";

function MakeItRealForm({
  campeonato,
  competiciones, // Lista de competiciones ya cargada (rondas, tandas, etc.)
  slots,         // Array de franjas horarias (slots) inicializado
  setSlots,    
  patrocinadores // Lista de patrocinadores disponibles
}) {
  // selectedSlotId guardará el "slot seleccionado" al hacer clic (para luego intercambiarlo)
  const [selectedSlotId, setSelectedSlotId] = useState(null);

  // Con este estado (initialized) controlamos que el ordenamiento de las tandas se haga solo una vez
  // (o cuando cambien las competiciones), evitando que cada modificación manual se sobrescriba.
  const [initialized, setInitialized] = useState(false);
  
  // Estado para mostrar indicador de carga
  const [loading, setLoading] = useState(false);

  /**
   * Función para ordenar las tandas según:
   *  - Subheat: primero A, luego B.
   *  - Dentro de cada subheat, por el número de tanda.
   */
  const ordenarTandas = (tandas) => {
    return tandas.sort((a, b) => {
      if (a.subheat === b.subheat) {
        // Si el subheat es igual, ordenamos por el número de tanda
        return a.num_tanda - b.num_tanda;
      }
      // Si uno es A y otro es B, A va antes
      return a.subheat === "A" ? -1 : 1;
    });
  };

  /**
   * useEffect para asignar la información de las competiciones a cada slot.
   * Se ejecuta únicamente cuando:
   *   1) Existen competiciones y slots,
   *   2) No se ha inicializado todavía (initialized = false).
   *
   * De esta forma, solo ocurre la primera vez o cuando cambie la lista de competiciones,
   * evitando sobrescribir manualmente los slots cada vez que cambiemos algo.
   */
  useEffect(() => {
    // Si no hay competiciones, no hay slots, o ya está inicializado, no hacemos nada.
    if (!competiciones.length || !slots.length || initialized) {
      return;
    }
    
    setLoading(true);

    // Creamos una copia de los slots para no mutar directamente el array original.
    const updatedSlots = [...slots];
    // Empezamos en el slot 0
    let slotIndex = 0;

    // Orden de las rondas en el que queremos asignar las tandas
    const ordenRondas = ["Clasificación", "Cuartos de final", "Semifinales", "Final"];

    // Recorremos cada competición
    competiciones.forEach((competicion) => {
      // Para cada ronda en el orden predefinido
      ordenRondas.forEach((tipoRonda) => {
        // Filtramos las rondas que coincidan con este tipo
        const rondasCoincidentes = competicion.rondas.filter(
          (ronda) => ronda.nombre === tipoRonda
        );

        // Para cada ronda que coincida
        rondasCoincidentes.forEach((ronda) => {
          // Ordenamos las tandas de esa ronda según subheat y num_tanda
          const tandasOrdenadas = ordenarTandas(ronda.tandas);

          // Asignamos cada tanda a un slot, si aún quedan slots disponibles
          tandasOrdenadas.forEach((tanda) => {
            if (slotIndex < updatedSlots.length) {
              updatedSlots[slotIndex] = {
                ...updatedSlots[slotIndex],
                category: competicion.categoria,
                round: ronda.nombre,
                heat: tanda.num_tanda,
                subheat: tanda.subheat,
                tanda_id: tanda.id,
              };
              slotIndex++;
            }
          });
        });
      });
    });

    // Actualizamos el estado con los slots ya "poblados"
    setSlots(updatedSlots);
    // Marcamos que ya se ha inicializado, para no reordenar otra vez
    setInitialized(true);
    setLoading(false);
  }, [competiciones, slots, initialized, setSlots]);

  /**
   * Asignar patrocinadores de forma aleatoria a cada slot que tenga una tanda.
   * (Es decir, que tenga tanda_id)
   */
  const assignRandomSponsors = () => {
    // Si no hay patrocinadores, no hacemos nada.
    if (!patrocinadores.length) return;
    
    setLoading(true);

    // Para cada slot que tenga tanda asignada, elegimos un patrocinador aleatorio
    const newSlots = slots.map((slot) => {
      if (slot.tanda_id) {
        const randomSponsor =
          patrocinadores[Math.floor(Math.random() * patrocinadores.length)];
        return { ...slot, patrocinador_id: randomSponsor.id };
      }
      // Si el slot no tiene tanda, se deja tal cual.
      return slot;
    });

    // Actualizamos los slots en el estado
    setTimeout(() => {
      setSlots(newSlots);
      setLoading(false);
    }, 500); // Pequeño retraso para mostrar el efecto de carga
  };

  /**
   * Función para intercambiar (swap) solo los datos de la tanda entre dos slots.
   * No cambiamos day/time, para que cada slot conserve su horario, y solo "herede"
   * la información de la tanda (round, heat, etc.) y patrocinador.
   */
  const swapSlots = (idSlotOrigen, idSlotDestino) => {
    // Creamos una copia de slots
    const newSlots = [...slots];

    // Buscamos el índice de cada slot en el array
    const indexOrigen = newSlots.findIndex(slot => slot.franja_id === idSlotOrigen);
    const indexDestino = newSlots.findIndex(slot => slot.franja_id === idSlotDestino);

    // Si ambos slots existen  Extrae los objetos completos de los slots a intercambiar.
    if (indexOrigen !== -1 && indexDestino !== -1) {
      const slotOrigen = newSlots[indexOrigen];
      const slotDestino = newSlots[indexDestino];

      // Guardamos los datos de la tanda/patrocinador del slot origen
      const tempTanda = {
        category: slotOrigen.category,
        round: slotOrigen.round,
        heat: slotOrigen.heat,
        subheat: slotOrigen.subheat,
        tanda_id: slotOrigen.tanda_id,
        patrocinador_id: slotOrigen.patrocinador_id
      };

      // Copiamos los datos de la tanda/patrocinador del destino al origen
      newSlots[indexOrigen] = {
        ...slotOrigen,
        category: slotDestino.category,
        round: slotDestino.round,
        heat: slotDestino.heat,
        subheat: slotDestino.subheat,
        tanda_id: slotDestino.tanda_id,
        patrocinador_id: slotDestino.patrocinador_id
      };

      // Copiamos los datos guardados (tempTanda) al slot destino
      newSlots[indexDestino] = {
        ...slotDestino,
        category: tempTanda.category,
        round: tempTanda.round,
        heat: tempTanda.heat,
        subheat: tempTanda.subheat,
        tanda_id: tempTanda.tanda_id,
        patrocinador_id: tempTanda.patrocinador_id
      };

      // Finalmente, actualizamos los slots con este intercambio aplicado
      setSlots(newSlots);
    }
  };

  /**
   * handleRowClick:
   *  - Si no hay slot seleccionado, al hacer clic en una fila se selecciona ese slot.
   *  - Si se hace clic en el mismo slot, se deselecciona (por si el usuario se arrepiente).
   *  - Si se hace clic en un slot distinto, se hace el swap con el slot previamente seleccionado
   *    y se deselecciona.
   */
  const handleRowClick = (slotId) => {
    if (!selectedSlotId) {
      // Si no había ninguno seleccionado, guardamos este
      setSelectedSlotId(slotId);
    } else if (selectedSlotId === slotId) {
      // Si hacemos clic en el mismo, deseleccionamos
      setSelectedSlotId(null);
    } else {
      // Si hay otro slot seleccionado, intercambiamos
      swapSlots(selectedSlotId, slotId);
      // Y luego deseleccionamos
      setSelectedSlotId(null);
    }
  };

  /**
   * Paginación por días:
   *  1) Obtenemos la lista de días únicos en los slots.
   *  2) Los ordenamos por fecha.
   *  3) Usamos currentPage para saber en qué día estamos.
   */
  const uniqueDays = Array.from(new Set(slots.map((slot) => slot.day))).sort(
    (a, b) => new Date(a) - new Date(b)
  );
  const [currentPage, setCurrentPage] = useState(0);

  // slotsForCurrentDay: slots que pertenecen al día actual (según currentPage)
  const slotsForCurrentDay = slots.filter(
    (slot) => slot.day === uniqueDays[currentPage]
  );

  // handlePageChange: actualiza currentPage cuando el usuario cambia de página
  const handlePageChange = (event, value) => {
    setCurrentPage(value - 1);
  };

  return (
    <div>
      <Typography variant="h5" className="championship-title" sx={{ mb: 3 }}>
        Organizar horarios
      </Typography>

      {/* 
        Botón para asignar patrocinadores aleatoriamente a todos los slots que tengan tanda.
        Se coloca en la esquina superior derecha.
      */}
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button
          variant="contained"
          onClick={assignRandomSponsors}
          className="gold-button"
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} sx={{ color: loading ? '#2C3E50' : '#FFD700' }} />}
        >
          Asignar patrocinadores aleatoriamente
        </Button>
      </Box>

      {/* Contenedor que muestra el día actual */}
      {uniqueDays.length > 0 && (
        <Paper 
          elevation={3} 
          sx={{ 
            p: 2, 
            mb: 2, 
            textAlign: 'center',
            backgroundColor: 'rgba(44, 62, 80, 0.9)',
            border: '2px solid #FFD700'
          }}
        >
          <Typography variant="h6" sx={{ color: '#FFD700' }}>
            {uniqueDays[currentPage] ? `Día: ${uniqueDays[currentPage]}` : 'Sin días disponibles'}
          </Typography>
        </Paper>
      )}

      {/* Tabla de slots */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="300px">
          <CircularProgress sx={{ color: '#FFD700' }} />
        </Box>
      ) : (
        <TableContainer 
          component={Paper} 
          sx={{ 
            mb: 3,
            backgroundColor: 'rgba(44, 62, 80, 0.7)',
            border: '1px solid #FFD700',
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        >
          <Table>
            <TableHead sx={{ backgroundColor: 'rgba(26, 37, 47, 0.9)' }}>
              <TableRow>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>TIME</TableCell>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>CATEGORY</TableCell>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>ROUND</TableCell>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>HEAT</TableCell>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>SUBHEAT</TableCell>
                <TableCell sx={{ color: '#FFD700', fontWeight: 'bold', borderBottom: '2px solid #FFD700' }}>SPONSOR</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* Recorremos solo los slots del día actual */}
              {slotsForCurrentDay.length > 0 ? (
                slotsForCurrentDay.map((slot) => (
                  <TableRow
                    key={slot.franja_id}
                    onClick={() => handleRowClick(slot.franja_id)}
                    sx={{
                      cursor: "pointer",
                      // Si este slot está seleccionado, resaltamos el fondo.
                      backgroundColor:
                        selectedSlotId === slot.franja_id
                          ? "rgba(255, 215, 0, 0.15)"
                          : "transparent",
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 215, 0, 0.1)',
                      },
                      '& .MuiTableCell-root': {
                        color: '#ECF0F1',
                        borderBottom: '1px solid rgba(255, 215, 0, 0.2)'
                      }
                    }}
                  >
                    <TableCell>{slot.time}</TableCell>
                    <TableCell>{slot.category}</TableCell>
                    <TableCell>{slot.round}</TableCell>
                    <TableCell>{slot.heat}</TableCell>
                    <TableCell>{slot.subheat}</TableCell>
                    <TableCell>
                      {/* 
                        Select para elegir patrocinador. 
                        Al cambiar, se actualiza el slot correspondiente en el estado global.
                      */}
                      <Select
                        value={slot.patrocinador_id || ""}
                        onChange={(e) => {
                          const newSlots = [...slots];
                          const index = newSlots.findIndex(
                            (s) => s.franja_id === slot.franja_id
                          );
                          if (index !== -1) {
                            newSlots[index].patrocinador_id = e.target.value;
                            setSlots(newSlots);
                          }
                        }}
                        fullWidth
                        sx={{
                          backgroundColor: 'rgba(26, 37, 47, 0.5)',
                          color: '#ECF0F1',
                          '.MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255, 215, 0, 0.5)',
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#FFD700',
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#FFD700',
                          },
                          '.MuiSvgIcon-root': {
                            color: '#FFD700',
                          }
                        }}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              backgroundColor: 'rgba(26, 37, 47, 0.95)',
                              border: '1px solid #FFD700',
                              '& .MuiMenuItem-root': {
                                color: '#ECF0F1',
                                '&:hover': {
                                  backgroundColor: 'rgba(255, 215, 0, 0.1)',
                                },
                                '&.Mui-selected': {
                                  backgroundColor: 'rgba(255, 215, 0, 0.2)',
                                  '&:hover': {
                                    backgroundColor: 'rgba(255, 215, 0, 0.3)',
                                  }
                                }
                              }
                            }
                          }
                        }}
                      >
                        <MenuItem value="">None</MenuItem>
                        {patrocinadores.map((sponsor) => (
                          <MenuItem key={sponsor.id} value={sponsor.id}>
                            {sponsor.nombre}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', color: '#ECF0F1', py: 3 }}>
                    No hay horarios disponibles para este día
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* 
        Si tenemos más de un día, mostramos la paginación. 
        count = número total de días,
        page = currentPage + 1 (paginación empieza en 1),
        onChange = handlePageChange (para cambiar el día).
      */}
      {uniqueDays.length > 1 && (
        <Box display="flex" justifyContent="center" mt={2}>
          <Pagination
            count={uniqueDays.length}
            page={currentPage + 1}
            onChange={handlePageChange}
            color="primary"
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#ECF0F1',
              },
              '& .MuiPaginationItem-page.Mui-selected': {
                backgroundColor: 'rgba(255, 215, 0, 0.3)',
                color: '#FFD700',
                fontWeight: 'bold',
                border: '1px solid #FFD700',
              },
              '& .MuiPaginationItem-page:hover': {
                backgroundColor: 'rgba(255, 215, 0, 0.15)',
              }
            }}
          />
        </Box>
      )}
      
      {/* Instrucciones para el usuario */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: 2, 
          mt: 3, 
          backgroundColor: 'rgba(44, 62, 80, 0.7)',
          border: '1px solid rgba(255, 215, 0, 0.5)',
          borderRadius: '8px'
        }}
      >
        <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
          <strong style={{ color: '#FFD700' }}>Instrucciones:</strong> Haga clic en una fila para seleccionarla, 
          luego haga clic en otra fila para intercambiar los datos entre ellas. Para cancelar la selección, 
          haga clic nuevamente en la fila seleccionada.
        </Typography>
      </Paper>
    </div>
  );
}

export default MakeItRealForm;