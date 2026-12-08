/* Celebration burst (pure CSS, styles in styles/extras.css).
   loop = keep raining (used on the "reward unlocked" banner). */
const COLORS = ["#38BDF8", "#7DD3FC", "#C4B5FD", "#6D28D9", "#0A84C6", "#FFFFFF"];

export default function Confetti({ count = 30, loop = false }) {
  return (
    <div className={`confetti ${loop ? "loop" : ""}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <i
          key={i}
          style={{
            "--l": `${(i * 37 + 5) % 100}%`,
            "--sz": `${6 + (i % 4) * 2}px`,
            "--c": COLORS[i % COLORS.length],
            "--dur": `${2.4 + (i % 5) * 0.35}s`,
            "--delay": `${(i % 9) * 0.1}s`,
            "--dx": `${((i * 53) % 90) - 45}px`,
            "--rot": `${(i * 47) % 360}deg`,
            borderRadius: i % 3 === 0 ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}
