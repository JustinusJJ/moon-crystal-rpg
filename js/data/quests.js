// Steps are in story order, and each text tells the player what to do next. Every quest ends with
// an extra step called 'done', which is added automatically; after is its text. Saves store step names, so do not rename them.
export const QUESTS = {
  crystal: { name:'The Stolen Light', main:true, steps:{
    start:'The Elder has asked to see you. His house is in the northwest of Hearthwick.',
    find:'A Shadow Golem has taken the Moon Crystal. Find it in the Moonless Cave, beyond Whisper Forest to the northeast.',
    return:'You have the Moon Crystal. Bring it back to the Elder in Hearthwick.',
    release:'The light belongs to the moon. Carry the Moon Crystal to the pond, in the east of Hearthwick.',
  }, after:'The light is home. Hearthwick has lamps, soup and a very large moon.' },
};
