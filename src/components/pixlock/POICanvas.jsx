import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin } from 'lucide-react';

export default function POICanvas({ imageUrl, imageLabel, poi, onPoiSet }) {
  const containerRef = useRef(null);
  const [hoverPos, setHoverPos] = useState(null);

  const handleClick = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onPoiSet({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
    e.stopPropagation();
  };

  const handleMouseMove = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverPos({ x, y });
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="font-nunito font-700 text-lg text-foreground">{imageLabel}</h3>
        <p className="text-sm text-muted-foreground font-inter">Click anywhere on the image to set your secret point</p>
      </div>

      <div
        ref={containerRef}
        className="relative rounded-2xl overflow-hidden cursor-crosshair select-none shadow-xl"
        style={{ aspectRatio: '4/3' }}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverPos(null)}
      >
        <img src={imageUrl} alt={imageLabel} className="w-full h-full object-cover pointer-events-none" />

        {hoverPos && !poi && (
          <div
            className="absolute pointer-events-none w-8 h-8 rounded-full border-2 border-white/70 -translate-x-1/2 -translate-y-1/2 opacity-70"
            style={{ left: `${hoverPos.x}%`, top: `${hoverPos.y}%` }}
          />
        )}

        <AnimatePresence>
          {poi && (
            <div
              className="absolute pointer-events-none"
              style={{ left: `${poi.x}%`, top: `${poi.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="w-5 h-5 rounded-full bg-primary border-2 border-white shadow-lg shadow-primary/50"
              />
            </div>
          )}
        </AnimatePresence>

        {!poi && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-2">
              <p className="text-white text-sm font-inter font-semibold flex items-center gap-2">
                <MapPin size={14} /> Tap to place your secret point
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}