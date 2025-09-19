import { useState, useEffect } from 'react';
import { 
  Button, 
  TextField, 
  Typography, 
  Box, 
  Grid, 
  Paper, 
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  CardHeader,
  Avatar
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import PublicIcon from '@mui/icons-material/Public';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FlagIcon from '@mui/icons-material/Flag';
import SportsIcon from '@mui/icons-material/Sports';
import "./ChampionshipStyles.css";

function RegistrationDataForm({handleChange, handleSubmit, championshipId }) {
  const [participantsByCountry, setParticipantsByCountry] = useState([]);
  const [participantsByProvince, setParticipantsByProvince] = useState([]);
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulate a delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Fetch participants by country
        const countryResponse = await fetch('https://daw2b4.iesmontenaranco.com:8000/api/participantesPorPais/2');
        if (!countryResponse.ok) {
          throw new Error('Error al obtener participantes por país');
        }
        const countryData = await countryResponse.json();
        setParticipantsByCountry(countryData.participantes || []);
        
        // Fetch participants by province/region
        const provinceResponse = await fetch('https://daw2b4.iesmontenaranco.com:8000/api/participantesPorRegion/2');
        if (!provinceResponse.ok) {
          throw new Error('Error al obtener participantes por región');
        }
        const provinceData = await provinceResponse.json();
        setParticipantsByProvince(provinceData.participantes || []);
        
        // Fetch total participants
        const totalResponse = await fetch('https://daw2b4.iesmontenaranco.com:8000/api/numeroParticipantesPorCampeonato/2');
        if (!totalResponse.ok) {
          throw new Error('Error al obtener total de participantes');
        }
        const totalData = await totalResponse.json();
        setTotalParticipants(totalData.total_grupos_inscritos || 0);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message);
        setLoading(false);
      }
    };
    
    fetchData();
  }, [championshipId]);
  
  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
      setLoadingFile(true);
      setUploadSuccess(false);
      
      // Simulate file processing
      setTimeout(() => {
        setLoadingFile(false);
        setUploadSuccess(true);
        // Here you would normally process the file and update state
      }, 1500);
    }
  };

  // Calculate total from the country list for summary display
  const countryTotal = participantsByCountry.reduce((sum, item) => sum + item.count, 0);
  
  // Get top 3 countries for highlight display
  const topCountries = [...participantsByCountry]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <div className="championship-container">
      <Typography variant="h5" className="championship-title" gutterBottom>
        Datos de Registro de Participantes
      </Typography>
      
      {/* File upload card */}
      <Card
        className="gold-card"
        elevation={3}
        sx={{ 
          mb: 4,
          overflow: 'visible',
          position: 'relative'
        }}
      >
        <CardHeader
          avatar={
            <Avatar sx={{ bgcolor: '#FFD700', color: '#1A252F' }}>
              <SportsIcon />
            </Avatar>
          }
          title={
            <Typography variant="h6" sx={{ color: '#FFD700', fontWeight: 'bold' }}>
              Importar Lista de Participantes
            </Typography>
          }
          subheader={
            <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
              Carga el archivo CSV o Excel con los datos de inscripción
            </Typography>
          }
          sx={{
            borderBottom: '1px solid rgba(255, 215, 0, 0.3)',
            '& .MuiCardHeader-subheader': {
              color: '#ECF0F1'
            }
          }}
        />
        
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              p: 3,
              border: '2px dashed #FFD700',
              borderRadius: '12px',
              backgroundColor: 'rgba(26, 37, 47, 0.5)',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'rgba(26, 37, 47, 0.7)',
                borderColor: '#FFD700',
              },
              mb: 3
            }}
          >
            <input
              accept=".csv,.xlsx,.xls"
              style={{ display: 'none' }}
              id="upload-registration-file"
              type="file"
              onChange={handleFileUpload}
            />
            <label htmlFor="upload-registration-file">
              <Button
                component="span"
                variant="contained"
                startIcon={<CloudUploadIcon />}
                disabled={loadingFile}
                sx={{
                  mb: 2,
                  backgroundColor: '#2C3E50',
                  color: '#FFD700',
                  border: '2px solid #FFD700',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 215, 0, 0.2)',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                {loadingFile ? 'Procesando...' : 'Seleccionar archivo'}
              </Button>
            </label>
            
            {loadingFile ? (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <CircularProgress size={24} sx={{ color: '#FFD700', mr: 1 }} />
                <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                  Procesando archivo...
                </Typography>
              </Box>
            ) : uploadSuccess ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 1 }}>
                <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 'bold', mb: 1 }}>
                  ¡Archivo procesado correctamente!
                </Typography>
                <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                  Archivo: <span style={{ color: '#FFD700', fontWeight: 'bold' }}>{fileName}</span>
                </Typography>
              </Box>
            ) : fileName ? (
              <Typography variant="body2" sx={{ color: '#ECF0F1', mt: 1 }}>
                Archivo seleccionado: <span style={{ color: '#FFD700', fontWeight: 'bold' }}>{fileName}</span>
              </Typography>
            ) : (
              <Box textAlign="center">
                <CloudUploadIcon sx={{ fontSize: 48, color: 'rgba(255, 215, 0, 0.7)', mb: 1 }} />
                <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                  Arrastra un archivo CSV o Excel, o haz clic para seleccionarlo
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(236, 240, 241, 0.7)', display: 'block', mt: 1 }}>
                  Formatos aceptados: .csv, .xlsx, .xls
                </Typography>
              </Box>
            )}
          </Box>
          
          {/* Data summary section */}
          <Grid container spacing={3} mt={1}>
            <Grid item xs={12} sm={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: 'linear-gradient(135deg, rgba(26, 37, 47, 0.8), rgba(44, 62, 80, 0.8))',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  borderRadius: '10px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center'
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <PeopleAltIcon sx={{ color: '#FFD700', mr: 2, fontSize: 40 }} />
                  <Typography variant="h6" sx={{ color: '#FFD700' }}>
                    Participantes Totales
                  </Typography>
                </Box>
                
                {loading ? (
                  <Box display="flex" alignItems="center" mt={1}>
                    <CircularProgress size={30} sx={{ color: '#FFD700', mr: 2 }} />
                    <Typography variant="body1" sx={{ color: '#ECF0F1' }}>
                      Cargando datos...
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="h3" sx={{ color: '#ECF0F1', fontWeight: 'bold', textAlign: 'center', mt: 1 }}>
                    {totalParticipants}
                  </Typography>
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: 'linear-gradient(135deg, rgba(26, 37, 47, 0.8), rgba(44, 62, 80, 0.8))',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  borderRadius: '10px',
                  height: '100%'
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <FlagIcon sx={{ color: '#FFD700', mr: 2, fontSize: 32 }} />
                  <Typography variant="h6" sx={{ color: '#FFD700' }}>
                    Principales Países
                  </Typography>
                </Box>
                
                {loading ? (
                  <Box display="flex" alignItems="center" mt={2}>
                    <CircularProgress size={24} sx={{ color: '#FFD700', mr: 2 }} />
                    <Typography variant="body1" sx={{ color: '#ECF0F1' }}>
                      Cargando datos...
                    </Typography>
                  </Box>
                ) : topCountries.length > 0 ? (
                  <Box mt={1}>
                    {topCountries.map((country, index) => (
                      <Box 
                        key={index} 
                        display="flex" 
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ 
                          mb: 0.5, 
                          py: 0.5,
                          borderBottom: index < topCountries.length - 1 ? '1px solid rgba(255, 215, 0, 0.1)' : 'none'
                        }}
                      >
                        <Typography variant="body1" sx={{ color: '#ECF0F1', display: 'flex', alignItems: 'center' }}>
                          <span style={{ color: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32', marginRight: '8px', fontWeight: 'bold' }}>
                            {index + 1}.
                          </span>
                          {country.pais}
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#FFD700', fontWeight: 'bold' }}>
                          {country.count}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body1" sx={{ color: '#ECF0F1', mt: 2, textAlign: 'center' }}>
                    No hay datos disponibles
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Tables section */}
      <Grid container spacing={3}>
        {error ? (
          <Grid item xs={12}>
            <Paper 
              sx={{ 
                p: 3, 
                bgcolor: 'rgba(255, 68, 68, 0.1)', 
                color: '#ff6b6b', 
                border: '1px solid #ff6b6b',
                borderRadius: '8px'
              }}
            >
              <Typography variant="body1">
                {error}
              </Typography>
            </Paper>
          </Grid>
        ) : loading ? (
          <Grid item xs={12}>
            <Box display="flex" justifyContent="center" alignItems="center" py={6}>
              <CircularProgress sx={{ color: '#FFD700' }} />
            </Box>
          </Grid>
        ) : (
          <>
            {/* Countries table */}
            <Grid item xs={12} md={6}>
              <Card className="gold-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: '#FFD700', color: '#1A252F' }}>
                      <PublicIcon />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" sx={{ color: '#FFD700' }}>
                      Participantes por País
                    </Typography>
                  }
                  subheader={
                    <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                      Total: {countryTotal} participantes de {participantsByCountry.length} países
                    </Typography>
                  }
                  sx={{
                    borderBottom: '1px solid rgba(255, 215, 0, 0.3)',
                    '& .MuiCardHeader-subheader': {
                      color: '#ECF0F1'
                    }
                  }}
                />
                
                <TableContainer sx={{ flexGrow: 1, maxHeight: 350 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell 
                          sx={{ 
                            backgroundColor: 'rgba(26, 37, 47, 0.95)', 
                            color: '#FFD700',
                            fontWeight: 'bold',
                            borderBottom: '2px solid rgba(255, 215, 0, 0.5)'
                          }}
                        >
                          País
                        </TableCell>
                        <TableCell 
                          align="right"
                          sx={{ 
                            backgroundColor: 'rgba(26, 37, 47, 0.95)', 
                            color: '#FFD700',
                            fontWeight: 'bold',
                            borderBottom: '2px solid rgba(255, 215, 0, 0.5)'
                          }}
                        >
                          Participantes
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {participantsByCountry.length > 0 ? (
                        participantsByCountry.map((item, index) => (
                          <TableRow 
                            key={index}
                            sx={{ 
                              '&:nth-of-type(odd)': { 
                                backgroundColor: 'rgba(26, 37, 47, 0.4)',
                              },
                              '&:hover': {
                                backgroundColor: 'rgba(255, 215, 0, 0.1)',
                              }
                            }}
                          >
                            <TableCell sx={{ color: '#ECF0F1', borderBottom: '1px solid rgba(255, 215, 0, 0.1)' }}>
                              {item.pais}
                            </TableCell>
                            <TableCell 
                              align="right" 
                              sx={{ 
                                color: '#ECF0F1', 
                                fontWeight: 'bold',
                                borderBottom: '1px solid rgba(255, 215, 0, 0.1)' 
                              }}
                            >
                              {item.count}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ textAlign: 'center', color: '#ECF0F1', py: 3 }}>
                            No hay datos disponibles
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            </Grid>
            
            {/* Regions table */}
            <Grid item xs={12} md={6}>
              <Card className="gold-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardHeader
                  avatar={
                    <Avatar sx={{ bgcolor: '#FFD700', color: '#1A252F' }}>
                      <LocationOnIcon />
                    </Avatar>
                  }
                  title={
                    <Typography variant="h6" sx={{ color: '#FFD700' }}>
                      Participantes por Región
                    </Typography>
                  }
                  subheader={
                    <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
                      Total: {participantsByProvince.reduce((sum, item) => sum + item.count, 0)} participantes de {participantsByProvince.length} regiones
                    </Typography>
                  }
                  sx={{
                    borderBottom: '1px solid rgba(255, 215, 0, 0.3)',
                    '& .MuiCardHeader-subheader': {
                      color: '#ECF0F1'
                    }
                  }}
                />
                
                <TableContainer sx={{ flexGrow: 1, maxHeight: 350 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell 
                          sx={{ 
                            backgroundColor: 'rgba(26, 37, 47, 0.95)', 
                            color: '#FFD700',
                            fontWeight: 'bold',
                            borderBottom: '2px solid rgba(255, 215, 0, 0.5)'
                          }}
                        >
                          Región
                        </TableCell>
                        <TableCell 
                          align="right"
                          sx={{ 
                            backgroundColor: 'rgba(26, 37, 47, 0.95)', 
                            color: '#FFD700',
                            fontWeight: 'bold',
                            borderBottom: '2px solid rgba(255, 215, 0, 0.5)'
                          }}
                        >
                          Participantes
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {participantsByProvince.length > 0 ? (
                        participantsByProvince.map((item, index) => (
                          <TableRow 
                            key={index}
                            sx={{ 
                              '&:nth-of-type(odd)': { 
                                backgroundColor: 'rgba(26, 37, 47, 0.4)',
                              },
                              '&:hover': {
                                backgroundColor: 'rgba(255, 215, 0, 0.1)',
                              }
                            }}
                          >
                            <TableCell sx={{ color: '#ECF0F1', borderBottom: '1px solid rgba(255, 215, 0, 0.1)' }}>
                              {item.region}
                            </TableCell>
                            <TableCell 
                              align="right" 
                              sx={{ 
                                color: '#ECF0F1', 
                                fontWeight: 'bold',
                                borderBottom: '1px solid rgba(255, 215, 0, 0.1)' 
                              }}
                            >
                              {item.count}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ textAlign: 'center', color: '#ECF0F1', py: 3 }}>
                            No hay datos disponibles
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            </Grid>
          </>
        )}
      </Grid>
      
      {/* Help note */}
      <Paper 
        sx={{ 
          mt: 4, 
          p: 2.5, 
          backgroundColor: 'rgba(255, 215, 0, 0.05)', 
          border: '1px solid rgba(255, 215, 0, 0.2)',
          borderRadius: '10px',
          borderLeft: '4px solid #FFD700'
        }}
      >
        <Typography variant="body2" sx={{ color: '#ECF0F1' }}>
          <strong style={{ color: '#FFD700' }}>Nota:</strong> Al cargar el fichero, se popularán las tablas relativas a participantes e inscripciones.
          Estos datos se usarán en los siguientes pasos y algunos de ellos podrán ser editados por
          la organización. Se puede dar un mensaje de carga completa y unos datos resumen antes de
          pasar al siguiente paso.
        </Typography>
      </Paper>
    </div>
  );
}

export default RegistrationDataForm;