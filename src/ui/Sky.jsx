// Weather over the map. Every layer is a still picture that the browser moves
// as one piece, so a storm costs the drawing loop nothing.
export function Sky({ id, town, dark, motion }) {
  const kind = id === "rain" && town === "frost" ? "snow" : id;
  return (
    <div
      className={`sky ${kind} ${dark ? "dark" : ""} ${motion ? "" : "still"}`}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
    </div>
  );
}
