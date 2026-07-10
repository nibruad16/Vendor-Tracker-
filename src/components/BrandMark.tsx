export function BrandMark({
  size = "md",
  onDark = false,
  showTagline = false,
}: {
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
  showTagline?: boolean;
}) {
  const sizes = {
    sm: "text-sm tracking-[0.15em]",
    md: "text-xl tracking-[0.2em]",
    lg: "text-3xl tracking-[0.25em]",
  };

  return (
    <div>
      <p
        className={`font-bold uppercase ${sizes[size]} ${
          onDark ? "text-primary" : "text-accent"
        }`}
      >
        BAYN
      </p>
      {showTagline ? (
        <p
          className={`mt-1 text-[10px] uppercase tracking-widest ${
            onDark ? "text-white/65" : "text-muted"
          }`}
        >
          Innovate | Connect | Transform
        </p>
      ) : null}
    </div>
  );
}
