// What the Hearth burns with. Salts change the colour of every fire the
// player owns, on the map, on the title and on a postcard; never its warmth.
const FLAMES = {
  amber: {
    halo: "#ffc070",
    tongues: ["#df6b36", "#f5a04d", "#ffd278", "#fff6d2"],
    sparks: ["#ffcf83", "#ff9d5c"],
    beam: "255,232,165",
  },
  copper: {
    halo: "#6fe0a4",
    tongues: ["#1f8a63", "#3fbf83", "#9beeae", "#f1ffe2"],
    sparks: ["#a6f5c0", "#5fd6a0"],
    beam: "190,255,205",
  },
  rose: {
    halo: "#ff8fae",
    tongues: ["#b8325f", "#e85f86", "#ffb0bd", "#fff1ee"],
    sparks: ["#ffc0cd", "#ff7f9f"],
    beam: "255,200,212",
  },
  frost: {
    halo: "#7fc4ff",
    tongues: ["#2c62bd", "#4f9be8", "#a5dcff", "#f4fdff"],
    sparks: ["#bfe6ff", "#76b8ff"],
    beam: "190,225,255",
  },
  violet: {
    halo: "#b996ff",
    tongues: ["#5f38ad", "#9365de", "#d0b0ff", "#fbf3ff"],
    sparks: ["#dcc6ff", "#a981f0"],
    beam: "220,200,255",
  },
};
let burning = FLAMES.amber;
export const flame = () => burning;
export function burn(id) {
  burning = FLAMES[id] || FLAMES.amber;
}
export const flameColor = (id) => FLAMES[id].tongues[1];
