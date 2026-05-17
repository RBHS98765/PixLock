import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin } from 'lucide-react';

export default function POIVerifyCanvas({ imageUrl, imageLabel, clickedPoi, onPoiClick }) {
  const containerRef = useRef(null);
  const [hoverPos, setHoverPos] = useState(null);

  const handleClick = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onPoiClick({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
  };

  const handleMouseMove = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverPos({ x, y });
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-foreground font-inter">{imageLabel}</p>
        <p className="text-xs text-muted-foreground font-inter">Click your secret point on this image</p>
      </div>

      <div
        ref={containerRef}
        className="relative rounded-xl overflow-hidden cursor-crosshair select-none shadow-md"
        style={{ aspectRatio: '4/3' }}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverPos(null)}
      >
        <img src={imageUrl} alt={imageLabel} className="w-full h-full object-cover pointer-events-none" />

        {hoverPos && !clickedPoi && (
          <div
            className="absolute pointer-events-none w-7 h-7 rounded-full border-2 border-white/70 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${hoverPos.x}%`, top: `${hoverPos.y}%` }}
          />
        )}

        <AnimatePresence>
          {clickedPoi && (
            <div
              className="absolute pointer-events-none"
              style={{ left: `${clickedPoi.x}%`, top: `${clickedPoi.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-4 h-4 rounded-full bg-primary border-2 border-white shadow-lg shadow-primary/50"
              />
            </div>
          )}
        </AnimatePresence>

        {!clickedPoi && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
              <p className="text-white text-xs font-inter flex items-center gap-1">
                <MapPin size={11} /> Click your point
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}