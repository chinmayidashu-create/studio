export const MicWaveform = ({ isAnimating = false }: { isAnimating?: boolean }) => {
  return (
    <div className="flex items-center justify-center space-x-1 h-6">
      {[...Array(4)].map((_, i) => (
        <span
          key={i}
          className={`w-1 bg-current transition-all duration-300 ease-in-out`}
          style={{
            animation: isAnimating ? `wave 1.2s infinite ease-in-out ${i * 0.2}s` : 'none',
            height: isAnimating ? '100%' : '25%',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes wave {
          0%, 100% {
            transform: scaleY(0.25);
          }
          50% {
            transform: scaleY(1);
          }
        }
      `}</style>
    </div>
  );
};
