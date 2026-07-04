import React from "react";

export const GradientButton = ({ children, className = "", variant = "primary", ...props }) => {
  const base =
    "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-medium tracking-wide transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary:
      "text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(139,92,246,0.4)]",
    ghost:
      "text-white/90 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20",
    danger:
      "text-white bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default GradientButton;
