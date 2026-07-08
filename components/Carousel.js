'use client';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function Carousel({ children, autoPlay = true, interval = 4500, className = '' }) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const trackRef = useRef(null);
  const hoverRef = useRef(false);
  const dragRef = useRef(null);

  const goTo = useCallback(
    (i) => setIndex(((i % slides.length) + slides.length) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    gsap.to(trackRef.current, { xPercent: -100 * index, duration: 0.7, ease: 'power3.inOut' });
  }, [index]);

  useEffect(() => {
    if (!autoPlay || slides.length <= 1) return;
    const id = setInterval(() => {
      if (!hoverRef.current) goTo(index + 1);
    }, interval);
    return () => clearInterval(id);
  }, [index, autoPlay, interval, goTo, slides.length]);

  function onPointerDown(e) {
    dragRef.current = { startX: e.clientX, dx: 0 };
  }
  function onPointerMove(e) {
    if (!dragRef.current || !trackRef.current) return;
    dragRef.current.dx = e.clientX - dragRef.current.startX;
    const width = trackRef.current.offsetWidth || 1;
    gsap.set(trackRef.current, { xPercent: -100 * index + (dragRef.current.dx / width) * 100 });
  }
  function onPointerUp() {
    if (!dragRef.current) return;
    const { dx } = dragRef.current;
    dragRef.current = null;
    if (Math.abs(dx) > 60) goTo(index + (dx < 0 ? 1 : -1));
    else gsap.to(trackRef.current, { xPercent: -100 * index, duration: 0.4, ease: 'power2.out' });
  }

  return (
    <div
      className={`carousel ${className}`}
      onMouseEnter={() => (hoverRef.current = true)}
      onMouseLeave={() => (hoverRef.current = false)}
    >
      <div
        className="carousel-track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {slides.map((slide, i) => (
          <div className="carousel-slide" key={i}>
            {slide}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button type="button" className="carousel-arrow prev" onClick={() => goTo(index - 1)} aria-label="Previous slide">
            ‹
          </button>
          <button type="button" className="carousel-arrow next" onClick={() => goTo(index + 1)} aria-label="Next slide">
            ›
          </button>
          <div className="carousel-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`carousel-dot ${i === index ? 'active' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
