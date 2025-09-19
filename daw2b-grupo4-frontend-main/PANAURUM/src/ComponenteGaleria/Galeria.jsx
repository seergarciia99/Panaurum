import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./Galeria.css"; 

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://daw2b4.iesmontenaranco.com:8000/api/imagenes");
      if (!response.ok) throw new Error("Error al obtener las imágenes");
      const filenames = await response.json();

      const formattedImages = filenames.map((filename, index) => {
        const sizeOptions = [1, 1, 2, 2, 3]; 
        const randomRowSize = sizeOptions[Math.floor(Math.random() * sizeOptions.length)];
        const randomColSize = sizeOptions[Math.floor(Math.random() * sizeOptions.length)];

        return {
          id: index,
          url: `https://daw2b4.iesmontenaranco.com:8000/api/imagenes/${filename}`,
          fullUrl: `https://daw2b4.iesmontenaranco.com:8000/api/imagenes/${filename}`,
          nombre: filename,
          gridRowSpan: randomRowSize,
          gridColSpan: randomColSize,
        };
      });

      setImages(formattedImages);
      setError(null);
    } catch (err) {
      setError("Error al cargar las imágenes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const openImage = (image) => {
    setSelectedImage(image);
  };

  const closeImage = () => {
    setSelectedImage(null);
  };

  const nextImage = () => {
    if (!selectedImage) return;
    const currentIndex = images.findIndex((img) => img.id === selectedImage.id);
    if (currentIndex < images.length - 1) {
      setSelectedImage(images[currentIndex + 1]);
    }
  };

  const prevImage = () => {
    if (!selectedImage) return;
    const currentIndex = images.findIndex((img) => img.id === selectedImage.id);
    if (currentIndex > 0) {
      setSelectedImage(images[currentIndex - 1]);
    }
  };

  return (
    <div className="galeria-container">
      {loading && <div className="cargando">Cargando imágenes...</div>}
      {error && <div className="error">{error}</div>}

      <div className="grid-galeria">
        {images.map((image) => (
          <div
            key={image.id}
            className="contenedor-imagen"
            style={{
              gridColumnEnd: `span ${image.gridColSpan}`,
              gridRowEnd: `span ${image.gridRowSpan}`,
            }}
          >
            <img
              src={image.url}
              alt={image.nombre}
              className="imagen-galeria"
              onClick={() => openImage(image)}
            />
          </div>
        ))}
      </div>

      {selectedImage && (
        <div className="modal-galeria" onClick={closeImage}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            disabled={images[0].id === selectedImage.id}
            className="boton-navegacion izquierda"
          >
            <ChevronLeft size={36} className="icono-navegacion" />
          </button>

          <img
            src={selectedImage.fullUrl}
            alt={selectedImage.nombre}
            className="imagen-modal"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            disabled={images[images.length - 1].id === selectedImage.id}
            className="boton-navegacion derecha"
          >
            <ChevronRight size={36} className="icono-navegacion" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Gallery;
