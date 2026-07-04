import React from "react";
import { motion } from "framer-motion";

export const GlassCard = ({ children, className = "", ...rest }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
    className={`glass rounded-3xl p-6 ${className}`}
    {...rest}
  >
    {children}
  </motion.div>
);

export default GlassCard;
