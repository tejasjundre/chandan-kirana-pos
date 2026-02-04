export default function GlassCard({ children, className="" }) {
  return (
    <div
      className={`
        bg-white/10 backdrop-blur-2xl
        border border-white/10
        rounded-[26px]
        shadow-[0_30px_80px_rgba(0,0,0,0.45)]
        p-6
        ${className}
      `}
    >
      {children}
    </div>
  );
}
