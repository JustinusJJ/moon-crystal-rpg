// Steps are in story order, and each text tells the player what to do next. Every quest ends with
// an extra step called 'done', which is added automatically; after is its text. Saves store step names, so do not rename them.
export const QUESTS = {
  crystal: { name:'The Stolen Light', main:true, steps:{
    start:'The Elder has asked to see you. His house is in the northwest of Hearthwick.',
    find:'A Shadow Golem has taken the Moon Crystal. Find it in the Moonless Cave, beyond Whisper Forest to the northeast.',
    return:'You have the Moon Crystal. Bring it back to the Elder in Hearthwick.',
  }, after:'The Moon Crystal is home, and the village is bright again. But its light is weaker than before.' },
  tide: { name:'The Broken Tide', main:true, steps:{
    start:'The sea has stopped moving at Tidefall harbor. Rest and prepare for the journey. (Chapter 1 is still being made.)',
  }, after:'The tide is back at Tidefall.' },
};
