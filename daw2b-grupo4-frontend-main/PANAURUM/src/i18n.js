import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "Mis Campeonatos": "My Championships",
      "Crear Campeonato": "Create Championship",
      "Modificar Torneo": "Modify Tournament",
      "Idioma": "Language",
      "Perfil": "Profile",
      "Buscar": "Search",
      "Ver Perfil": "View Profile",
      "Cerrar Sesión": "Logout",
      "Iniciar Sesión": "Login",
      "Sobre Nosotros": "About Us",
      "Enlaces Útiles": "Useful Links",
      "Preguntas Frecuentes": "FAQ",
      "Torneos": "Tournaments",
      "Reglas": "Rules",
      "Soporte": "Support",
      "Horario de Atención": "Opening Hours",
      "Lunes - Viernes": "Monday - Friday",
      "Sábado": "Saturday",
      "Domingo": "Sunday",
      "Cerrado": "Closed",
      "Síguenos": "Follow Us",
      "Todos los derechos reservados": "All rights reserved",
      "Ver Todos": "View All",
      "Total de participantes": "Total Participants",
      "No hay participantes registrados por país todavía.": "No participants registered by country yet.",
      "No hay participantes registrados por región todavía.": "No participants registered by region yet.",
      "Next": "Next",
      "Back": "Back",
      "Paso desconocido": "Unknown Step",
      "Datos a enviar": "Data to be sent",
      "Datos actualizados exitosamente": "Data updated successfully",
      "Datos insertados exitosamente": "Data inserted successfully",
      "Comprobando si el campeonato existe...": "Checking if the championship exists...",
      "El campeonato no existe": "The championship does not exist",
      "Error al comprobar el campeonato": "Error checking championship",
      "Avanzando al siguiente paso": "Advancing to the next step",
      "Creando un nuevo campeonato...": "Creating a new championship...",
      "Actualizando campeonato existente...": "Updating existing championship...",
      "Galeria": "Galery",
    }
  },
  es: {
    translation: {
      "Mis Campeonatos": "Mis Campeonatos",
      "Crear Campeonato": "Crear Campeonato",
      "Modificar Torneo": "Modificar Torneo",
      "Idioma": "Idioma",
      "Perfil": "Perfil",
      "Buscar": "Buscar",
      "Ver Perfil": "Ver Perfil",
      "Cerrar Sesión": "Cerrar Sesión",
      "Iniciar Sesión": "Iniciar Sesión",
      "Sobre Nosotros": "Sobre Nosotros",
      "Enlaces Útiles": "Enlaces Útiles",
      "Preguntas Frecuentes": "Preguntas Frecuentes",
      "Torneos": "Torneos",
      "Reglas": "Reglas",
      "Soporte": "Soporte",
      "Horario de Atención": "Horario de Atención",
      "Lunes - Viernes": "Lunes - Viernes",
      "Sábado": "Sábado",
      "Domingo": "Domingo",
      "Cerrado": "Cerrado",
      "Síguenos": "Síguenos",
      "Todos los derechos reservados": "Todos los derechos reservados",
      "Ver Todos": "Ver Todos",
      "Total de participantes": "Total de participantes",
      "No hay participantes registrados por país todavía.": "No hay participantes registrados por país todavía.",
      "No hay participantes registrados por región todavía.": "No hay participantes registrados por región todavía.",
      "Next": "Siguiente",
      "Back": "Atrás",
      "Paso desconocido": "Paso desconocido",
      "Datos a enviar": "Datos a enviar",
      "Datos actualizados exitosamente": "Datos actualizados exitosamente",
      "Datos insertados exitosamente": "Datos insertados exitosamente",
      "Comprobando si el campeonato existe...": "Comprobando si el campeonato existe...",
      "El campeonato no existe": "El campeonato no existe",
      "Error al comprobar el campeonato": "Error al comprobar el campeonato",
      "Avanzando al siguiente paso": "Avanzando al siguiente paso",
      "Creando un nuevo campeonato...": "Creando un nuevo campeonato...",
      "Actualizando campeonato existente...": "Actualizando campeonato existente...",
      "Galeria": "Galeria",
    }
  }
};


i18n.use(initReactI18next).init({
  resources,
  lng: 'es', // Ajusta el idioma predeterminado según tus necesidades
  interpolation: {
    escapeValue: false // React ya escapa por defecto las variables
  }
});

export default i18n;

