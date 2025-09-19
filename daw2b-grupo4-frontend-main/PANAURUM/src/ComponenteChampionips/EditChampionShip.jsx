import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BasicFormulario from '../ComponentesFormulario/BasicForm';

const EditChampionship = () => {
  const { id } = useParams(); // Obtener el ID de la URL
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    numClaims: '',
    heatDuration: '',
    penalty: '',
  });

  useEffect(() => {
    if (id) {
      fetch(`http://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${id}`)
        .then((response) => response.json())
        .then((data) => {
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
        })
        .catch((error) => console.error('Error al obtener campeonato:', error));
    }
  }, [id]);

  const handleChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const dataToSend = {
      nombre: formData.name,
      logo: formData.logo,
      descripcion: formData.description,
      fecha_inicio: `${formData.startDate}T${formData.startTime}`,
      fecha_fin: `${formData.endDate}T${formData.endTime}`,
      cajones: formData.numClaims,
      duracion_heat_minutos: formData.heatDuration,
      penalizacion_pepita_no_encontrada: formData.penalty,
      activo: true,
    };

    try {
      const response = await fetch(`https://daw2b4.iesmontenaranco.com:8000/api/campeonatos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      console.log('Campeonato actualizado');
      navigate('/mis-campeonatos'); // Redirigir después de actualizar
    } catch (error) {
      console.error('Error al actualizar el campeonato:', error);
    }
  };

  return (
    <div>
      <h1>Editar Campeonato</h1>
      <BasicFormulario formData={formData} handleChange={handleChange} handleSubmit={handleSubmit} />
      <button onClick={() => navigate('/mis-campeonatos')}>Cancelar</button>
    </div>
  );
};

export default EditChampionship;
