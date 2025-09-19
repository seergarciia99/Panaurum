import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Tooltip, Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import { motion, AnimatePresence } from "framer-motion";
import "./Clasificacion.css";

import Diversity2Icon from '@mui/icons-material/Diversity2';
import GroupsIcon from "@mui/icons-material/Groups";
import GroupIcon from '@mui/icons-material/Group';
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import ChildCareIcon from '@mui/icons-material/ChildCare';
import FlagIcon from '@mui/icons-material/Flag';
import FaceIcon from '@mui/icons-material/Face';
import Face3Icon from '@mui/icons-material/Face3';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import Looks6Icon from '@mui/icons-material/Looks6';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

// Función para formatear tiempo en minutos:segundos
const formatearTiempoMinSeg = (tiempoEnSegundos) => {
  // Asegurarse de que sea un número
  const segundosTotales = parseFloat(tiempoEnSegundos);
  
  // Calcular minutos y segundos
  const minutos = Math.floor(segundosTotales / 60);
  const segundos = (segundosTotales % 60).toFixed(3);
  
  // Formato con ceros a la izquierda si es necesario
  const segundosFormateados = segundos < 10 ? `0${segundos}` : segundos;
  
  // Retornar en formato "min:seg"
  return `${minutos}:${segundosFormateados}`;
};

const iconMap = {
  "Proficient Men": <FaceIcon fontSize="large" />,
  "Proficient Women": <Face3Icon fontSize="large" />,
  "Juniors U16": (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2px", width: "100%" }}>
      <LooksOneIcon fontSize="small" />
      <Looks6Icon fontSize="small" />
    </div>
  ),
  "Juniors U12": (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2px", width: "100%" }}>
      <LooksOneIcon fontSize="small" />
      <LooksTwoIcon fontSize="small" />
    </div>
  ),
  "Veterans": <MilitaryTechIcon fontSize="large" />,
  "Classic Pan": <PanoramaFishEyeIcon fontSize="large" />,
  "Two Person Team": <GroupIcon fontSize="large" />,
  "Three Person Team": <GroupsIcon fontSize="large" />,
  "Five Person Team": <Diversity2Icon fontSize="large" />,
  "National Team": <FlagIcon fontSize="large" />,
  "Pikkies": <ChildCareIcon fontSize="large" />,
  "Under the moon": <DarkModeIcon fontSize="large" />,
  "Blind date": <VisibilityOffIcon fontSize="large" />,
  "Pinchin Trophy": <EmojiEventsIcon fontSize="large" />,
  "Golden Masters": <EmojiEventsOutlinedIcon fontSize="large" />,
  "Family": <FamilyRestroomIcon fontSize="large" />,
};

const GoldButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(145deg, #2C3E50, #34495E)',
  border: '2px solid #FFD700',
  color: '#FFD700',
  fontWeight: '600',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: '#FFD700',
    color: '#2C3E50',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 15px rgba(255, 215, 0, 0.3)'
  },
  '&.Mui-disabled': {
    borderColor: 'rgba(255, 215, 0, 0.3)',
    color: 'rgba(255, 215, 0, 0.3)'
  }
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  padding: '8px 12px',
  borderBottom: '1px solid rgba(247, 231, 206, 0.2)', // usar tono pastel
}));

// Usamos tonos pastel para los "medallas"
const getMedalStyle = (position) => {
  switch (position) {
    case 1: return { bgcolor: '#F0E3C3', color: '#2C3E50' };  // Pastel Gold
    case 2: return { bgcolor: '#C2C2C2', color: '#2C3E50' };  // Pastel Silver
    case 3: return { bgcolor: '#D4A373', color: '#2C3E50' };  // Pastel Bronze
    default: return {};
  }
};

const Clasificacion = () => {
  const { t } = useTranslation();
  const [competiciones, setCompeticiones] = useState([]);
  const [idActivo, setIdActivo] = useState(null);
  const [rondasCompeticiones, setRondasCompeticiones] = useState([]);
  const [idRondaCompeticion, setIdRondaCompeticion] = useState(null);
  const [clasificacion, setClasificacion] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasSelection, setHasSelection] = useState(false);
  const itemsPerPage = 7;

  const campeonatoId = localStorage.getItem("campeonatoId");

  useEffect(() => {
    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/getCompeticiones/${campeonatoId}`)
      .then((response) => response.json())
      .then((data) => {
        setCompeticiones(data.competiciones || []);
      })
      .catch((error) => console.error("Error al obtener competiciones:", error));
  }, []);

  useEffect(() => {
    if (idActivo !== null) {
      fetch(`https://daw2b4.iesmontenaranco.com:8000/api/competiciones/${idActivo}`)
        .then((response) => response.json())
        .then((data) => {
          setRondasCompeticiones(data.data.rondas);
        });
    }
  }, [idActivo]);

  useEffect(() => {
    if (idRondaCompeticion !== null) {
      fetch(`https://daw2b4.iesmontenaranco.com:8000/api/calcularResultado/${idRondaCompeticion}`)
        .then((response) => response.json())
        .then((data) => {
          setClasificacion(data || []);
          setCurrentPage(1);
        });
    }
  }, [idRondaCompeticion]);

  useEffect(() => {
    if (competiciones.length > 0) {
      const timer = setTimeout(() => {
        positionWheelItems();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [competiciones, selectedCategory, hasSelection]);

  useEffect(() => {
    const wheel = document.querySelector('.category-wheel');
    if (!wheel) return;

    const resizeObserver = new ResizeObserver(() => {
      positionWheelItems();
    });

    resizeObserver.observe(wheel);
    return () => resizeObserver.disconnect();
  }, [competiciones, hasSelection]);

  const positionWheelItems = () => {
    const wheelElement = document.querySelector('.category-wheel');
    if (!wheelElement) return;

    const rect = wheelElement.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const wheelRadius = Math.min(centerX, centerY) * 0.72;

    competiciones.forEach((competicion, index) => {
      const totalItems = competiciones.length;
      const angleSlice = (2 * Math.PI) / totalItems;
      const angle = index * angleSlice - Math.PI / 2;

      const x = centerX + wheelRadius * Math.cos(angle);
      const y = centerY + wheelRadius * Math.sin(angle);

      const wheelItem = document.querySelector(`.wheel-item[data-id="${competicion.competicion_id}"]`);
      if (wheelItem) {
        wheelItem.style.left = `${x - 35}px`;
        wheelItem.style.top = `${y - 35}px`;
      }
    });
  };

  const handleWheelHover = (competicion) => {
    setHoveredCategory(competicion);
  };

  const handleWheelClick = (competicion) => {
    setSelectedCategory(competicion);
    setIdActivo(competicion.competicion_id);
    setHasSelection(true);

    fetch(`https://daw2b4.iesmontenaranco.com:8000/api/competiciones/${competicion.competicion_id}`)
      .then((response) => response.json())
      .then((data) => {
        const rondas = data.data.rondas;
        setRondasCompeticiones(rondas);
        if (rondas.length > 0) {
          setIdRondaCompeticion(rondas[0].id_ronda_competicion);
        }
      });
  };

  const paginatedData = clasificacion.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="clasificacion-container">
      <div className={`layout-container ${hasSelection ? 'has-selection' : ''}`}>
        <motion.div 
          className="category-wheel"
          initial={{ scale: 0, x: -50 }}
          animate={{ scale: 1, x: 0 }}
          transition={{ 
            type: "spring", 
            stiffness: 120,
            damping: 15
          }}
          onAnimationComplete={() => positionWheelItems()}
        >
          <div className="wheel-content">
            <div className="wheel-center">
              <motion.div
                className="selected-category"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 100 }}
              >
                {(hoveredCategory || selectedCategory) && (
                  <div className="category-name">
                    {hoveredCategory ? hoveredCategory.nombre_categoria : selectedCategory.nombre_categoria}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
          <div className="wheel-items">
            {competiciones.map((competicion) => (
              <Tooltip
                key={competicion.competicion_id}
                title={competicion.nombre_categoria}
                placement="top"
                arrow
              >
                <div
                  className={`wheel-item ${selectedCategory?.competicion_id === competicion.competicion_id ? 'selected' : ''}`}
                  data-id={competicion.competicion_id}
                  onMouseEnter={() => handleWheelHover(competicion)}
                  onMouseLeave={() => setHoveredCategory(selectedCategory)}
                  onClick={() => handleWheelClick(competicion)}
                >
                  <div className="wheel-item-content">
                    {iconMap[competicion.nombre_categoria]}
                  </div>
                </div>
              </Tooltip>
            ))}
          </div>
        </motion.div>

        <AnimatePresence>
          {selectedCategory && (
            <motion.div
              className="results-section"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounds-selector">
                {rondasCompeticiones.map((ronda) => (
                  <GoldButton
                    key={ronda.id_ronda_competicion}
                    onClick={() => setIdRondaCompeticion(ronda.id_ronda_competicion)}
                    variant={idRondaCompeticion === ronda.id_ronda_competicion ? "contained" : "outlined"}
                    sx={{
                      background: idRondaCompeticion === ronda.id_ronda_competicion ? 
                        '#F7E7CE' : 'linear-gradient(145deg, #2C3E50, #34495E)',
                      color: idRondaCompeticion === ronda.id_ronda_competicion ? 
                        '#2C3E50' : '#F7E7CE',
                    }}
                  >
                    {ronda.nombre}
                  </GoldButton>
                ))}
              </div>

              <TableContainer 
                component={Paper} 
                className="styled-table-container"
                sx={{
                  background: 'linear-gradient(145deg, #2C3E50, #34495E)',
                  border: '2px solid #F7E7CE',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  height: 'auto',
                  maxHeight: 'none'
                }}
              >
                <div style={{ flex: '1 1 auto', overflow: 'auto' }}>
                  {clasificacion && clasificacion.length > 0 ? (
                    <Table>
                      <TableHead>
                        <TableRow sx={{ background: '#F7E7CE' }}>
                          <Tooltip title="Posición en la clasificación" arrow>
                            <StyledTableCell>Posición</StyledTableCell>
                          </Tooltip>
                          
                          <Tooltip title="Nombre del grupo y ubicación" arrow>
                            <StyledTableCell>Grupo (País/Región)</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Tiempo total incluyendo penalizaciones" arrow>
                            <StyledTableCell>Tiempo Total</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Resultados del Heat A" arrow>
                            <StyledTableCell>Heat A</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Resultados del Heat B" arrow>
                            <StyledTableCell>Heat B</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Total de pepitas encontradas" arrow>
                            <StyledTableCell>Pepitas</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Penalizaciones" arrow>
                            <StyledTableCell className={0 ? 'penalty-cell' : ''}>Penalizaciones</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="Número de cajón en cada heat" arrow>
                            <StyledTableCell>Cajón</StyledTableCell>
                          </Tooltip>

                          <Tooltip title="¿Clasifica a la siguiente ronda?" arrow>
                            <StyledTableCell>Estado</StyledTableCell>
                          </Tooltip>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {paginatedData.map((grupo, index) => {
                          const selectedRound = rondasCompeticiones.find(r => r.id_ronda_competicion === idRondaCompeticion);
                          if (!selectedRound) return null;

                          const resultadosGrupo = [];
                          selectedRound.tandas.forEach(tanda => {
                            tanda.resultados.forEach(resultado => {
                              if (resultado.grupo_id === grupo.grupo_id) {
                                resultadosGrupo.push({
                                  ...resultado,
                                  subheat: tanda.subheat,
                                  numero_pepitas: tanda.numero_pepitas,
                                });
                              }
                            });
                          });

                          const heatA = resultadosGrupo.filter(r => r.subheat === 'A');
                          const heatB = resultadosGrupo.filter(r => r.subheat === 'B');
                          const heatAResult = heatA[0];
                          const heatBResult = heatB[0];

                          // Cálculo correcto de pepitas
                          const pepitasHeatA = heatAResult ? parseInt(heatAResult.pepitas_encontradas) || 0 : 0;
                          const pepitasHeatB = heatBResult ? parseInt(heatBResult.pepitas_encontradas) || 0 : 0;
                          const totalPepitas = pepitasHeatA + pepitasHeatB;

                          // Cálculo correcto de penalizaciones (180 segundos por pepita faltante)
                          const numPepitasA = heatAResult ? parseInt(heatAResult.numero_pepitas) || 0 : 0;
                          const numPepitasB = heatBResult ? parseInt(heatBResult.numero_pepitas) || 0 : 0;
                          const penaltyHeatA = Math.max(0, (numPepitasA - pepitasHeatA) * 180);
                          const penaltyHeatB = Math.max(0, (numPepitasB - pepitasHeatB) * 180);
                          const totalPenalties = penaltyHeatA + penaltyHeatB;

                          // Cálculo correcto de tiempos
                          const tiempoHeatA = heatAResult ? parseFloat(heatAResult.tiempo_pulsador) || 0 : 0;
                          const tiempoHeatB = heatBResult ? parseFloat(heatBResult.tiempo_pulsador) || 0 : 0;
                          const tiempoSuma = tiempoHeatA + tiempoHeatB;
                          const tiempoTotalSegundos = (tiempoSuma + totalPenalties).toFixed(3);
                          const tiempoTotalFormateado = formatearTiempoMinSeg(tiempoTotalSegundos);

                          const cajonA = heatAResult ? `${heatAResult.numero_cajon} (A)` : '';
                          const cajonB = heatBResult ? `${heatBResult.numero_cajon} (B)` : '';
                          const cajones = [cajonA, cajonB].filter(Boolean).join(', ');

                          const totalCompetidores = clasificacion.length;
                          const progressNumber = Math.ceil((selectedRound.competidores_progreso / 100) * totalCompetidores);
                          const estado = grupo.puesto <= progressNumber ? '✔️' : '❌';

                          const medalStyle = getMedalStyle(grupo.puesto);
                          
                          return (
                            <TableRow 
                              key={grupo.grupo_id || index}
                              sx={{ 
                                background: index % 2 === 0 ? '#2C3E50' : '#34495E',
                                '&:hover': { background: '#3a4b5a' },
                                ...medalStyle
                              }}
                            >
                              <StyledTableCell 
                                sx={{ 
                                  color: medalStyle.color || '#F7E7CE',
                                  fontWeight: 'bold',
                                  fontSize: grupo.puesto <= 3 ? '1.1rem' : 'inherit'
                                }}
                              >
                                {grupo.puesto}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#ecf0f1', fontWeight: grupo.puesto <= 3 ? 'bold' : 'normal' }}>
                                {grupo.nombre_grupo}<br/>
                                <small>{grupo.pais}, {grupo.region}</small>
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#ecf0f1' }}>
                                {tiempoTotalFormateado}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#ecf0f1' }} align="center">
                                {heatAResult ? (
                                    <>
                                      {formatearTiempoMinSeg(heatAResult.tiempo_pulsador)}<br/>
                                      Pepitas: {pepitasHeatA}/{numPepitasA}
                                    </>
                                  ) : '-'}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#ecf0f1' }} align="center">
                                {heatBResult ? (
                                  <>
                                    {formatearTiempoMinSeg(heatBResult.tiempo_pulsador)}<br/>
                                    Pepitas: {pepitasHeatB}/{numPepitasB}
                                  </>
                                ) : '-'}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#F7E7CE', fontWeight: 'bold' }}>
                                {totalPepitas}
                              </StyledTableCell>
                              <StyledTableCell 
                                className={totalPenalties > 0 ? 'penalty-cell' : ''}
                                sx={{ color: medalStyle.color || '#ecf0f1' }}
                              >
                                {totalPenalties > 0 ? formatearTiempoMinSeg(totalPenalties) : '-'}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#F7E7CE', fontWeight: 'bold' }}>
                                {cajones}
                              </StyledTableCell>
                              <StyledTableCell sx={{ color: medalStyle.color || '#F7E7CE', fontWeight: 'bold' }}>
                                {estado}
                              </StyledTableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  ) : (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '60px 30px',
                      textAlign: 'center',
                      height: '300px'
                    }}>
                      <EmojiEventsIcon sx={{ 
                        fontSize: 70, 
                        color: 'rgba(255, 215, 0, 0.5)', 
                        marginBottom: '20px',
                        animation: 'pulse 2s infinite ease-in-out'
                      }} />
                      <Typography variant="h5" sx={{ 
                        color: '#FFD700', 
                        marginBottom: '10px',
                        textShadow: '1px 1px 3px rgba(0,0,0,0.5)'
                      }}>
                        ¡Ronda no realizada aún!
                      </Typography>
                      <Typography variant="body1" sx={{ 
                        color: '#ECF0F1', 
                        maxWidth: '450px',
                        lineHeight: 1.6
                      }}>
                        La competición para esta ronda aún no se ha llevado a cabo o los resultados no han sido publicados.
                      </Typography>
                    </div>
                  )}
                </div>
                <div className="pagination-controls">
                  <GoldButton 
                    disabled={currentPage === 1 || !clasificacion || clasificacion.length === 0}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    sx={{ minWidth: '100px' }}
                  >
                    Anterior
                  </GoldButton>
                  
                  <span className="page-indicator">
                    {clasificacion && clasificacion.length > 0 ? 
                      `Página ${currentPage} de ${Math.ceil(clasificacion.length / itemsPerPage)}` : 
                      'No hay datos disponibles'
                    }
                  </span>
                  
                  <GoldButton
                    disabled={currentPage >= Math.ceil(clasificacion.length / itemsPerPage) || !clasificacion || clasificacion.length === 0}
                    onClick={() => setCurrentPage(p => p + 1)}
                    sx={{ minWidth: '100px' }} 
                  >
                    Siguiente
                  </GoldButton>
                </div>
              </TableContainer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Clasificacion;