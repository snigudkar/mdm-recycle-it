import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function PointsAnimation({ points }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            y: 0,
            transition: {
              type: "spring",
              stiffness: 260,
              damping: 20
            }
          }}
          exit={{ 
            opacity: 0, 
            scale: 1.5, 
            y: -100,
            transition: { duration: 0.8 }
          }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
        >
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-3xl px-8 py-6 shadow-2xl border-4 border-yellow-300">
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 0.5,
                repeat: Infinity,
                repeatDelay: 1
              }}
              className="flex items-center gap-3"
            >
              <Sparkles className="w-8 h-8" />
              <div>
                <div className="text-4xl font-black">+{points}</div>
                <div className="text-sm font-semibold text-yellow-100">Points!</div>
              </div>
            </motion.div>
          </div>
          
          {/* Confetti particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 0,
                x: Math.cos(i * Math.PI / 4) * 100,
                y: Math.sin(i * Math.PI / 4) * 100,
              }}
              transition={{ 
                duration: 1,
                delay: 0.2,
                ease: "easeOut"
              }}
              className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full"
              style={{
                backgroundColor: ['#fbbf24', '#f59e0b', '#10b981', '#3b82f6'][i % 4]
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}