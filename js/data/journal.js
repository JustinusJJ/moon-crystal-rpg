import { game } from '../state.js';
import { questAt, questReached } from '../quests.js';

// What Arin writes in the Journal. notes() returns the lines that fit the story now, so a page changes as the story goes on.
// Arin only knows what the player has seen, and may be wrong. mira(...) is a scribble by Mira in the margin.
// Voices: docs/CHARACTERS.md. Story clues: docs/ROADMAP.md.
const mira = text => ({ by:'mira', text });
const found = () => questReached('crystal', 'find'), home = () => questReached('crystal', 'done');
const flag = id => game.state.flags[id];
const beaten = id => game.state.journal.monsters[id]?.beaten || 0;
const list = (...lines) => lines.filter(Boolean);

export const FIRST_PAGE = ['GATE LOG. If found, return to the east gate.', 'The first forty pages are hers. "Night watch. All quiet."', 'The rest is mine. I write down who lives here, and what is out there. It helps to know what I am standing in front of.'];

// Added when they first speak to Arin. The names match the names in messages; the ids are in saves, so never change them.
export const PEOPLE = {
  arin:{ name:'Arin', always:true, notes:() => list('Me. Not much to say.', found() && mira('Snores. Hums while chopping wood. Will deny both.'), home() && 'Brought the crystal home. Everything should be fine now.') },
  mira:{ name:'Mira', notes:() => list('Lives with the Elder. Has never once knocked.', found() && 'Had packed before anyone asked. I pretended to be surprised.', flag('light') && 'Can make light out of nothing. This explains the curtains.', flag('light') && mira('It was the CANDLE.'), home() && 'Asked the Elder one question and got no answer. Has been quiet since. I do not like it.') },
  elder:{ name:'Elder Oswin', notes:() => list(!found() && 'Wants to see me. In the middle of the night.', found() && 'Has not slept. Says it is nothing.', found() && 'Told me not to look into the crystal for long. Did not say why.', home() && 'Mira asked why the crystal went dim. The Elder looked at the wall.', home() && mira('Same face as when dinner is burning.')) },
  guard:{ name:'Bram', notes:() => list('Has the east gate now. We had the same teacher. Still stands the way she showed us.', home() && 'Thought the crystal would keep the monsters away. So did I.') },
  lily:{ name:'Lily', sprite:'girl', notes:() => list('Fastest legs in Hearthwick. Will tell you so.', !home() && 'Asked me who put the lights in the sky. I had no answer.', home() && 'Says the shadows are thinner than before. I checked mine. It is true.') },
  rosa:{ name:'Rosa', sprite:'woman', notes:() => list('Sixty years in Hearthwick. Makes soup for anyone who looks cold.', 'Knows about a spring inside the old cave.', home() && 'Bought candles, although it is bright again. Did not want to talk about it.') },
  fisherman:{ name:'Wade', sprite:'man', notes:() => list('Fishes, or says so. Taught me to wait. Also to guard when something big takes a breath.', 'Has an old painting of the pond. The moon in it is twice the size of ours.', home() && 'Says the pond has stopped moving. It has.') },
  merchant:{ name:'Tuck', notes:() => list('Keeps the shop. Potions, swords, chain mail. No lanterns.', home() && 'Sells candles now.') },
  messenger:{ name:'Messenger', notes:() => list('Walked two days from Tidefall to ask strangers for help.', 'I hope I would do the same.') },
};

// Added on the first visit
export const PLACES = {
  village:{ name:'Hearthwick', notes:() => list('Home. A few houses, one pond, no secrets.', !home() && 'It is dark. I did not know it could be.', home() && 'Bright again. Not as bright as I remember.', home() && mira('He keeps checking. He has checked four times.')) },
  home:{ name:'My house', notes:() => list('Two cups. I keep meaning to put one away.') },
  elder:{ name:'The Elder\'s house', notes:() => list('More books than wall.', found() && mira('I have read all of them! Except the one I am not allowed to.'), home() && 'The crystal is on the table, next to a candle. The candle is brighter.') },
  shop:{ name:'The shop', notes:() => list('Everything has a price tag. Even the chair.') },
  cottage:{ name:'Rosa\'s house', notes:() => list('Smells of soup. There is always one bowl too many, in case.') },
  guardpost:{ name:'The guard post', notes:() => list('Her spear is still on the rack. It has been polished.') },
  forest:{ name:'Whisper Forest', notes:() => list('She used to say: as long as it whispers, you are fine.', questAt('crystal', 'find') && 'It is not whispering.', questAt('crystal', 'return') && 'Everything runs from the crystal. Even the bats.', home() && 'The monsters are back. The crystal was supposed to stop that.') },
  cave:{ name:'Moonless Cave', notes:() => list('Older than the village, by the look of it.', 'The spring inside heals. I do not know who put it there.', flag('boss') && 'The golem did not run from us. It stood in front of the crystal, the way I would have.') },
};

// Added when they are first met in battle
export const MONSTERS = {
  slime:{ notes:() => list('I learned to swing a sword on these. Still rude.', beaten('slime') >= 5 && 'They bounce higher when they are scared.') },
  bat:{ notes:() => list('Quicker than me. Gives up quickly, too.') },
  mushroom:{ notes:() => list('Looks angry. Is angry.', game.state.journal.monsters.mushroom?.tried.includes('fire') && mira('Smells delicious when it burns.')) },
  skeleton:{ notes:() => list('Still on duty, whoever it was.') },
  ghost:{ notes:() => list('A sword goes straight through. It minds anyway.') },
  golem:{ notes:() => list('It kept saying that the light was its own.', beaten('golem') && 'There is a moon carved on its belt. Like the one on the banner in the Elder\'s house.', beaten('golem') && mira('Lots of things have moons on them, Arin.'), beaten('golem') && 'Not lots.') },
};
