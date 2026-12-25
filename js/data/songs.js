// Each part is a list of notes: C4 is one step long, C4/3 is three steps, - is a rest, x is a drum hit.
// A step is an eighth note and a bar is 8 steps. Parts repeat, so a short part must fit evenly into the longest one.
export const SONGS = {
  village: { bpm:100, parts:[
    { wave:'triangle', volume:.045, notes:`
      E5/2 G5/2 C6/2 B5 A5   A5/2 E5/2 C5/3 D5   F5/2 A5/2 G5/2 F5 E5   D5/6 -/2
      E5/2 G5/2 C6/2 D6 C6   A5/2 C6/2 E5/3 G5   A5/2 F5/2 G5/2 B5/2    C6/6 -/2` },
    { wave:'square', volume:.008, notes:`
      C4 E4 G4 E4 C4 E4 G4 E4   A3 C4 E4 C4 A3 C4 E4 C4   F3 A3 C4 A3 F3 A3 C4 A3   G3 B3 D4 B3 G3 B3 D4 B3
      C4 E4 G4 E4 C4 E4 G4 E4   A3 C4 E4 C4 A3 C4 E4 C4   F3 A3 C4 A3 G3 B3 D4 B3   C4 E4 G4 E4 C4 E4 G4 E4` },
    { wave:'triangle', volume:.045, notes:`
      C3/4 G3/4   A2/4 E3/4   F2/4 C3/4   G2/4 D3/4   C3/4 G3/4   A2/4 E3/4   F2/4 G2/4   C3/4 C3/4` },
  ] },
  forest: { bpm:92, parts:[
    { wave:'triangle', volume:.045, notes:`
      A4/3 C5 E5/4      D5/3 B4 G4/4   C5/3 A4 F4/2 A4/2      B4/6 -/2
      A4/3 C5 E5/2 A5/2   G5/3 D5 B4/4   C5/2 A4/2 G#4/2 B4/2   A4/6 -/2` },
    { wave:'sine', volume:.02, notes:`
      A3 E4 A4 E4 A3 E4 A4 E4   G3 D4 G4 D4 G3 D4 G4 D4   F3 C4 F4 C4 F3 C4 F4 C4   E3 B3 E4 B3 E3 B3 E4 B3
      A3 E4 A4 E4 A3 E4 A4 E4   G3 D4 G4 D4 G3 D4 G4 D4   F3 C4 F4 C4 E3 B3 E4 B3   A3 E4 A4 E4 A3 E4 A4 E4` },
    { wave:'triangle', volume:.045, notes:'A2/8   G2/8   F2/8   E2/8   A2/8   G2/8   F2/4 E2/4   A2/8' },
  ] },
  cave: { bpm:70, parts:[
    { wave:'sine', volume:.045, notes:`
      D5/2 -/2 A4/2 -/2   F5/2 E5/2 D5/4   Bb4/2 -/2 D5/2 -/2   C#5/4 A4/4
      D5/2 -/2 F5/2 -/2   G5/2 F5/2 D5/4   Bb4/2 -/2 G4/2 -/2   A4/6 -/2` },
    { wave:'triangle', volume:.04, notes:'D3/8   D3/8   Bb2/8   A2/8   D3/8   G2/8   Bb2/8   A2/8' },
  ] },
  battle: { bpm:150, parts:[
    { wave:'square', volume:.018, notes:`
      A4 A4 C5 A4 E5/2 D5 C5   A4/2 F4/2 A4/2 C5/2   B4 B4 D5 B4 G5/2 F5 D5   E5/2 B4/2 G#4/4
      A4 A4 C5 A4 E5/2 A5 G5   F5/2 C5/2 A4/2 C5/2   D5/2 B4/2 G4/2 B4/2      E5/2 G#5/2 B5/2 E5/2` },
    { wave:'triangle', volume:.055, notes:`
      A2 A2 A3 A2 A2 A2 A3 A2   F2 F2 F3 F2 F2 F2 F3 F2   G2 G2 G3 G2 G2 G2 G3 G2   E2 E2 E3 E2 E2 E2 E3 E2` },
    { volume:.018, notes:'x - x x - x x -' },
  ] },
  boss: { bpm:160, parts:[
    { wave:'square', volume:.038, notes:`
      D5/3 F5 A5/4        G#5/2 A5/2 F5/2 D5/2   Bb5/3 A5 F5/2 D5/2     C6/2 G5/2 E5/2 C5/2
      D5/3 F5 A5/2 D6/2   Bb5/2 G5/2 D5/2 G5/2   A5/2 C#6/2 E6/2 C#6/2   A5/6 -/2` },
    { wave:'sawtooth', volume:.044, notes:`
      D2 D2 D3 D2 D2 D2 D3 D2   D2 D2 D3 D2 D2 D2 D3 D2   Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb2 Bb1   C2 C2 C3 C2 C2 C2 C3 C2
      D2 D2 D3 D2 D2 D2 D3 D2   G2 G2 G3 G2 G2 G2 G3 G2   A2 A2 A3 A2 A2 A2 A3 A2           A2 A2 C#3 A2 E3 C#3 A2 E2` },
    { volume:.035, notes:'x - x - x x x -' },
  ] },
};
