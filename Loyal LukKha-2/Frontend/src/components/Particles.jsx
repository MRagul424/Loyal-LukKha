/* Soft glowing bubbles that drift upwards behind hero sections.
   Styles live in styles/extras.css (.particles). */
export default function Particles({ count = 14 }) {
  return (
    <div className="particles" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 6 + ((i * 7) % 18);
        const variant = i % 5 === 0 ? "ring" : i % 4 === 0 ? "lav" : "";
        return (
          <i
            key={i}
            className={variant}
            style={{
              "--x": `${(i * 29 + 7) % 100}%`,
              "--s": `${size}px`,
              "--d": `${13 + ((i * 3) % 12)}s`,
              "--t": `-${(i * 1.7) % 18}s`,
            }}
          />
        );
      })}
    </div>
  );
}
