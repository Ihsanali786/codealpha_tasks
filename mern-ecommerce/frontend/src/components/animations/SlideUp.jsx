import { motion } from "framer-motion";

const SlideUp = ({ children, delay = 0, className = "", once = true }) => (
  <motion.div
    initial={{ opacity: 0, y: 60, scale: 0.97 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once, margin: "-60px" }}
    transition={{
      duration: 0.7,
      delay,
      ease: [0.34, 1.56, 0.64, 1],
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export default SlideUp;