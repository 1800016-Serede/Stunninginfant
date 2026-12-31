export default function SculptureStill() {
  return (
    <div aria-hidden className="sculpture">
      <span
        className="sculpture-layer"
        style={{
          inset: "24%",
          transform: "translateZ(-70px) rotate(-9deg) scale(0.86)",
          opacity: 0.3,
        }}
      />
      <span
        className="sculpture-layer"
        style={{
          inset: "16%",
          transform: "translateZ(0px) rotate(7deg) scale(0.94)",
          opacity: 0.42,
        }}
      />
      <span
        className="sculpture-layer"
        style={{
          inset: "9%",
          transform: "translateZ(70px) rotate(-4deg)",
          opacity: 0.55,
        }}
      />
      <span className="sculpture-core" />
    </div>
  );
}
