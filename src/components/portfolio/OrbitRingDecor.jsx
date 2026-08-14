"use client";

export default function OrbitRingDecor() {
  return (
    <div className="orbit-ring-decor" aria-hidden="true">
      {/* Minimal dashed ellipse — Q7: demək olar ki, hiss olunmayan */}
      <div className="orbit-ring-ellipse" />
      {/* 12 minimal stars */}
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          className="orbit-star"
          style={{
              "--star-top": `${12 + (i * 71) % 76}%`,
              "--star-left": `${8 + (i * 53) % 84}%`,
              "--star-delay": `${(i * 0.42) % 3}s`,
              "--star-duration": `${2.4 + (i % 3) * 0.7}s`,
            }}
        />
      ))}
    </div>
  );
}
