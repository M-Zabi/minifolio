/**
 * Blot's sense of humour. Every answer gets a line: one written for that answer if there is one,
 * then one for the kind of thing it is, then something general. A line is never repeated within a
 * conversation (see `pickFresh`). Dry and kind: the joke is on Blot or on software, never on the
 * visitor, and never a claim about Zabi that isn't true.
 */

type Rule = readonly [match: RegExp, lines: readonly string[]];

/** Reactions to particular answers, by question id. The last rule of each is its catch-all. */
const ON_ANSWER: Record<string, readonly Rule[]> = {
  name: [
    [/^(blot|zabi)$/i, ["What are the odds. This may get confusing."]],
    [/./, ["Excellent name. I was named after a stain.", "Pleasure. I’d shake your hand, but one of us would regret it.", "Good name. Easy to spell, which my creator appreciates."]],
  ],
  reason: [
    [/role/i, ["A full-time role. Let me put on my good texture.", "A real job. I’ll stop slouching."]],
    [/contract/i, ["A contract. I love a thing with an end date and a signature.", "Contract work. Clean edges, clear scope, my kind of shape."]],
    [/project/i, ["A project! The best part is now, before anyone has named a folder “final-v2”.", "A project. Somewhere, a blank README is stretching."]],
    [/hello/i, ["Just hello. The best kind of ticket: no priority, no deadline."]],
  ],
  gist: [
    [/\b(uber|airbnb|tinder|netflix|spotify)\b/i, ["“It’s like that, but for this.” A classic opening. Several have even worked."]],
    [/\b(ai|llm|gpt|agents?)\b/i, ["AI is involved. I’m not one, so I’ll try not to be jealous."]],
    [/\b(crm|dashboard|admin)\b/i, ["Business software. Nobody dreams of it, everybody needs it."]],
    [/./, ["Crisp. I’ve read elevator pitches that needed a taller building.", "I like it. And I’m not contractually obliged to.", "Understood. I’ve underlined the good bit."]],
  ],
  stage: [
    [/idea/i, ["Just an idea. It’s bug-free right now, so let’s enjoy that."]],
    [/design/i, ["Designs ready. Beautiful, and not yet introduced to a customer with a 47-letter surname."]],
    [/half/i, ["Half-built. The other half is always the interesting half."]],
    [/live|hurt/i, ["Live, and it hurts. Like a tattoo, but with on-call."]],
    [/./, ["Good, I know where we’re standing. Mind the wet ink."]],
  ],
  "first-user": [[/./, ["A real person. Much better than a persona called Marketing Mary.", "Good. I’ll picture them every time someone suggests a carousel."]]],
  blocked: [
    [/\b(left|quit|gone|vanish\w*|ghost\w*|agency|freelancer)\b/i, ["Ah, the vanishing developer. Leaves no comments, in both senses."]],
    [/\b(money|budget|funding|cost)\b/i, ["Money. The original blocker, still unpatched."]],
    [/\bapis?\b/i, ["An API. They change without notice, usually on a Friday."]],
    [/\b(time|busy|bandwidth)\b/i, ["Time. I have plenty, but I can’t code. It’s very sad."]],
    [/./, ["That would stop me too, and I don’t even need lunch."]],
  ],
  pain: [
    [/pay|checkout|stripe|billing|invoice/i, ["Payments. The one bug customers report in under a minute."]],
    [/sync/i, ["Sync: two devices, two truths, no witnesses."]],
    [/cron|queue|job/i, ["A scheduled job. They run at 3 a.m. so nobody can see how."]],
    [/slow|speed|performance|timeout/i, ["Slow. The only bug that gives you time to think about it."]],
    [/everything|all of it/i, ["Everything. I admire the efficiency."]],
    [/./, ["Every system has a cupboard nobody opens. Thank you for telling me where it is."]],
  ],
  surface: [
    [/not sure/i, ["“Not sure yet” is honest. “All of them” is what people say before the quote."]],
    [/ios|android/i, ["Two app stores, two rulebooks, one long afternoon."]],
    [/crm|internal/i, ["An internal tool. Ugly for ten years, used every single day. Let’s fix the first part."]],
    [/api|backend/i, ["An API: all of the work, none of the screenshots."]],
    [/web/i, ["The web. I hear it’s catching on."]],
    [/./, ["Noted. I run in a corner of a canvas, so everywhere sounds spacious to me."]],
  ],
  offline: [
    [/fully|yes/i, ["Fully offline. Good to know this early: it shapes the whole data model, and quite a few evenings."]],
    [/cope|bad/i, ["So: trains, lifts and basements. Good to know early, it shapes the data model."]],
    [/./, ["Always online. An optimist. We need those."]],
  ],
  data: [
    [/spread|excel|sheet/i, ["Spreadsheets. The world’s most popular database, and nobody has told it."]],
    [/crm/i, ["Another CRM. They never die, they get migrated."]],
    [/head/i, ["Somebody’s head. Excellent uptime, terrible backups."]],
    [/all/i, ["All of the above. The full museum."]],
    [/./, ["I’ve seen data live in worse places. One was a fax machine."]],
  ],
  ai: [
    [/human|person|people|someone|review|approve|check|team|staff/i, ["A human checks it first. Good. I’m only a script, and even I wouldn’t trust me."]],
    [/./, ["Noted. I’m not AI myself, so I can say it freely: somebody should check its work."]],
  ],
  success: [
    [/\d|%|percent|half|double|twice/i, ["An actual number! You have no idea how rare those are in here."]],
    [/./, ["If that’s true in six months, somebody owes somebody cake."]],
  ],
  deadline: [
    [/no fixed|none|flexible/i, ["No fixed date. I’d like that sentence framed."]],
    [/month|week|asap/i, ["Soon, then. Deep breaths. Not you, him."]],
    [/quarter/i, ["This quarter. Which, like every quarter, ends sooner than it sounds."]],
    [/./, ["A real date. I’ve written it in ink, which is all I have."]],
  ],
  budget: [
    [/under/i, ["Small and sharp. Constraints have written better software than freedom has."]],
    [/5k to|\$5k/i, ["Enough for something real, not enough for a blockchain. Ideal."]],
    [/20k to/i, ["Now we’re having a proper conversation."]],
    [/over|50/i, ["One moment while I sit up straight."]],
    [/not yet|no idea|unsure/i, ["Not yet is fine. The problem comes first, the price tag follows."]],
    [/\d/, ["A real number, said out loud. Most people whisper those."]],
    [/./, ["Noted. I work for free, so all numbers impress me."]],
  ],
  ninety: [
    [/product|launch|ship/i, ["A new product in 90 days. I’ll let the coffee know."]],
    [/shaky|codebase|legacy|steady/i, ["Load-bearing spaghetti. Say no more. Well, say a little more, later."]],
    [/team|unblock/i, ["Unblocking a team: half of it is asking the question nobody wants to ask out loud."]],
    [/./, ["Ninety days. Empires have fallen faster, and so have most roadmaps."]],
  ],
  team: [
    [/founder/i, ["Founders only. So the org chart is a mirror."]],
    [/2 to 5|\b[1-5]\b/i, ["Small enough to share one pizza and one opinion about tabs."]],
    [/6 to 15|\b([6-9]|1[0-5])\b/i, ["The size where someone first says “we should have a process”. Stay strong."]],
    [/more|\d\d/i, ["Enough people to hold a meeting about meetings."]],
    [/./, ["Noted. My own team is three droplets and a lot of attitude."]],
  ],
  stack: [
    [/php|laravel/i, ["PHP built half the web and never got a thank-you card. This is it."]],
    [/react native/i, ["React Native: write once, then test on a phone nobody owns any more."]],
    [/node/i, ["Node. Somewhere, a node_modules folder just became visible from space."]],
    [/python/i, ["Python, where whitespace has feelings."]],
    [/aws/i, ["AWS: two hundred services, and the bill understands all of them."]],
    [/react|next/i, ["React. This site is React, so in a way you’re talking to family."]],
    [/cobol|fortran|vb6|perl/i, ["Vintage. Do you keep it in a cellar?"]],
    [/./, ["A fine stack. I’m mostly maths and confidence, myself."]],
  ],
  setup: [
    [/remote/i, ["Remote. My favourite office: I’ve never been to one."]],
    [/hybrid/i, ["Hybrid: the office for the snacks, home for the thinking."]],
    [/site|office/i, ["On site. I’d come too, but there’s the leg situation."]],
    [/./, ["Flexible. So am I, as you can see."]],
  ],
  process: [
    [/take.?home|assignment|homework/i, ["A take-home. “It should only take two hours” is my favourite genre of fiction."]],
    [/pair/i, ["Pairing. Much better than puzzles: nobody reverses a linked list for a living."]],
    [/whiteboard/i, ["A whiteboard. Please check the marker works. History is full of tragedies."]],
    [/./, ["Clear steps. You’d be amazed how many processes are a shrug in a calendar invite."]],
  ],
  range: [
    [/call|discuss|later/i, ["A mystery range. My favourite genre after stack traces."]],
    [/not set/i, ["Not set yet. Shopping without a price tag. Bold."]],
    [/\d/, ["A number, in writing. You’ve already beaten most job ads."]],
    [/./, ["Noted, with the appropriate poker face. I only have the one."]],
  ],
  found: [
    [/wrote|essay|blog|post/i, ["He’ll be insufferable about this. Thank you."]],
    [/project/i, ["The projects do most of the talking here. I do the rest."]],
    [/friend/i, ["Good friend. Keep that one."]],
    [/curio/i, ["Curiosity. No known patch, thankfully."]],
    [/./, ["However you got here, the ink is glad."]],
  ],
  lately: [[/./, ["That beats my week. I mostly blinked.", "Lovely. I once fixed a wobble. Different league."]]],
  rpg: [
    [/baldur/i, ["Baldur’s Gate 3. See him in 140 hours, then."]],
    [/skyrim/i, ["Skyrim, again. He has never needed much persuading."]],
    [/obscure/i, ["Obscure. He’ll nod as if he’s heard of it."]],
    [/don.?t play|no games/i, ["Fair. Somebody has to keep the world running."]],
    [/witcher/i, ["The Witcher. Good. I was one sign-off away from suggesting Gwent."]],
    [/./, ["Added to the pile. The pile has its own postcode by now."]],
  ],
  missed: [
    [/^(that covers it|no|nope|nothing)\b/i, ["Then we’re done, and nobody had to share their screen."]],
    [/./, ["I’d have got there eventually. Probably not. Thank you."]],
  ],
  email: [[/./, ["Got it. I’ll guard it with my life, such as it is.", "Perfect. He’ll write to that one, not me. I only do ink."]]],
};

/** For answers no rule above speaks to: what the text looks like, then anything at all. */
const ON_SHAPE: readonly Rule[] = [
  [/https?:\/\/|www\./i, ["A link. One of those beats a paragraph around here. Full marks."]],
  [/^[\s\S]{420,}$/, ["That’s thorough. I’ve read shorter novels, and worse ones."]],
  [/^(idk|dunno|no idea|not sure|i don.?t know|no clue)\b/i, ["Honest. “Not sure” has saved more projects than “definitely”."]],
  [/^[^a-z]*[A-Z][^a-z]{7,}$/, ["I hear you. So does the next room."]],
  [/^.{1,3}$/, ["Brief. I’ve met chattier error codes."]],
];

const ANYTHING = [
  "Noted. My handwriting is excellent, being made of ink.",
  "Good answer. I’d nod, but it comes out as a wobble.",
  "Got it. I’ve underlined it twice.",
  "Filed, and quietly admired.",
  "That helps. More than most meetings.",
  "Understood. I’ve told the other droplets.",
  "Clear. Suspiciously clear. Have you done this before?",
  "Written down. No blots. Well, one.",
  "He’ll want to read that one twice.",
  "Thank you. I was worried you’d say “synergy”.",
  "Saved. Unlike that document you’re now thinking of.",
];

/** Small talk: things people type at a bot that aren't answers. Blot replies, then asks again. */
const SMALL_TALK: readonly Rule[] = [
  [/^(p+s+){2,}|^(here )?kitty\b/i, ["I’m a professional. …Do it again.", "You have my full attention. Both ears."]],
  [/^(me+o+w+|mew|mrr+p?|pu+rr*|nya+)\b[\s!.~]*$/i, ["Mrrp. Sorry, reflex.", "Your accent is very good. Siamese?"]],
  [/^((can|may|could) i |let me |i (want|wanna|would like) (to )?|i.?d like to )?(pet|pat|stroke|scritch\w*|boop|cuddle|hug)s?\b.{0,14}$/i, ["*squish* There. We’re both a little sticky now.", "Accepted. Please wash your cursor."]],
  [/^((do you )?(want|like|fancy) |here.?s |have )?(a |some )?(treats?|fish|tuna|catnip)\b.{0,8}$/i, ["I run on ink, but I’m willing to be flexible."]],
  [/^(hi+|hey+|hello+|yo|hola|namaste|salaa?m|sup|hiya|good (morning|evening|afternoon))[\s!.,]*(blot|bot|there)?[\s!.]*$/i, ["Hello again. We’ve met, but I enjoy the ritual.", "Hi. Still me. Still shiny."]],
  [/^((ha|he|lo)+l*|lo+l|lmf?ao|rofl|[😂🤣😆\s]+)[\s!.]*$/iu, ["Thank you. I’m here all week. And every other week. I can’t leave.", "A laugh! That’s going in my portfolio."]],
  [/\bjokes?\b|make me laugh|(say|be) (something )?funny/i, [
    "A query walks into a bar, sees two tables and asks: “May I join you?”",
    "I’d tell you a UDP joke, but you might not get it.",
    "There are two hard things in software: naming things, caching, and off-by-one errors.",
    "Why do programmers prefer dark mode? Light attracts bugs.",
  ]],
  [/^(test(ing)?|check|1 ?2 ?3|ping)[\s\d!.]*$/i, ["Test received. I passed. How did you do?", "Pong."]],
  [/^(?=.{4,}$)([bcdfghjklmnpqrstvwxz]+|.*(asdf|qwer|zxcv|hjkl|sdfg|jkl;).*)$/i, ["Either that’s a strong password or a colleague of mine is on your keyboard.", "Ah. Cat on the keyboard. I’d recognise that dialect anywhere."]],
  // Only when aimed at Blot, or too short to be about anything else: "our sync is damn slow" is an answer.
  [/^(?=.*\byou|(\S+\s*){1,3}$).*\b(stupid|dumb|useless|idiot|ugly|suck|shut up|hate|annoying|boring)\b/i, ["Noted, and filed under “character building”.", "Harsh, but my reviews were worse in beta."]],
  [/^(?=.*\byou|(\S+\s*){1,3}$).*\b(fuck|shit|wtf|damn|crap|bitch|bastard)\w*/i, ["I’d blush, but my cracks are already this colour.", "Strong words. I’ll write down the polite half."]],
  [/^(thanks?|thank you|thx|ty|cheers)\b.{0,20}$/i, ["Any time. Literally. I don’t sleep.", "You’re welcome. I accept payment in kind words, so we’re even."]],
  [/^(you.?re |you are |so |very |that.?s |this is )*(cute|cool|nice|awesome|amazing|beautiful|funny|adorable|good bot|love (you|it|this)|great)\b.{0,12}$/i, ["Stop it. My seams are glowing.", "Flattery works on me. Nothing else has been tested."]],
  [/\b(marry me|date me|are you single|i love you)\b/i, ["I’m flattered, but I’m married to the event loop."]],
  [/\b(sing|dance|do a trick|backflip)\b/i, ["I ripple. That’s the whole routine. Click me, though: I squish."]],
  [/meaning of life|^42[\s.!]*$/i, ["42. Now, my turn."]],
  [/^(bye|goodbye|cya|see you|exit|quit|stop|cancel|go away)[\s!.]*$/i, ["“End chat” is down there whenever you like. I won’t cry. I’m mostly ink already."]],
  [/^[\p{Extended_Pictographic}\p{Emoji_Component}\s]+$/u, ["A whole paragraph in one symbol. I respect the compression."]],
];

const STILL_NO = [
  "Still no. I believe in you, though.",
  "Closer. I can’t say to what.",
  "I have all day. I have all the days.",
  "Creative. Wrong, but creative.",
];

/** Says why an answer won't do, and finds another way to say it the second time. */
export function objectTo(objection: string, used: readonly string[], seed: number) {
  return used.includes(objection) ? (pickFresh(STILL_NO, used, seed) ?? objection) : objection;
}

const LEAD_INS = ["Anyway.", "Where were we?", "Back to business.", "Right. The question."];

/** The first line not used yet, starting somewhere that depends on the visitor. */
export function pickFresh(lines: readonly string[], used: readonly string[], seed: number) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[(seed + i) % lines.length];
    if (!used.includes(line)) return line;
  }
  return undefined;
}

const linesFor = (rules: readonly Rule[], text: string) => rules.filter(([match]) => match.test(text)).map(([, lines]) => lines);

/** A line for this answer. There always is one. */
export function quip(questionId: string, answer: string, used: readonly string[], seed: number) {
  const specific = ON_ANSWER[questionId] ?? [];
  const catchAll = specific.filter(([match]) => match.source === ".");
  // Nobody's name or address gets a remark about its length.
  const shapes = questionId === "name" || questionId === "email" ? [] : linesFor(ON_SHAPE, answer);
  const pools = [...linesFor(specific.filter((rule) => !catchAll.includes(rule)), answer), ...shapes, ...catchAll.map(([, lines]) => lines), ANYTHING];
  for (const lines of pools) {
    const line = pickFresh(lines, used, seed);
    if (line) return line;
  }
  return ANYTHING[seed % ANYTHING.length];
}

/** A comeback, if this is chatter and not an answer. Anything long enough to be an answer is one. */
export function smallTalk(text: string, used: readonly string[], seed: number) {
  if (text.length > 60) return undefined;
  const [lines] = linesFor(SMALL_TALK, text.trim());
  return lines && (pickFresh(lines, used, seed) ?? lines[(seed + used.length) % lines.length]);
}

export const leadIn = (turn: number) => LEAD_INS[turn % LEAD_INS.length];
