// we can find slider code from online
"use client";
import Image from "next/image";
import React, { useState } from "react";

interface CarouselProps {
  slides: { id: number; imageUrl: string; title: string }[];
}

export default function Carousel({ slides }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = React.useRef<HTMLDivElement>(null);

  function scrollCarousel(direction: number) {
    const carousel = carouselRef.current;
    const totalSlides = carousel?.children.length || 0;
    setCurrentIndex(
      (prevIndex) => (prevIndex + direction + totalSlides) % totalSlides,
    );
    if (carousel) {
      carousel.style.transform = `translateX(-${currentIndex * 100}%)`;
    }
  }
  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <div className="overflow-hidden relative rounded-lg">
        <div
          className="flex transition-transform duration-500 ease-in-out transform"
          id="carousel"
          ref={carouselRef}
        >
          {slides.map((slide) => (
            <div className="min-w-full" key={slide.id}>
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                width={500}
                height={700}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        className="absolute top-1/2 left-0 transform -translate-y-1/2 p-3 bg-gray-700 bg-opacity-50 rounded-full text-white hover:bg-opacity-75 focus:outline-none"
        onClick={() => scrollCarousel(-1)}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          ></path>
        </svg>
      </button>
      <button
        className="absolute top-1/2 right-0 transform -translate-y-1/2 p-3 bg-gray-700 bg-opacity-50 rounded-full text-white hover:bg-opacity-75 focus:outline-none"
        onClick={() => scrollCarousel(1)}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5l7 7-7 7"
          ></path>
        </svg>
      </button>
    </div>
  );
}
