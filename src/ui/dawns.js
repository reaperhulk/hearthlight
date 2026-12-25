// What the village says on each morning of its story. One line, seen under the
// map while planning and at the head of the chronicle.
const DAWNS = {
  first: [
    "The farmer counts the chickens twice. All there.",
    "Someone has left bread on the wall for the Warden.",
  ],
  meadow: [
    "The mill dog came back on its own, muddy and proud.",
    "Baker Oda sells the first loaf in a month, and will not take the coin.",
    "Hoofprints circle the mill and stop at the door.",
    "The children have made crowns out of twigs. Their parents do not laugh.",
    "Something with antlers stood in the wheat until the sun touched it.",
  ],
  marsh: [
    "The ferry rope is wet above the waterline. The ferryman ties it higher.",
    "Lights on the water last night, moving in a row, like a procession.",
    "A child says the lady in the reeds knows everybody’s name.",
    "The fish have come up to the planks and will not go back down.",
    "At low water you can see the steps of a house nobody built.",
  ],
  ridge: [
    "The masons put an ear to the ground and come away quiet.",
    "The well is warm this morning.",
    "A giant’s footprint holds enough rain to wash the shirts in. So they do.",
    "The forge lit itself. The smith pretends it is an old trick.",
    "There is a glow under the hill, and it is closer than it was.",
  ],
  frost: [
    "The lake hums before sunrise. The dogs hum back.",
    "Candles have burned down on the ice, in a ring, with no footprints to them.",
    "Soup for everyone, made of one onion and a great deal of confidence.",
    "The moths are asleep in the chapel bell. Nobody wants to ring it.",
    "Someone tall waved from the far shore. Someone small waved back.",
    "The ice has gone clear as glass. There is a face in it, looking up.",
  ],
  hollow: [
    "The beacon stones are warm where your hand fits them.",
    "There are names cut in the old wall. The newest is still sharp.",
    "An antler, a veil and a candle end, laid out on the road like a bill.",
    "You find a keeper’s staff in the ash. It is your height.",
    "Far off, three beacons answer. Then a fourth.",
    "The dark did not leave at sunrise. It only sat down.",
    "Nobody says it is the last night. Everybody has brought the good cups.",
  ],
  shore: [
    "The lamp room is locked from the inside. The lamp is trimmed anyway.",
    "Somebody has swept the sea wall. The broom is still wet.",
    "The gulls will not land on the Keeper’s way.",
    "There is a second cup on the lighthouse step, and it is warm.",
    "A keeper’s log, open at today. The last entry is in your handwriting.",
    "The footprints come back up the beach. They stop outside your door.",
  ],
};
// What is left to say when the fire goes out.
const FALLEN = {
  first: "They walked up the hill road in the dark, holding on to one another.",
  meadow:
    "The mill dog went ahead, and waited at every turn for the slow ones.",
  marsh: "The ferryman made nine crossings. He would not say what he saw.",
  ridge: "The masons left their tools standing in the wall, to be found again.",
  frost: "They crossed the ice in single file, and nobody looked down.",
  hollow: "Five other fires were burning. They could see every one from here.",
  shore: "The lamp went out. A little later, somebody lit it again.",
};
export const fallenLine = (r) => FALLEN[r.town];
// Mornings nobody expected to see, after the story is over.
const BEYOND = [
  "People you have never met are asking which road is safest.",
  "The beacon has burned a new shape into the stone.",
  "Somebody has started painting the gates. It looks almost permanent.",
  "Letters arrive from towns you had given up on.",
  "They have begun to name the nights after you.",
  "The children no longer wake when the bells go.",
  "A stranger walked in at sunrise and asked to be taught.",
  "Nobody remembers who said this could not last.",
];
export const dawnLine = (r) =>
  r.scenario || !r.completed
    ? undefined
    : (DAWNS[r.town]?.[r.completed - 1] ??
      (r.endless ? BEYOND[(r.completed + r.seed) % BEYOND.length] : undefined));
