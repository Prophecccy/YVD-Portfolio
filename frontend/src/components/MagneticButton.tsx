import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { isLowPowerDevice } from '../utils/deviceTier';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const MagneticButton = ({ children, className = '', onClick }: MagneticButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || isLowPowerDevice() || !ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.3, y: middleY * 0.3 }); // 0.3 controls the magnet strength
  };

  const reset = () => {
    setPosition((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
  };

  return (
    <motion.button
      ref={ref}
      onPointerMove={handleMouse}
      onPointerLeave={reset}
      animate={{ x: position.x, y: position.y }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={`magnetic-btn ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
};

export default MagneticButton;
