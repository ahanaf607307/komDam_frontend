"use client";

import React, { useState } from "react";
import { BACKEND_URL } from "../../../utils/axios";

interface ProductImage {
  url: string;
}

interface ProductGalleryProps {
  images: ProductImage[];
  activeImageIndex: number;
  setActiveImageIndex: (index: number) => void;
  productName: string;
}

export default function ProductGallery({
  images,
  activeImageIndex,
  setActiveImageIndex,
  productName
}: ProductGalleryProps) {
  const currentImage = images[activeImageIndex]?.url;
  const imageUrl = currentImage ? (currentImage.startsWith("http") ? currentImage : `${BACKEND_URL}${currentImage}`) : "";

  const [showZoom, setShowZoom] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
  const [bgPos, setBgPos] = useState("0% 0%");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    // Lens dimensions
    const LENS_SIZE = 160;

    // Constrain lens inside container bounds
    let lensX = x - LENS_SIZE / 2;
    let lensY = y - LENS_SIZE / 2;

    if (lensX < 0) lensX = 0;
    if (lensY < 0) lensY = 0;
    if (lensX > width - LENS_SIZE) lensX = width - LENS_SIZE;
    if (lensY > height - LENS_SIZE) lensY = height - LENS_SIZE;

    setLensPos({ x: lensX, y: lensY });

    // Calculate background position percentage
    const pctX = (lensX / (width - LENS_SIZE)) * 100;
    const pctY = (lensY / (height - LENS_SIZE)) * 100;
    setBgPos(`${pctX}% ${pctY}%`);
  };

  return (
    <div className="flex flex-col gap-4 text-left relative">
      {/* Main Image Container */}
      <div
        className="h-96 w-full glass rounded-xl border border-border-color overflow-hidden flex items-center justify-center p-4 relative cursor-zoom-in"
        onMouseEnter={() => setShowZoom(true)}
        onMouseLeave={() => setShowZoom(false)}
        onMouseMove={handleMouseMove}
      >
        {imageUrl && (
          <img
            src={imageUrl}
            alt={productName}
            className="max-h-full max-w-full object-contain rounded select-none pointer-events-none"
          />
        )}

        {/* Magnifying glass selector overlay */}
        {showZoom && imageUrl && (
          <div
            className="absolute border border-accent-secondary/50 bg-accent-secondary/5 pointer-events-none rounded-lg z-20 shadow-[0_0_15px_rgba(0,0,0,0.15)]"
            style={{
              left: `${lensPos.x}px`,
              top: `${lensPos.y}px`,
              width: "160px",
              height: "160px",
              backdropFilter: "blur(0.5px)",
              boxShadow: "inset 0 0 10px rgba(255,255,255,0.1)",
            }}
          />
        )}
      </div>

      {/* Magnified zoom panel overlay */}
      {showZoom && imageUrl && (
        <div
          className="absolute left-[104%] top-0 h-96 w-full z-50 rounded-xl border border-border-color bg-bg-secondary shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden pointer-events-none hidden md:block"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: bgPos,
            backgroundSize: "280%", // 2.8x zoom factor
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
      
      {/* Gallery thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((img: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`w-20 h-20 glass border rounded-lg p-1.5 flex items-center justify-center overflow-hidden transition-all ${
                activeImageIndex === idx ? "border-accent-primary ring-1 ring-accent-primary/20" : "border-border-color hover:border-text-secondary"
              }`}
            >
              <img
                src={img.url.startsWith("http") ? img.url : `${BACKEND_URL}${img.url}`}
                alt="thumbnail"
                className="max-h-full max-w-full object-contain rounded"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
