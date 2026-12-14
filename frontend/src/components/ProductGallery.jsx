import { useState, useEffect } from "react";
import {
  Smartphone,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  X
} from "lucide-react";

const galleryFiles = import.meta.glob(
  "/public/images/products/*/*.webp",
  { eager: true, query: "?url", import: "default" }
);

const views = [
  { file: "front", label: "Front View" },
  { file: "back", label: "Back View" },
  { file: "side", label: "Side View" },
  { file: "camera", label: "Camera View" }
];

export default function ProductGallery({ product, discount }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState([]);

  const primaryImage = {
    label: "Product Image",
    url: product.image || `/images/phone-${product.id}.webp`
  };

  const additionalImages = views
    .map(view => ({
      ...view,
      url: `/images/products/phone-${product.id}/${view.file}.webp`
    }))
    .filter(image => galleryFiles[`/public${image.url}`]);

  const images = [primaryImage, ...additionalImages]
    .filter((image, index, items) =>
      items.findIndex(item => item.url === image.url) === index
    )
    .filter(image => !failed.includes(image.url));

  const current = images[active] || images[0];

  function previous() {
    if (images.length < 2) return;

    setActive(index =>
      (index - 1 + images.length) % images.length
    );
  }

  function next() {
    if (images.length < 2) return;

    setActive(index =>
      (index + 1) % images.length
    );
  }

  function handleError(url) {
    setFailed(items =>
      items.includes(url) ? items : [...items, url]
    );

    setActive(0);
    setZoom(false);
  }

  useEffect(() => {
    if (!zoom) return;

    function handleKey(event) {
      if (event.key === "Escape") {
        setZoom(false);
      }

      if (event.key === "ArrowRight" && images.length > 1) {
        setActive(index =>
          (index + 1) % images.length
        );
      }

      if (event.key === "ArrowLeft" && images.length > 1) {
        setActive(index =>
          (index - 1 + images.length) % images.length
        );
      }
    }

    window.addEventListener("keydown", handleKey);

    return () =>
      window.removeEventListener("keydown", handleKey);

  }, [zoom, images.length]);

  return (
    <section className="product-gallery">

      <div className="gallery-main">

        <span className="discount-badge">
          {discount}% OFF
        </span>

        {current ? (
          <>
            <img
              key={current.url}
              src={current.url}
              alt={`${product.name} - ${current.label}`}
              onError={() => handleError(current.url)}
            />

            <button
              type="button"
              className="gallery-zoom"
              aria-label="Zoom product image"
              onClick={() => setZoom(true)}
            >
              <ZoomIn size={22} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-arrow gallery-prev"
                  aria-label="Previous image"
                  onClick={previous}
                >
                  <ChevronLeft />
                </button>

                <button
                  type="button"
                  className="gallery-arrow gallery-next"
                  aria-label="Next image"
                  onClick={next}
                >
                  <ChevronRight />
                </button>
              </>
            )}

            <span className="gallery-counter">
              {images.indexOf(current) + 1} / {images.length}
            </span>
          </>
        ) : (
          <div className="gallery-placeholder">
            <Smartphone size={150} strokeWidth={1} />
            <h3>{product.name}</h3>
            <p>Product photos coming soon</p>
          </div>
        )}

      </div>

      {images.length > 1 && (
        <div className="gallery-thumbnails">
          {images.map((image, index) => (
            <button
              type="button"
              key={image.url}
              className={`gallery-thumbnail ${
                current?.url === image.url ? "selected" : ""
              }`}
              aria-label={image.label}
              aria-pressed={current?.url === image.url}
              onClick={() => setActive(index)}
            >
              <img
                src={image.url}
                alt={image.label}
                onError={() => handleError(image.url)}
              />

              <span>{image.label}</span>
            </button>
          ))}
        </div>
      )}

      <p className="gallery-disclaimer">
        Representative product images. Actual device
        condition may vary. Demonstration only.
      </p>

      {zoom && current && (
        <div
          className="gallery-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image"
          onClick={() => setZoom(false)}
        >

          <button
            type="button"
            className="gallery-close"
            aria-label="Close enlarged image"
            autoFocus
            onClick={() => setZoom(false)}
          >
            <X size={28} />
          </button>

          <div
            className="gallery-modal-content"
            onClick={event => event.stopPropagation()}
          >
            <img
              src={current.url}
              alt={`${product.name} - ${current.label}`}
              onError={() => handleError(current.url)}
            />

            <p>{product.name} - {current.label}</p>

            {images.length > 1 && (
              <div className="gallery-modal-controls">

                <button type="button" onClick={previous}>
                  <ChevronLeft /> Previous
                </button>

                <span>
                  {images.indexOf(current) + 1} / {images.length}
                </span>

                <button type="button" onClick={next}>
                  Next <ChevronRight />
                </button>

              </div>
            )}

          </div>
        </div>
      )}

    </section>
  );
}
