import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { useRef } from "react";

const GlowCard = ({
  children,
  className = "",
  glowColor = "rgba(99,231,255,0.15)",
  borderColor = "rgba(99,231,255,0.3)",
  intensity = 1,
}) => {
  const ref = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5 * intensity, -5 * intensity]), {
    stiffness: 200, damping: 30,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5 * intensity, 5 * intensity]), {
    stiffness: 200, damping: 30,
  });

  const glowX = useTransform(mouseX, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(mouseY, [-0.5, 0.5], ["0%", "100%"]);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={"relative overflow-hidden rounded-2xl " + className}
    >
      {/* Dynamic glow following cursor */}
      <motion.div
        className="absolute inset-0 opacity-0 pointer-events-none transition-opacity duration-300 rounded-2xl"
        style={{
          background: `radial-gradient(circle at ${glowX} ${glowY}, ${glowColor} 0%, transparent 60%)`,
          zIndex: 0,
        }}
        whileHover={{ opacity: 1 }}
      />

      {/* Border glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 transition-opacity duration-300"
        style={{
          background: "transparent",
          boxShadow: `0 0 0 1px ${borderColor}, 0 0 30px ${glowColor}`,
          zIndex: 0,
        }}
        whileHover={{ opacity: 1 }}
      />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

export default GlowCard;