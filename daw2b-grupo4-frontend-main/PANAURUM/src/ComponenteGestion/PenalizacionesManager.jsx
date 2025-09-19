import React, { useState, useEffect } from "react";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import './Gestion2.css';

// Componente para administrar penalizaciones
const PenalizacionesManager = ({
  resultadoId,
  penalizacionesDisponibles = [],
  onUpdate,
}) => {
  // Estado para las penalizaciones aplicadas al participante actual
  const [penalizacionesAplicadas, setPenalizacionesAplicadas] = useState([]);

  // Estado para gestionar el diálogo
  const [dialogOpen, setDialogOpen] = useState(false);
  const [penalizacionSeleccionada, setPenalizacionSeleccionada] = useState("");
  const [cantidad, setCantidad] = useState(1);

  // Efecto para cargar las penalizaciones existentes del participante
  useEffect(() => {
    if (resultadoId) {
      // Aquí se haría la llamada a la API para obtener las penalizaciones existentes
      // Por ahora, utilizaremos un array vacío
      setPenalizacionesAplicadas([]);
    }
  }, [resultadoId]);

  // Función para abrir el diálogo de añadir penalización
  const handleOpenDialog = () => {
    setDialogOpen(true);
    setPenalizacionSeleccionada("");
    setCantidad(1);
  };

  // Función para cerrar el diálogo
  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  // Función para añadir una nueva penalización
  const handleAddPenalizacion = () => {
    if (!penalizacionSeleccionada) return;
      
    const penalizacion = penalizacionesDisponibles.find(p => p.id === penalizacionSeleccionada);
      
    if (penalizacion) {
      const nuevaPenalizacion = {
        id_penalizacion: penalizacion.id,
        id: penalizacion.id, // Para compatibilidad con la visualización
        cantidad: cantidad,
        observaciones: null,
        descripcion: penalizacion.descripcion,
        tiempo: penalizacion.tiempo,
        valor_total: penalizacion.tiempo * cantidad
      };
        
      const nuevasPenalizaciones = [...penalizacionesAplicadas, nuevaPenalizacion];
      setPenalizacionesAplicadas(nuevasPenalizaciones);
        
      if (onUpdate) {
        onUpdate(nuevasPenalizaciones);
      }
        
      handleCloseDialog();
    }
  };

  // Función para eliminar una penalización
  const handleRemovePenalizacion = (index) => {
    const nuevasPenalizaciones = penalizacionesAplicadas.filter(
      (_, i) => i !== index
    );

    setPenalizacionesAplicadas(nuevasPenalizaciones);

    if (onUpdate) {
      onUpdate(nuevasPenalizaciones);
    }
  };

  // Calcular el total de penalizaciones
  const totalPenalizaciones = penalizacionesAplicadas.reduce(
    (total, pen) => total + (pen.tiempo * pen.cantidad || pen.valor_total || 0),
    0
  );

  return (
    <Box>
      {penalizacionesAplicadas.length > 0 ? (
        <Box>
          <Stack direction="column" spacing={1} sx={{ mb: 1 }}>
            {penalizacionesAplicadas.map((pen, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Chip
                  label={`${pen.descripcion || pen.nombre || "Penalización"} (${
                    pen.cantidad
                  }x) - ${pen.tiempo * pen.cantidad || pen.valor_total || 0}s`}
                  sx={{ 
                    flexGrow: 1, 
                    justifyContent: "space-between",
                    backgroundColor: "rgba(255, 99, 71, 0.15)",
                    border: "1px solid #FF4444",
                    color: "#FF4444",
                    "& .MuiChip-label": { 
                      fontWeight: "medium" 
                    }
                  }}
                />
                <IconButton
                  size="small"
                  sx={{ 
                    color: "#FF4444",
                    "&:hover": {
                      backgroundColor: "rgba(255, 99, 71, 0.1)"
                    }
                  }}
                  onClick={() => handleRemovePenalizacion(index)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Stack>
          <Typography sx={{ fontWeight: "bold", color: "#FF4444" }}>
            Total: {totalPenalizaciones}s
          </Typography>
        </Box>
      ) : (
        <Typography sx={{ color: "#ECF0F1", opacity: 0.7 }}>
          Sin penalizaciones
        </Typography>
      )}

      <IconButton
        size="small"
        onClick={handleOpenDialog}
        sx={{ 
          mt: 1,
          color: "#FFD700",
          borderRadius: "50%",
          border: "1px solid #FFD700",
          padding: "4px",
          "&:hover": {
            backgroundColor: "rgba(255, 215, 0, 0.1)"
          }
        }}
      >
        <AddIcon fontSize="small" />
      </IconButton>

      {/* Diálogo para añadir penalizaciones */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleCloseDialog}
        PaperProps={{
          sx: {
            backgroundColor: "#1A252F",
            border: "2px solid #FFD700",
            borderRadius: "12px",
            color: "#ECF0F1",
            "& .MuiDialogTitle-root": {
              borderBottom: "1px solid #FFD700",
              color: "#FFD700",
              fontWeight: "bold"
            }
          }
        }}
      >
        <DialogTitle>Añadir Penalización</DialogTitle>
        <DialogContent>
          <FormControl 
            fullWidth 
            variant="outlined" 
            sx={{ 
              mt: 2, 
              mb: 2,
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
              '& .MuiSvgIcon-root': {
                color: '#FFD700',
              }
            }}
          >
            <InputLabel id="penalizacion-select-label">
              Tipo de Penalización
            </InputLabel>
            <Select
              labelId="penalizacion-select-label"
              id="penalizacion-select"
              value={penalizacionSeleccionada}
              onChange={(e) => setPenalizacionSeleccionada(e.target.value)}
              label="Tipo de Penalización"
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
              {penalizacionesDisponibles.map((pen) => (
                <MenuItem key={pen.id} value={pen.id}>
                  {pen.descripcion} ({pen.tiempo}s)
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Cantidad"
            type="number"
            value={cantidad}
            onChange={(e) =>
              setCantidad(Math.max(1, parseInt(e.target.value) || 1))
            }
            InputProps={{ 
              inputProps: { min: 1 },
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
            InputLabelProps={{
              sx: {
                color: '#FFD700',
                '&.Mui-focused': {
                  color: '#FFD700'
                }
              }
            }}
            fullWidth
            variant="outlined"
            sx={{
              '& .MuiInputBase-input': {
                color: '#FFD700'
              }
            }}
          />

          {penalizacionSeleccionada && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                Valor unitario:{" "}
                <span style={{ color: '#FFD700' }}>
                  {penalizacionesDisponibles.find(
                    (p) => p.id === penalizacionSeleccionada
                  )?.tiempo || 0}s
                </span>
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "bold", color: '#FFD700', mt: 1 }}>
                Valor total:{" "}
                {(penalizacionesDisponibles.find(
                  (p) => p.id === penalizacionSeleccionada
                )?.tiempo || 0) * cantidad}s
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ borderTop: "1px solid rgba(255, 215, 0, 0.3)", padding: "16px" }}>
          <Button 
            onClick={handleCloseDialog} 
            sx={{ 
              color: "#ECF0F1",
              border: "1px solid #ECF0F1",
              "&:hover": {
                backgroundColor: "rgba(236, 240, 241, 0.1)"
              }
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleAddPenalizacion}
            disabled={!penalizacionSeleccionada}
            sx={{ 
              backgroundColor: "rgba(44, 62, 80, 0.95)",
              border: "2px solid #FFD700",
              color: "#FFD700",
              "&:hover": {
                backgroundColor: "#FFD700",
                color: "#2C3E50"
              },
              "&.Mui-disabled": {
                borderColor: "rgba(255, 215, 0, 0.3)",
                color: "rgba(255, 215, 0, 0.3)"
              }
            }}
          >
            Añadir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PenalizacionesManager;