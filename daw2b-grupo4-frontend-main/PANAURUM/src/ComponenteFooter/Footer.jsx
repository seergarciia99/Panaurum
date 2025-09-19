import './Footer.css';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram } from '@fortawesome/free-brands-svg-icons';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-section about">
          <h5>{t('Sobre Nosotros')}</h5>
          <p>
            Panaurum es la mejor plataforma para gestionar campeonatos deportivos.
            Conéctate con jugadores, crea campeonatos y sigue tu progreso en tiempo real.
          </p>
        </div>
        <div className="footer-section links">
          <h5>{t('Enlaces Útiles')}</h5>
          <ul>
            <li><a href="/faq">{t('Preguntas Frecuentes')}</a></li>
            <li><a href="/campeonatos">{t('Campeonatos')}</a></li>
            <li><a href="/reglas">{t('Reglas')}</a></li>
            <li><a href="/soporte">{t('Soporte')}</a></li>
          </ul>
        </div>
        <div className="footer-section social">
          <h5>{t('Síguenos')}</h5>
          <div className="social-icons">
            <a href="https://www.facebook.com/NavelgasOro/"><FontAwesomeIcon icon={faFacebook} /></a>
            <a href="https://www.instagram.com/navelgasoro/"><FontAwesomeIcon icon={faInstagram} /></a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2025 Panaurum. {t('Todos los derechos reservados')}.</p>
      </div>
    </footer>
  );
};

export default Footer;




