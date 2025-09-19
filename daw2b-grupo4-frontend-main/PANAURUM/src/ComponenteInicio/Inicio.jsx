import { useState, useEffect } from 'react'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import fotoDefault from '../assets/koemam.jpg';
import app from '../assets/app.png';
import appStore from '../assets/app-store.png';
import './Inicio.css';
import comp1 from '../assets/competicion.jpg';
import comp2 from '../assets/navelgasComunidad.png';
import trad1 from '../assets/tradicion.webp';
import trad2 from '../assets/tradicion2.jpg';
import hist1 from '../assets/NavelgasFondo.png';
import hist2 from '../assets/navelgasFondo3.jpg';
import com1 from '../assets/navelgasOroFondo.png';
import com2  from '../assets/navelgasFonfo2.jpg';
import heroImage from '../assets/navelgas.jpg';

const Inicio = () => {
    const settings = {
        dots: false,
        infinite: true,
        speed: 1000,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        pauseOnHover: false,
        arrows: false,
        draggable: false,
        swipe: false,
        fade: true 
    };

    const [days, setDays] = useState('00');
    const [hours, setHours] = useState('00');
    const [minutes, setMinutes] = useState('00');
    const [seconds, setSeconds] = useState('00');
    useEffect(() => {
        const fetchCampeonatoId = async () => {
            try {
                // URL de la API que proporciona el idCampeonato
                const apiUrl = 'https://daw2b4.iesmontenaranco.com:8000/api/campeonatoActivo';
                
                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error('Error en la respuesta de la API: ' + response.status);
                }
                
                const data = await response.json();
                
                // Guardar el idCampeonato en localStorage
                localStorage.setItem('campeonatoId', data.id);
                console.log('idCampeonato guardado en localStorage:', data.id);
            } catch (error) {
                console.error('Error al obtener el idCampeonato:', error);
            }
        };
        
        // Ejecutar la función al cargar el componente
        fetchCampeonatoId();
    }, []);

    useEffect(() => {
        const targetDate = new Date('2025-10-03T00:00:00');
        
        const interval = setInterval(() => {
            const now = new Date();
            const difference = targetDate - now;

            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);

            setDays(days.toString().padStart(2, '0'));
            setHours(hours.toString().padStart(2, '0'));
            setMinutes(minutes.toString().padStart(2, '0'));
            setSeconds(seconds.toString().padStart(2, '0'));

            if (difference < 0) {
                clearInterval(interval);
                // Manejar finalización
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {
        // Comprobar si el popup debe mostrarse usando localStorage
        const checkPopupStatus = () => {
            const lastShown = localStorage.getItem('appPopupLastShown');
            const now = new Date().getTime();
            
            // Si nunca se ha mostrado o han pasado más de 7 días desde la última vez
            if (!lastShown || (now - parseInt(lastShown)) > 7 * 24 * 60 * 60 * 1000) {
                setTimeout(() => {
                    setShowPopup(true);
                    // Guardar la marca de tiempo actual
                    localStorage.setItem('appPopupLastShown', now.toString());
                }, 3000);
            }
        };
        
        checkPopupStatus();
    }, []);

    const closePopup = () => {
        setShowPopup(false);
    };

    useEffect(() => {
        if (showPopup) {
            document.body.classList.add('popup-open');
        } else {
            document.body.classList.remove('popup-open');
        }
    }, [showPopup]);


    return (
        <>
        {showPopup && (
                <div className="popup-overlay" onClick={closePopup}>
                    <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                        <button className="close-popup" onClick={closePopup}>&times;</button>
                        <div className="download-popup">
                            <div className="app-info"> 
                                <h2>¡No te pierdas nada!</h2>                        
                                <p>Descarga nuestra App para vivir la mejor experiencia del campeonato</p>
                            </div>
                            <div className="app-buttons">
                                <a href="https://play.google.com/store" target="_blank" rel="noopener noreferrer">
                                    <img src={app} alt="Google Play" className="store-icon" />
                                </a>
                                <a href="https://www.apple.com/app-store/" target="_blank" rel="noopener noreferrer">
                                    <img src={appStore} alt="App Store" className="store-icon" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Sección inicial con imagen de fondo */}
            <div className="hero-section">
                <div className="hero-image"></div>
                <h1 className="hero-title">Explora el arte del bateo en el corazón de Navelgas</h1>
                <div className="countdown-container">
                <div className="countdown-intro">Próximo campeonato en:</div>
                <div className="countdown-grid">
                    <div className="time-unit">
                        <span className="time-number">{days}</span>
                        <span className="time-label">Días</span>
                    </div>
                    <div className="time-unit">
                        <span className="time-number">{hours}</span>
                        <span className="time-label">Horas</span>
                    </div>
                    <div className="time-unit">
                        <span className="time-number">{minutes}</span>
                        <span className="time-label">Minutos</span>
                    </div>
                    <div className="time-unit">
                        <span className="time-number">{seconds}</span>
                        <span className="time-label">Segundos</span>
                    </div>
                </div>
            </div>
            </div>

            {/* Sección de Galería de Fotos y Mapa */}
            <div className="content-section">
            {/* Sección de Carruseles y Mapa */}
                <div className="grid-layout">
                    {/* Cuatro carruseles en grid 2x2 */}
                    <div className="carousel-grid">
                        <div className="carousel-card styled-card">
                            <h3 className="carousel-subtitle">Tradición</h3>
                            <Slider {...settings}>
                                <div className="carousel-item">
                                <img src={trad1} alt="Navelgas 1" className="carousel-image" />
                                </div>
                                <div className="carousel-item">
                                <img src={trad2} alt="Navelgas 1" className="carousel-image" />
                                </div>
                                <div className="carousel-item">
                                <img src={fotoDefault} alt="Navelgas 1" className="carousel-image" />
                                </div>
                            </Slider>
                        </div>
                        <div className="carousel-card styled-card">
                            <h3 className="carousel-subtitle">Competición</h3>
                            <Slider {...settings}>
                                <div className="carousel-item">
                                    <img src={comp1}  alt="Navelgas 1" className="carousel-image" />
                                </div>
                                <div className="carousel-item">
                                    <img src={comp2}  alt="Navelgas 1" className="carousel-image" />
                                </div>
                            </Slider>
                        </div>
                        <div className="carousel-card styled-card">
                            <h3 className="carousel-subtitle">Historia</h3>
                            <Slider {...settings}>
                                <div className="carousel-item">
                                    <img src={hist1}  alt="Navelgas 1" className="carousel-image" />
                                </div>
                                <div className="carousel-item">
                                    <img src={hist2}  alt="Navelgas 1" className="carousel-image" />
                                </div>
                            </Slider>
                        </div> 
                        <div className="carousel-card styled-card">
                            <h3 className="carousel-subtitle">Comunidad</h3>
                            <Slider {...settings}>
                            <div className="carousel-item">
                                <img src={com1}  alt="Navelgas 1" className="carousel-image" />
                            </div>
                            <div className="carousel-item">
                                <img src={com2}  alt="Navelgas 1" className="carousel-image" />
                            </div> 
                            </Slider>
                        </div>
                    </div>
                    
                    <div className="map-container styled-card">
                        <div className="map-wrapper">
                            <iframe
                                className="golden-frame"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.8354345094856!2d-122.41941518468122!3d37.77492977975814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80858064fb3c1873%3A0x5d8a4e32f6cdee9d!2sNavelgas!5e0!3m2!1sen!2ses!4v1614225245825!5m2!1sen!2ses"
                                allowFullScreen=""
                                loading="lazy"
                            ></iframe>  
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Inicio;











