"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const portraits = [
  { src: "/images/corte-fade.webp", alt: "Cliente Charles Barber com corte fade e óculos escuros", position: "center 30%" },
  { src: "/images/corte-waves.webp", alt: "Corte waves com desenho e degradê, visto de cima", position: "center 38%" },
  { src: "/images/corte-desenho.webp", alt: "Corte com desenho e degradê, visto de lado", position: "center 35%" },
];

export default function HeroSlider() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % portraits.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div aria-label="Galeria de cortes" aria-roledescription="carrossel" className="hero-art" role="region">
      {portraits.map((portrait, index) => (
        <div
          aria-hidden={index !== activeSlide}
          aria-label={`${index + 1} de ${portraits.length}`}
          className={`hero-slide${index === activeSlide ? " is-active" : ""}`}
          key={portrait.src}
          role="group"
        >
          <Image
            alt={portrait.alt}
            className="hero-slide-image"
            fill
            priority={index === 0}
            sizes="(max-width: 680px) 90vw, (max-width: 900px) 45vw, 42vw"
            src={portrait.src}
            style={{ objectPosition: portrait.position }}
          />
        </div>
      ))}
      <div aria-hidden="true" className="slider-count">
        {String(activeSlide + 1).padStart(2, "0")} / {String(portraits.length).padStart(2, "0")}
      </div>
    </div>
  );
}
