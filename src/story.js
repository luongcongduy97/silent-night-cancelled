// The story, as words and moments: what each night says and when, what a lost night lets through, and what is remembered between visits. No drawing and no rules in here. The whole plot, with every clue and where it pays off, is in docs/STORY.md.
// A line: [text, who, seconds]. who picks the colour of the voice, the same as the wool of that person's stocking: dad green, mum red, pip yellow, sam blue. '' is the night itself.
export const NIGHTS = [
  {
    tag: 'You only want to sleep until 6 AM.', go: 'Go to sleep',
    start: [['All was calm...', '', 2.2]], sing: [['(cancelled.)', 'stamp', 1.7]], santa: [['That was not the wind.', '', 2.4]], gift: [['Did that present just... move?', '', 2.6]], tree: [['The tree is having a growth spurt.', '', 2.6]],
    deer: [['Something is tap dancing on the roof.', '', 2.6]], fed: [['We have lots.', 'small', 1.8]], rush: [['5 AM. Everybody is here.', 'stamp', 2.2], ['...almost.', 'small', 1.8]],
    note: ['BE', 'VERY', 'QUIET'], won: ['6:00 AM. You made it!', 'It is still December 24.', 'Sleep again'],
  },
  {
    tag: 'Quieter this time.', go: 'Go back to sleep',
    start: [['Again. Quieter this time.', '', 2.4]], santa: [['No. Not that face.', '', 2.4]], gift: [['Dad? You\'re seven.', '', 2.8]], tree: [['How many years tall is that?', '', 2.8]],
    deer: [['Why do we have so many carrots?', '', 2.8]], rush: [['5 AM. Everybody is here.', 'stamp', 2.4]], ten: [['So many faces. None of them his.', '', 3]],
    note: ['SO DAD', 'CAN COME', 'HOME'], won: ['6:00 AM.', 'It is still December 24. He is still not home.', 'Not a sound this time'],
  },
  {
    tag: 'Not a sound. He\'s nearly home.', go: 'Stay asleep',
    start: [['"Five minutes, Sammy."', 'dad', 2.6]], sing: [['"Sammy? It\'s Mum."', 'mum', 2.0], ['"Are you two coming tomorrow?"', 'mum', 2.6]], santa: [['He wore that suit. It never fit him.', '', 3]], tree: [['"Too small for the star. Next year."', 'dad', 3]],
    deer: [['"We don\'t have ANY carrots! They\'ll starve!"', 'sam', 3], ['You asked.', 'small', 2.2]], rush: [['Everybody is here.', 'stamp', 2.0], ['Except him.', 'small', 2.2]], notYet: [['Not till he\'s back.', 'small', 1.8]],
    won: ['6:00 AM.', 'She only wants to sleep until 6 AM.', 'Sleep again'],
  },
];
export const MENU = { loop: 'She only wants to sleep until 6 AM.', morning: 'Somebody is up early.' };
export const TAGS = { pip: ['TO DAD', 'FROM PIP', '2026'], green: ['TO SAMMY', "DON'T OPEN", "TILL I'M BACK"] };
// 4:00 AM on the third night: [what the camera looks at, line]
export const HAT = [['snowman', ['He left his hat.', '', 2.8]], ['lamp', ['It was only five minutes.', '', 3.0]], ['clock', ['12:10. Then the phone rang.', '', 3.2]]];
export const CORNER = [['"Dad? We\'re out of carrots."', 'pip', 2.9], ['"I\'ll just go to the corner. Five minutes."', 'pip', 3.6], ['"Go back to sleep."', 'pip', 2.6]];
export const ROUSED = {
  window: [['"We\'re on our way, love."', 'mum', 3]],
  tree: [['Pip, three. Pip, five. Pip, seven.', 'pip', 2.8], ['Exactly as tall as you were.', '', 2.6]],
  gift: [['She drew Santa. She drew you.', '', 3.4]],
  basket: [['Come on, then. All of you. LOUDER.', '', 2.8]],
  fire: [['He has your face.', '', 2.8], ['"It was the ice, Sammy."', 'dad', 2.8], ['"It was never the carrots."', 'dad', 3.0], ['"Go get your girl."', 'dad', 2.8]],
};
export const MORNING = {
  door: [['"Pip. Wait. Come here."', 'sam', 2.8], ['"But the reindeer..."', 'pip', 2.2], ['"They can wait."', 'sam', 2.4]],
  box: [['"I opened the green one. Sorry."', 'pip', 3.0], ['"No. It was time."', 'sam', 2.8]],
  hat: [['"Whose hat is that?"', 'pip', 2.6], ['"Your grandad\'s. Want to hear about him?"', 'sam', 3.6]],
};
// a lost night: who did it, and under the joke what he sees for a moment through half-open eyes
export const LOST = {
  window: ['The carolers did it. They are very proud.', '(a phone buzzing: "Mum")'],
  fire: [n => n > 1 ? `Santa did it. All ${n} of him.` : 'Santa did it. He is not even sorry.', '(a photo, face down)'],
  gift: ['The presents did it. They started a family.', '(a small voice: "I made you another one.")'],
  tree: ['The tree did it. It has outgrown the house.', '(pencil marks on a door frame)'],
  roof: ['The reindeer did it. Eight hooves would have been plenty.', '(small boots by the door)'],
};
// What is remembered: the night he is on (1 to 3), whether the third one has already gone round, and how many mornings there have been.
const KEY = 'snc_story', whole = (v, a, b) => Math.min(b, Math.max(a, Math.floor(+v) || a));
export function load(box) { let q = {}; try { q = JSON.parse(box.getItem(KEY)) || {}; } catch (e) { } return { night: whole(q.night, 1, 3), loop: q.loop === true, mornings: whole(q.mornings, 0, 1e6) }; }
export function save(box, s) { try { box.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
