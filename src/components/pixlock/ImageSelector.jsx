import { motion } from 'framer-motion';

export default function ImageSelector({ images, selectedIds, onToggle, maxSelect = 3 }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {images.map((img, idx) => {
        const isSelected = selectedIds.includes(img.id);
        const isDisabled = !isSelected && selectedIds.length >= maxSelect;
        const selectionOrder = isSelected ? selectedIds.indexOf(img.id) + 1 : null;

        return (
          <motion.button
            key={img.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.03 }}
            whileHover={!isDisabled ? { scale: 1.04, y: -2 } : {}}
            whileTap={!isDisabled ? { scale: 0.96 } : {}}
            onClick={() => !isDisabled && onToggle(img.id)}
            disabled={isDisabled}
            className={`relative rounded-2xl overflow-hidden aspect-square cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring
              ${isSelected
                ? 'ring-2 ring-primary ring-offset-2 ring-offset-background shadow-lg shadow-primary/20'
                : isDisabled
                  ? 'opacity-35 cursor-not-allowed grayscale'
                  : 'hover:shadow-md hover:ring-2 hover:ring-border ring-2 ring-transparent'
              }
            `}
          >
            <img
              src={img.url}
              alt={img.label}
              className={`w-full h-full object-cover transition-transform duration-300 ${isSelected ? 'scale-105' : ''}`}
            />

            {/* Dark overlay base for text readability */}
            <div className={`absolute inset-0 transition-all duration-200 ${isSelected ? 'bg-primary/25' : 'bg-black/10 hover:bg-black/5'}`} />

            {/* Label always visible */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent py-2 px-2.5">
              <p className="text-white text-xs font-inter font-semibold leading-tight">{img.label}</p>
            </div>

            {/* Selection order badge */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-md"
              >
                <span className="text-white text-xs font-bold font-inter">{selectionOrder}</span>
              </motion.div>
            )}

            {/* Check ring pulse on selection */}
            {isSelected && (
              <motion.div
                initial={{ opacity: 0.6, scale: 0.8 }}
                animate={{ opacity: 0, scale: 1.3 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 rounded-2xl ring-4 ring-primary pointer-events-none"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}