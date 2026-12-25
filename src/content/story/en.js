/**
 * English text of the book. Keys match ./structure.js.
 * [[slug|word]] links to a lesson. { when, text } is a conditional paragraph.
 * "Role | Name" is set as a line of closing credits.
 */
export default {
  // `seconds` are the missing eleven seconds, dealt out across the curtains.
  chapters: {
    london: {
      title: 'The Empty Desk',
      place: 'London, June 1998',
      seconds: 'Seconds one and two',
      fragment:
        'Two people stand in the middle of a hall. There is a door behind them. The music has stopped or is taking a breath, from outside you can’t tell which. Dust turns in the light, and so far it is the only thing dancing.',
    },
    paris: {
      title: 'Two Feet on the Floor',
      place: 'Paris, the same week',
      seconds: 'Seconds three and four',
      fragment:
        'He bends his head. It looks like the start of a kiss, but it is a question. His lips move four times. A film without sound keeps words better than any witness.',
    },
    bargain: {
      title: 'The Bargain',
      place: 'Paris, September',
      seconds: 'Seconds five and six',
      fragment:
        'She hears the question. The answer sets out from her shoulder, passes through the wrist, and only at the end reaches her face, where it is already late.',
    },
    stage: {
      title: 'Who Is Leading',
      place: 'Paris, October',
      seconds: 'Seconds seven and eight',
      fragment:
        'A foot leaves the floor by the thickness of a sheet of paper. You can’t see whose. At the open window the curtain fills and empties, like something breathing on their behalf.',
    },
    aurora: {
      title: 'Salón Aurora',
      place: 'Buenos Aires, November',
      seconds: 'Seconds nine and ten',
      fragment:
        'Something changes places. If you blink you will miss it, and for the rest of your life you will tell the story of a person who blinked.',
    },
    last: {
      title: 'The Last Tanda',
      place: 'Buenos Aires, after midnight',
      seconds: 'Second eleven',
      fragment: 'Here somebody puts down the scissors.',
    },
  },

  clues: {
    sign: {
      title: 'The SALIDA sign',
      text: 'Over the door behind the couple you can read SALIDA, left to right. The film is not flipped.',
    },
    breath: {
      title: 'Her breath',
      text: 'She breathes in a fraction before every step. He breathes in after her.',
    },
    photo: {
      title: 'The studio photograph',
      text: 'The open left arm in the photograph is hers. In the embrace, that is the leader’s arm.',
    },
    soles: {
      title: 'The flat parcels',
      text: 'Every October Anselmo posted a pair of women’s soles to Boedo. No letter. “A debt,” he said.',
    },
    ticket: {
      title: 'The third row',
      text: 'The ticket in the can came from Cécile. The reel was never found at a flea market. She sent it.',
    },
    letter: {
      title: 'The unopened letter',
      text: 'An envelope from Buenos Aires, angry handwriting. Sender: D. Roca, Salón Aurora. Ramiro threw it away.',
    },
    scissors: {
      title: 'The cut',
      text: 'The end was not torn. It was cut with scissors exactly between two frames, at the moment she breathes in.',
    },
    tune: {
      title: 'The name of the tango',
      text: 'The tango on the reel is called La zurda. “The left-handed one”, and the word is feminine.',
    },
    pupil: {
      title: 'What the old man said',
      text: '“The woman at the coat check taught all of us. Anselmo too. He was slow.”',
    },
  },

  endings: {
    end_exchange: 'The Exchange',
    end_embrace: 'Jacaranda City',
    end_zurda: 'La Zurda',
    end_camera: 'Behind the Camera',
    end_axis: 'Your Own Axis',
    end_legend: 'The Legend',
    end_glass: 'Glass',
    end_credits: 'Credits',
  },

  scenes: {
    // ------------------------------------------------------------ 1. London
    desk: {
      title: 'The empty desk',
      text: [
        'You are Nora Velin. You are forty-four, you make films, and every morning for eleven weeks you have wiped a desk with nothing on it.',
        'It was your mother’s. It came from Sofia in March, wrapped in a blanket, on a lorry that carried window frames, four days after the funeral: an editing table from the Boyana studios, with a sheet of frosted glass in the middle and a bulb underneath that still works. For thirty years Vera Velina cut other people’s films on it. Her loupe hangs from a nail at the side. On top there is one page. The page says GLASS, a screenplay, and below that, like a signature, is the ring from a cup of tea.',
        'Outside it is raining the way it rains in London, without malice and without end. The phone is ringing. You know who it is: Gordon Pryce, the producer, who has already paid for a script that does not exist.',
        'At the same moment someone forces something through the letterbox. A flat parcel. It hits the floor with a heavy, round sound and goes on trembling for a second after it ought to have stopped. The handwriting belongs to Toby, who edits your films.',
        '“Don’t watch it alone,” says the wrapping paper.',
      ],
      choices: {
        parcel: 'Let the phone ring and pick up the parcel',
        phone: 'Answer Gordon',
        edge: 'Run a finger along the edge of the desk',
      },
    },
    table: {
      title: 'Eleven notches',
      text: [
        'Along the right-hand edge, where her wrist used to rest, there are notches. They were made with scissors, short and even, a finger’s width apart. When you were small you used to count them, because you had decided they were the children who came before you.',
        'Eleven.',
        '“Those are the films I’m not in,” she said once, without lifting her head from the glass. “In the credits it says ‘edited by the collective’. I am the collective.”',
        'You sat under the table in the warmth of the bulb, among trimmings of film that curled like wood shavings. Her voice came down from above and taught you a trade nobody had asked if you wanted. A cut is good if no one has seen it. Cut where people blink. And above all: don’t cut the movement. Cut the breath before it.',
        'You take the loupe off its nail. The leather cord has been worn smooth by one neck. You put it on yours, and it hangs a little lower than you remember.',
        'The phone has given up. On the floor, the parcel is waiting.',
      ],
      choices: { parcel: 'Pick up the parcel' },
    },
    gordon: {
      title: 'The voice of money',
      text: [
        '“Nora! Tell me there’s a body on page three.”',
        'Gordon talks the way other people park: fast, and in somebody else’s space. He wants a thriller. He wants a star. Somewhere in the middle he wants a dance, something hot, something Latin, because there has been a survey.',
        '“And it has to be clear who’s leading,” he says. “An audience is like a horse, Nora. It can tell when no one’s holding the reins.”',
        'You look at the page. The ring from the cup has dried and become almost beautiful. Shot from above, in close-up, it would pass for a moon, for a target, for the bottom of a well. For eleven weeks you have been filming a tea stain in your head.',
        '“Nora? Are you there?”',
        'The parcel has split in the fall. Rust is showing at one corner.',
      ],
      choices: {
        truth: 'Tell him the truth: there isn’t a single page',
        bluff: '“I’ve got the dance.” You’ll find one somewhere',
      },
    },
    reel: {
      title: 'Eleven seconds short',
      text: [
        'Toby Finch’s cutting room is a basement in Soho that smells of glue and oranges. He has cut your films for nine years, and he has never before told you that something shouldn’t be watched alone.',
        {
          when: { flag: 'bluff' },
          text: '“So you’ve already sold it,” he says when you tell him about Gordon. “We might at least have watched it first.”',
        },
        'He kills the light. The projector clears its throat.',
        'A hall with columns. Empty chairs along the walls, an open window, a curtain that fills and empties. In the middle a man and a woman stand chest to chest and for a long time do nothing. You have directed crowds of six hundred, and you have never seen so much nothing in one place. Then the two of them move. There is no sound but the rattle of the sprockets, and even so you could hum the music.',
        'Something about their [[abrazo|embrace]] is wrong. The arms are stretched out on the wrong side, as if you were watching a couple in a mirror.',
        '“The print’s been flipped,” says Toby. “It happens.”',
        'In the middle of the hall they stop. He bends his head towards her, his lips part, and the screen goes white.',
        'The tail of the film slaps round in the spool. Toby doesn’t reach out to stop it.',
        '“Someone’s pencilled three eleven on the lid,” he says at last. “I’ve got three minutes. Exactly three.”',
      ],
      choices: {
        background: 'Run it again and watch the wall behind them',
        feet: 'Run it again and watch only their feet',
      },
    },
    sign: {
      title: 'Exit',
      text: [
        'This time you look past them. That was your mother’s teaching: the important thing in a frame is wherever the cameraman didn’t want you to look.',
        'A column. Dust. A door. Over the door there is a lighted sign. Toby lays the film on the frosted glass, and you bend over it with the loupe.',
        'SALIDA.',
        '“Exit,” you say.',
        '“Exit,” Toby agrees, and you both go quiet, because you have both just read it. Left to right. Without trying.',
        'If the print were flipped, the letters would be backwards. So the film is the right way round. So these two really did take hold of each other from the wrong side, in front of a camera, in broad daylight, and nobody shouted “cut”.',
        'Toby is peeling an orange in the dark. You can hear the skin coming away in one long strip.',
        '“You can explain to me later why that scares me,” he says.',
      ],
      choices: {
        feet: 'Now watch only their feet',
        can: 'Look inside the can',
      },
    },
    feet: {
      title: 'Before the step',
      text: [
        'You cover the top half of the screen with a piece of card. What is left is four shoes and a floor.',
        'Without the faces, the dance is like a conversation through a wall: you can’t make out the words, but you can tell who is asking. The man’s shoes are polished and exact, with a little vanity in the heel. The woman’s are old. They set off first. By so little that you feel it in your stomach before you see it.',
        '“Go back.”',
        'You take the card away. Her shoulders rise by a finger’s width. She breathes in. Only then does he.',
        'Don’t cut the movement, cut the breath before it. This woman carries the cut inside her. Before each of her steps there is a place where you could part the film and it wouldn’t hurt.',
        '“What are you looking for?” asks Toby.',
        '“Somebody in that room is hiding something,” you say. “And hiding it in front of everyone, because they’ve worked out that no one ever looks there.”',
      ],
      choices: {
        background: 'Now watch the wall behind them',
        can: 'Look inside the can',
      },
    },
    poster: {
      title: 'The ticket',
      text: [
        'Inside the lid there is a typewritten label: “ANSELMO SOSA, EL ZURDO. SCREEN TEST. 1957”. El zurdo. The left-hander.',
        '“And what does it say about her?” you ask.',
        '“About her it says ‘screen test’,” says Toby.',
        'Between the reel and the bottom of the can someone has slipped a theatre ticket, brand new. Théâtre des Écluses, Paris. Ramiro Sosa in “The Blood of El Zurdo”. The date is tomorrow. Third row, on the aisle. It was chosen by someone who knows where you can see from.',
        '“Where did you get this, Toby? Really.”',
        '“The flea market at Vanves,” he tells his orange. Toby is a wonderful editor and a very poor liar.',
        'Gordon will ring at nine. The first train to Paris leaves at six fifty-three.',
      ],
      choices: {
        reelcase: 'Take the whole can and catch the train',
        frame: 'Cut out one frame for your wallet, leave the reel with Toby and catch the train',
        finish: 'Put the can on the shelf. Glass won’t write itself',
      },
    },

    // -------------------------------------------------------------- 2. Paris
    theatre: {
      title: 'The Blood of El Zurdo',
      text: [
        'Ramiro Sosa walks onstage without hurrying, and eight hundred people lean forward.',
        'He dances like a man coming into his own room in the dark: he looks for nothing and knocks into nothing. He holds his partner from the left side, the wrong one, and a whisper runs along the rows, because this is what they have paid for. The son of El Zurdo. The only man in the world who leads the way his father did.',
        'His partner is quick, exact and very nearly invisible. In the programme her name is in small print, under the lighting man’s: Cécile Morel. It isn’t until the second tango that you look at her face. It is the face of someone who has already decided something and is only waiting for the music to finish.',
        'In the quietest passage Ramiro stops her. He holds the pause. He holds it for a long time, then for too long, the audience gasps with pleasure, and from the third row you can see Cécile’s lips counting.',
        'Then they clap, like rain on a tin roof. Before she disappears behind the curtain she looks straight at your seat and gives a small nod, like a hostess checking that everyone has come.',
        '“Now they’ll all go dancing on the quay,” says an usher, wiping her eyes with a programme. “Even him, sometimes.”',
      ],
      choices: {
        door: 'Wait for him at the stage door',
        quay: 'Go to the quay',
      },
    },
    stagedoor: {
      title: 'The fourth',
      text: [
        'He comes out last, with a bag on his shoulder and a pair of glasses on, shorter than he was onstage.',
        '“A film director.” He repeats the words as if sniffing them to see whether they’ve gone off. “The fourth this month. The first wanted me to play a gangster. The second wanted me to play a dancer who becomes a gangster.”',
        '“And the third?”',
        '“The third wanted dinner.”',
        'You could tell him about the reel right now. You open your mouth, and something else comes out:',
        '“I want a lesson.”',
        'It sounds truer than you had intended. He looks you over. He skips the face. He looks at your feet, and the way you stand.',
        '“You stand like someone waiting for a bus,” he says at last. “Who is sure she’s missed it. It’s going to cost you.”',
      ],
      choices: {
        pay: '“How much?”',
        quay: '“See me dance first. You’re going to the quay, aren’t you?”',
      },
    },
    quay: {
      title: 'The quay',
      text: [
        'A stone amphitheatre, let down to the very edge of the water. Somebody has brought a tape player, somebody else has brought talc for the flagstones. A tourist boat goes by on the river, its searchlight sweeps the bank, and for a moment all the dancers have shadows that reach the next district.',
        'Nobody asks anybody. It takes you a long time to see how it happens: women sit, men stand, then two people are walking towards each other through the crowd as if they had been called by name.',
        'Then you see it. [[cabeceo|A look. A nod.]] A whole contract, signed across ten metres of darkness, and if one of them declines, nobody but the two of them will ever know. Your mother would have approved. A cut you can’t see.',
        'Ramiro Sosa is leaning on the parapet at the far end, without his glasses. He is watching the dancers. Then he is watching you.',
      ],
      choices: {
        look: 'Hold his gaze and wait for the nod',
        ask: 'Cross the floor and ask him out loud',
        sit: 'Stay on the stone and listen until the last song',
      },
    },
    quaydance: {
      title: 'Ten metres of darkness',
      text: [
        'You don’t look away. At the third second you want to laugh, at the fifth you want to run. At the seventh you remember that he isn’t wearing his glasses and may not be able to see you at all. That is when his head tilts, barely, towards the floor.',
        'You nod.',
        'The dance lasts three minutes, and there is hardly one in which you don’t make a mistake. But between two mistakes a space opens, eight bars wide, and in it there is no Gordon, no page, no eleven weeks. There is a shoulder that smells of talc, and water knocking against stone.',
        '“Who taught you to look like that?” he asks when the music stops.',
        '“It’s my job.”',
        '“Your job is to look without being seen.” He takes the ticket out of your hand and writes an address on the back of it, beside something scribbled in pencil that you hadn’t noticed until now. “Tomorrow at eight. In shoes you don’t hate.”',
      ],
      choices: {
        thank: 'Thank him, without a single joke',
        joke: '“What if I hate all my shoes?”',
      },
    },
    lesson: {
      title: 'The first lesson',
      text: [
        {
          when: { flag: 'asked' },
          text: '“No,” he answered on the quay, in front of everyone. Then he took out a pencil and wrote you an address. “That isn’t how one asks here. Come and I’ll teach you.”',
        },
        {
          when: { flag: 'sat' },
          text: 'At dawn, when the tape player fell silent, he came over to your stone himself. “You’re the only person tonight who didn’t want anything,” he said, and wrote you an address.',
        },
        'The studio is on the fourth floor in Belleville, above a handbag workshop, and the whole street smells of leather. A parquet floor, a mirror, six chairs that don’t match. Ramiro puts on no music.',
        '“Step onto your left foot.”',
        'You step.',
        '“No. You’re thinking about your left foot. Step.”',
        'Forty minutes go by. In that time you do one thing: you [[cambio-de-peso|move your weight]] from one foot to the other. It isn’t dancing yet, it isn’t even walking, and it is the hardest thing you have done in years, because there is nothing in it to direct.',
        '“Do you know what’s wrong with you?” he says from behind you. “You’re always half a step ahead of yourself. Who are you in such a hurry to get past?”',
        'The metro goes by beneath the building. The six chairs shiver, each in its own voice.',
      ],
      choices: {
        close: 'Close your eyes and give in to the floor',
        why: '“And where are you when you dance?”',
        metro: 'Listen to the metro and shift your weight along with it',
      },
    },
    walk: {
      title: 'Walking',
      text: [
        'For three weeks you walk. Forwards, backwards, past the mirror and back again. Gordon rings, then sends a telegram, then his secretary rings, in a voice meant for hospitals.',
        'You have rented an attic room with a view of chimneys. At night you practise in the corridor, which is exactly nine steps long. The woman downstairs bangs on her ceiling with a broom, and on the third evening you realise she is banging in time. On the fourth you are late on purpose, and the broom waits for you.',
        '“[[caminata|The walk]] is everything,” says Ramiro. “The rest is a way of apologising because you can’t walk.”',
        'Today, for the first time, he puts on music. The bandoneon takes a breath. Ramiro opens his arms and stays like that, without a step in your direction. He is waiting for you to come.',
      ],
      choices: { dance: 'Step into the embrace and go' },
    },
    walkgood: {
      title: 'Eight bars',
      text: [
        'The mirror disappears first. Then the room. What remains is a chest, a breath, a floor.',
        'You can’t say when you stopped waiting for the next step and began simply to be in it. You reach the corner and turn, though neither of you decided to. At the fifth bar you notice that your face is wet, and that you don’t mind. You hadn’t cried since March. You had thought you were one of those people it doesn’t happen to.',
        'The music ends. You stand there. Ramiro doesn’t open his arms at once, and you both notice.',
        '“That,” he says, and goes to switch off the tape player, although the tape player has already switched itself off. “That was walking.”',
      ],
      choices: {
        stay: 'Say nothing. Stay in the silence a little longer',
        notes: 'Write it all in your notebook while you still remember',
      },
    },
    walkfall: {
      title: 'Floor',
      text: [
        'You last five bars. On the sixth it occurs to you that you are lasting, and you tread on Ramiro with the full weight of European cinema.',
        'You go down together. One of the six chairs does not survive.',
        'You lie on the parquet looking at the ceiling. There is a damp stain up there in the shape of Africa. Ramiro lies beside you and looks at it too.',
        '“Do you know when you started falling?” he says. “When it got good.”',
        'You think about that. You think about a morning in March when you woke up happy, and only then did the phone ring from Sofia. Ever since, when something is good, you listen for it.',
        'The metro goes by. The floor keeps time without you.',
      ],
      choices: {
        laugh: 'Laugh. Once you start you can’t stop',
        again: 'Get up and raise your arms: “Again.”',
      },
    },

    // -------------------------------------------------------- 3. The bargain
    mirror: {
      title: 'The man in the photograph',
      text: [
        'September. You dance every day. Your knees know things you don’t know yet.',
        'Beside the mirror hangs a photograph: the same hall, the same two people. You do your best not to look at it, until one afternoon Ramiro follows your eyes.',
        '“My father. Anselmo Sosa, El Zurdo. The only great dancer who ever led from the left. Nobody has managed to copy him. I tried for five years, in front of this mirror, from this photograph.”',
        '“And what did he say?”',
        '“Nothing. He watched from the doorway.” Ramiro touches the frame without straightening it. “I never saw him dance. He used to say his knees had stayed behind in Buenos Aires. Only once he said: ‘It’s not from there.’ I thought he meant my shoulder.”',
        'He is silent, then adds:',
        '“There was a film once. It’s lost. I’d give one of my shoes to see it.”',
        '“Only one?”',
        '“I need the other.”',
        {
          when: { flag: 'can' },
          text: 'The can is under your bed, wrapped in a jumper. Since June you have been waiting for the right moment, and it has always been yesterday.',
        },
        {
          when: { flag: 'frame' },
          text: 'The frame is in your wallet, between your identity card and the ticket. Since June you have been waiting for the right moment, and it has always been yesterday.',
        },
      ],
      choices: {
        hands: 'Look closely at the hands in the photograph',
        show: 'Show him what you brought from London',
        silent: 'Say nothing. You want to know exactly what you’re holding first',
      },
    },
    photo: {
      title: 'The open side',
      text: [
        'Your body knows this by now, because Ramiro teaches his pupils the ordinary way and keeps the left side for the stage. The leader’s right arm goes round the partner. The left is open, held out to the side, and in it lies the other’s right hand.',
        'In the photograph the open left arm is hers.',
        'Left-handed, says the legend. You take out the loupe. The woman’s right palm lies on his back, quite calm, the fingers a little apart, as if on the neck of a horse she has known for years. That is not how a person holds on when they are being led.',
        '“Who’s the woman?” you ask.',
        '“Nobody,” says Ramiro. “A partner.”',
        'The answer comes so quickly that it must be somebody else’s. You can tell it has been worn before.',
      ],
      choices: {
        show: 'Show him what you brought from London',
        silent: 'Say nothing. This is not ready to be spoken',
      },
    },
    shown: {
      title: 'Between finger and thumb',
      text: [
        {
          when: { flag: 'can' },
          text: 'You go up to the room with the chimneys and come back with the can. You unroll the first metre against the window and hand him the loupe.',
        },
        {
          when: { flag: 'frame' },
          text: 'You take the frame from your wallet and hand him the loupe. He holds it up to the window with two fingers, and the whole hall fits between his finger and his thumb.',
        },
        'For a long time he says nothing. Then he sits down on the floor the way children do, all at once.',
        '“He’s breathing,” he says.',
        '“Who?”',
        '“My father. In the photograph he isn’t breathing.”',
        'You tell him everything: the basement, the oranges, the white screen. About the ticket, you say you don’t know. About the thing you think you saw, you say that you only thought so.',
        '“Eleven seconds,” he repeats. “Then we’ll find them. You’ll teach me cinema. I’ll teach you tango. The film will be about him, and I’ll be in it.”',
        'He holds out his hand from the floor.',
      ],
      choices: {
        shake: 'Shake his hand: “Deal”',
        nopromise: '“I’ll look for them with you. I can’t promise you a part.”',
      },
    },
    silent: {
      title: 'His idea',
      text: [
        'You say something about the lighting in the photograph. He nods. The lie is small and smooth as a pebble, and you are surprised how easily it goes down.',
        'After the lesson Ramiro winds up the cable of the tape player, for longer than the cable is long.',
        '“I want to propose something.” He doesn’t look round. “I want to be in a film. A real one. Not dancing for decoration behind somebody who’s shooting. I want you to look at me the way you looked that first night.”',
        '“And what do I get?”',
        '“Me. Every day. Until you stop overtaking yourself.”',
        'He holds out his hand.',
        {
          when: { flag: 'can' },
          text: 'Under your bed, six streets from here, lie three minutes of his father. You could swear you can hear them rattling.',
        },
        {
          when: { flag: 'frame' },
          text: 'One frame weighs what one frame weighs, which is nothing. You can feel it through the wallet, through the bag and through your whole coat.',
        },
      ],
      choices: {
        shake: 'Shake his hand: “Deal”',
        nopromise: '“Teach me. I can’t promise you a part.”',
      },
    },
    sunday: {
      title: 'Sunday',
      text: [
        'On Sundays the handbag workshop is silent, and the studio smells of leather and burning. Ramiro is cooking. He has poured you some mate and is explaining, with great severity, that one does not stir the straw.',
        'He tells you about Buenos Aires. About the avenues, about the café on the corner where the old men play dominoes, about the smell of summer in December. He tells it well, with his hands. You watch him the way you watch an actor at an audition, and somewhere around the dominoes you understand what is bothering you. Every street in his story has only one side. The side they photograph for postcards.',
        'His father’s shoes are standing on the windowsill. The soles are worn white.',
        '“All his life he saved money on shoes,” says Ramiro. “And every October he sent me to the post office with a parcel. Flat as a book. To Buenos Aires. ‘A debt,’ he’d say. ‘Don’t ask.’”',
      ],
      choices: {
        parcel: 'Ask',
        city: '“When were you last in Buenos Aires?”',
      },
    },
    parcels: {
      title: 'Printed matter',
      text: [
        '“I was six the first time,” says Ramiro. “They used to stand me on a crate to reach the counter. The woman would ask what was inside. I’d say, ‘A debt.’ She’d write ‘printed matter’.”',
        'Twenty-nine Octobers. The address was only two letters and a district: D. R., Boedo. Once, when he was twelve, he peeled up one end.',
        '“And?”',
        '“Soles. One pair, women’s, the finest leather in Paris.” He turns the straw that must not be turned. “I decided I had a sister somewhere. Then I decided not to ask. Then he died. That October I walked past the post office, and something in me climbed up on the crate and had nothing to hand over.”',
        'You both look at the windowsill. For close on thirty years a man sent soles across an ocean and walked about with holes in his own.',
      ],
      choices: {
        city: '“And when were you last there?”',
        go: 'Do the washing-up with him, without talking',
      },
    },
    saintdenis: {
      title: 'Saint-Denis',
      text: [
        'He takes a sip. The mate is finished, but he goes on drinking.',
        '“I’ve flown over it,” he says at last.',
        'You wait. It was he who taught you to wait.',
        '“I was born in Saint-Denis. Twenty minutes on the metro. My Spanish is my father’s, and my father more or less stopped speaking when I was nine. A newspaper wrote that I was Argentine, and I didn’t ring up to correct them. Then the others wrote it too. Now it’s on the poster. I’ve got a special accent for interviews.”',
        'He smiles crookedly.',
        '“I must be the only child in Saint-Denis who was taught to be homesick for a place he’d never been.”',
        '“My first contract in London left off the last letter,” you say. “Velin instead of Velina. I didn’t ring up either.”',
        '“Do you miss it?”',
        '“Only when I sign things.”',
        'He finishes the nothing in the mate.',
        '“So why don’t you go?” you ask.',
        '“Because there they’d know me by the second bar.”',
      ],
      choices: {
        parcel: '“What was in the parcels?”',
        go: 'Do the washing-up with him, without talking',
      },
    },
    cecile: {
      title: 'Cécile’s shoes',
      text: [
        'Cécile comes for her shoes when Ramiro is out. Eight pairs. She packs them in the suitcase heels inwards, quickly, like someone who has rehearsed.',
        '“I’m leaving,” she says. “He doesn’t know yet. He’ll say I don’t understand tradition.” She tugs at the zip. “Six years I’ve followed him, and he has never once got lost. That’s his illness. People who never get lost never ask.”',
        'She sits down on the suitcase. Up close she is younger, and more tired. She looks at the cord round your neck, at the loupe, then at your shoes.',
        '“Could you see all right from the third row?” she asks.',
        'And before you can think of an answer, she takes from her coat an envelope with Argentine stamps.',
        '“This came two years ago, after the funeral. Ramiro threw it away without opening it. I took it out of the bin. I suppose because the handwriting is so angry.”',
        'Sender: D. Roca, Salón Aurora.',
      ],
      choices: {
        who: '“How do you know which row I was in?”',
        take: 'Take the letter',
        leave: '“You should be the one to give it to him.”',
      },
    },
    trunk: {
      title: 'The lining',
      text: [
        '“Because I chose it,” says Cécile.',
        'She tells it the way you count a step. When Anselmo died he left one trunk. Ramiro took the shoes and gave orders for the rest to be thrown out. She carried the trunk down the stairs, heard something rolling about inside, and slit the lining. A can. In the can, a reel. She watched it alone, at night, in the cutting room of an Englishman who was editing their show for television.',
        '“Toby,” you say.',
        '“Four times I tried to tell Ramiro. Each time he put up his hand: ‘Cécile, the pause is mine.’” She shrugs. “So I thought: he needs someone who knows how to look and isn’t his partner. I asked Toby if he knew a person like that.”',
        'So it wasn’t you who found it. All summer long you have been walking along convinced that you were choosing the way, and half a beat ahead of you there was a woman in small print.',
        '“You’re leading,” you say.',
        '“I follow,” Cécile corrects you, and for the first time she smiles. “I just do it earlier.”',
      ],
      choices: {
        take: 'Take the letter',
        leave: '“You give it to him. This time he won’t put up his hand.”',
      },
    },
    offer: {
      title: 'Three weeks',
      text: [
        'Ramiro learns about Cécile from a note. He reads it standing up. Then he folds it in four, in eight, in sixteen, until the paper refuses.',
        '“The new show opens in three weeks,” he says. “It’s sold out.”',
        'He looks at you. You understand before he says it, and your knees have understood before you.',
        '“No,” you say.',
        '“I haven’t asked yet.”',
        '“I’m forty-four, and until June I couldn’t stand on one leg.”',
        '“And now you can.” He leaves the note on the windowsill, beside the shoes. “Plenty of people know the steps, Nora. I need someone who listens.”',
      ],
      choices: {
        accept: '“All right. Before I come to my senses.”',
        condition: '“All right. But in the third tango, I lead.”',
        refuse: '“No. You need Cécile, and I need an answer.”',
      },
    },
    rehearsal: {
      title: 'Do nothing',
      text: [
        '“You’re doing too much.”',
        '“I’m doing what you show me.”',
        '“I’m not showing you, I’m leading you! Do nothing.”',
        '“Nothing is a very detailed instruction, Ramiro.”',
        {
          when: { flag: 'condition' },
          text: 'Your tango is the third one. He rehearses the first two, and every day, by coincidence, there is no time left for yours.',
        },
        'Day twelve. Plasters on your heels, ice in a sock. In the [[ocho|ocho]] he turns half a beat early, you stumble, and once again it is your fault. For eighteen years you were the person who says “again”. You have said it to actors with a fever, to children, to a horse. It never occurred to you to wonder what it sounds like from the other side.',
        '“Again,” says Ramiro.',
        'Like that.',
        'The music goes back to the beginning. He opens his arms.',
      ],
      choices: {
        yield: 'Let go. Try to do nothing, and mean it',
        resist: 'Stop halfway: “You’re leading me where there’s no room for me.”',
        silence: 'Switch off the tape. Suggest dancing it without music',
      },
    },

    // ----------------------------------------------------- 4. Who is leading
    wings: {
      title: 'The wings',
      text: [
        'Dark. It smells of dust, hairspray and other people’s fear. Through the gap in the curtain you can see the front row: people fanning themselves with programmes.',
        'Ramiro stands beside you in his father’s shoes. They pinch, the soles are worn through, and he can feel every board. He has never told you so. You know because for months you have been listening to his steps.',
        '“If you get lost,” he whispers, “don’t look for the step. Look for me.”',
        'You would like to ask who you should look for if he gets lost. But the bandoneon is already taking its breath, and the curtain draws back like an eyelid.',
      ],
      choices: {
        withhim: 'Find his breath and go with it',
        alone: 'Find the floor beneath you and go from there',
      },
    },
    applause: {
      title: 'Eight hundred people',
      text: [
        'The light is so strong that the audience vanishes, and thank God.',
        'The first tango is fear. The second is work. For the third you have no word in any of your languages. Your foot writes a [[ocho|figure eight]] on the boards, and you watch it with interest, like somebody else’s handwriting that you are slowly beginning to make out.',
        {
          when: { flag: 'condition' },
          text: 'Halfway through the third he remembers the agreement. You feel his hand loosen on your back, hesitate, and for eight bars you lead. Eight. At the ninth he takes it back, carefully, the way you take a glass from a child.',
        },
        'Then the roar. Ramiro bows and you bow. He lifts your hand high, lets go of it, takes a step forward and bows once more. Alone.',
        'A small step. It may be habit. The audience doesn’t notice.',
        'You have earned your living all your life by noticing.',
      ],
      choices: { follow: 'Go out with him into the night' },
    },
    stumble: {
      title: 'A second and a half',
      text: [
        'It happens in the second tango. He leads a [[sacada|sacada]], you hear something else in the music, and for a second and a half nobody is holding anybody.',
        'A second and a half onstage is a whole film. You see a woman in the third row, on the aisle, stop fanning herself. You see Ramiro’s face, and there is no anger in it. There is a child whose hand has been let go in a crowd.',
        'Then the child is gone. He seizes you, too hard, and finishes the dance on his own, with you in his arms.',
        'The audience claps. The audience thinks it was deliberate. He bows and does not look at you.',
      ],
      choices: { follow: 'Go out with him into the night' },
    },
    bridge: {
      title: 'The bridge',
      text: [
        'Rain. You walk side by side without touching, and for the first time you are not in step.',
        '“You were dancing for yourself,” he says in the middle of the bridge.',
        '“Somebody had to.”',
        '“Tango is for two!”',
        '“Then why did only one person take the last bow?”',
        {
          when: { all: [{ flag: 'secret' }, { flag: 'frame' }] },
          text: 'He reaches into your bag for the umbrella and pulls out your wallet. The frame falls on the wet stone. Ramiro lifts it to the lamp and is silent for a long time. “Since when?” he asks. “Since June,” you say. You wish he had shouted.',
        },
        {
          when: { all: [{ flag: 'secret' }, { flag: 'can' }] },
          text: '“This morning I went up to fetch your umbrella,” he says without looking at you. “It was under the bed. Next to a can.” The river goes by. “Since when, Nora?” “Since June,” you say. You wish he had shouted.',
        },
        {
          when: { flag: 'deal' },
          text: '“You wanted a scene for your film,” says Ramiro, and spreads his arms in the rain. “Here’s your scene.”',
        },
        'The water runs underneath and takes no one’s side. You are searching for the thing that ought to be said, and you can feel somebody inside you already editing the conversation: lose that, that’s redundant, we’ll put music here.',
      ],
      choices: {
        pause: 'Take the pause. Stay, breathe, and don’t fill the silence',
        sign: 'Tell him what is written over the door in the frame',
        sorry: 'Apologise for what is your fault. Only for that',
        walk: 'Walk to the end of the bridge without turning round',
      },
    },
    bridgesign: {
      title: 'Not from there',
      text: [
        '“The film isn’t flipped,” you say.',
        '“You want to talk about the film now?”',
        '“Over the door it says SALIDA. You can read it. Your father wasn’t left-handed, Ramiro. Look whose arm is open.”',
        'You watch the thought go into him and search for somewhere to sit. For five years he taught his body to work backwards so that it would resemble this man. He built a show out of him, a name, a way of walking.',
        '“‘It’s not from there,’” he says quietly. He isn’t saying it to you. He is saying it to someone standing in the doorway of a room, watching a boy in front of a mirror.',
        'Then, more quietly still:',
        '“Who is she?”',
        '“I don’t know.”',
        'He turns and walks away. At the end of the bridge he stops, as if waiting to be led. Nobody leads him. He goes round the corner.',
      ],
      choices: { letgo: 'Let him go' },
    },
    phone: {
      title: 'Scissors',
      text: [
        {
          when: { flag: 'refused' },
          text: 'Ramiro rings Cécile. She comes back for one night only, for twice the fee and her name in letters the same size as his. You watch them from the third row. At the bow he takes a step forward, stops, goes back and takes her hand. He isn’t angry with you. He is polite, which is worse.',
        },
        {
          when: { noFlag: 'refused' },
          text: 'For three days the phone is silent. The room with the chimneys is just a room. In the evenings you go out into the corridor and take nine steps, and nobody bangs from below.',
        },
        {
          when: { all: [{ flag: 'refused' }, { flag: 'secret' }] },
          text: 'After the show you leave him a note. Three lines: what you have been carrying since June, where it came from, and that you were ashamed. He doesn’t answer, but in the morning the photograph beside the mirror has been turned to face the wall.',
        },
        {
          when: { flag: 'can' },
          text: 'A few days ago you sent the can to Toby. He wanted to see the end of it, and you wanted to sleep. Only one of the two worked out.',
        },
        'Toby rings at dawn.',
        '“Are you sitting down? I gave the end of the reel to a lab. It isn’t torn. It’s been cut. With scissors, exactly between two frames.”',
        'You can hear him peeling something.',
        '“What is she doing in the last frame?” you ask.',
        '“Who?”',
        '“The woman. When they cut her off.”',
        'A long silence, a rustling, the click of a switch.',
        '“Breathing in,” says Toby.',
        'You lean your forehead against the cold window. Don’t cut the movement, cut the breath before it. The person with the scissors knew either the trade or the woman. People like that don’t throw away what they have cut.',
        {
          when: { clue: 'letter' },
          text: 'On the table is the envelope. D. Roca, Salón Aurora. The handwriting is still angry.',
        },
        {
          when: { noClue: 'letter' },
          text: 'You turn over the ticket from the can. On the back, in pencil, almost rubbed away: Salón Aurora, Boedo.',
        },
        'You count your money. It will buy one ticket to Buenos Aires. It will buy two, if you live on bread until Christmas.',
      ],
      choices: {
        ticket: 'Buy two tickets and slide one under Ramiro’s door',
        alone: 'Buy one ticket',
      },
    },

    // ------------------------------------------------------ 5. Salón Aurora
    arrival: {
      title: 'Jacaranda',
      text: [
        'November here is spring. You step off the bus and the city is violet. The jacarandas are in flower over the avenues, the blossom falls on taxis and newspaper kiosks, and nobody sweeps it up, because that would be rude.',
        {
          when: { flag: 'ticket' },
          text: 'The seat beside you stayed empty across the entire ocean. The stewardess served it dinner all the same.',
        },
        {
          when: { all: [{ flag: 'confessed' }, { noFlag: 'refused' }] },
          text: 'You look for the sides of the streets that aren’t on the postcards. There is washing. There is a dog asleep on a zebra crossing. You memorise it so you can tell him, and only then remember that you aren’t speaking.',
        },
        {
          when: { all: [{ flag: 'confessed' }, { flag: 'refused' }] },
          text: 'You look for the sides of the streets that aren’t on the postcards. There is washing. There is a dog asleep on a zebra crossing. You memorise it, to tell him when he stops being polite to you.',
        },
        'The boarding house in San Telmo has one bathroom and seven cats. At the desk there is a parcel waiting from Toby: the can with the reel. “Take it back where it came from,” says the lid.',
        '“The Aurora?” The landlady raises her eyebrows. “Is it still open? Only people who can’t sleep go there.”',
        'You unroll a metre of film against the lamp. The woman takes your loupe as if she had been waiting all her life for someone to hand her a loupe.',
        '“Well, look at that. The one in the corner is Oscar Levi. He mends bandoneons two blocks from here. He’s deaf in one ear, so talk to the other.”',
        'You bend closer. And there he is, in the dark behind the column, a man with a bandoneon. You have looked at this frame a hundred times.',
      ],
      choices: {
        levi: 'Find Oscar Levi',
        salon: 'Go straight to Salón Aurora',
      },
    },
    levi: {
      title: 'The good ear',
      text: [
        'The workshop is full of bandoneons in pieces. Bellows lie along the shelves, folded and dusty, like the lungs of people who left in a hurry.',
        'You hum the melody you have never heard, only seen, in four shoes. At the third bar the old man raises a hand. He picks out an instrument, sets it on his knee and corrects three of your notes.',
        '“I was twenty-three,” he says. “I played it seven times that day, they kept wanting another take. The director was happy with the first. She wasn’t.”',
        '“What’s the tango called?”',
        '“There’s no record of it. I wrote it for that night and for no other.” He closes the bellows and the instrument sighs. “La zurda.”',
        '“El zurdo,” you correct him. “The left-handed man.”',
        'Oscar Levi turns his good ear towards you, as if you were the one who couldn’t hear.',
        '“La,” he says. “La zurda. The left-handed woman, señora. I ought to know who I wrote it for.”',
        'And since you say nothing, he adds, to the instrument now:',
        '“She knew too. Nothing came of it. A tango came of it.”',
      ],
      choices: { salon: 'Go to Salón Aurora' },
    },
    salon: {
      title: 'Salón Aurora',
      text: [
        'Eleven at night. A staircase, a curtain, a cashier with her knitting. Then the same hall. The same columns, the same door. The sign above it still glows, only without its L.',
        'Nobody here is dancing for you. The couples move round the [[ronda|ronda]] like slow water in a jug. They do almost nothing, and you can’t take your eyes off them. In Paris you saw how people show that they are listening. These people are just listening.',
        'Men sit on one side, women on the other. Here Ramiro Sosa means nothing. Neither does Nora Velin, and to your surprise this is pleasant, like taking off your shoes. At the bar sits Don Héctor, the oldest of them all, watching the floor the way other people watch television.',
        'By the entrance, behind a wooden counter, a woman with short white hair takes your coat and hands you a tag. 57. She looks at your shoes before she looks at your face.',
      ],
      choices: {
        glance: 'Sit down and look for someone’s eyes across the hall',
        wait: 'Sit down and wait to be asked',
        coat: 'Stay by the coat check',
      },
    },
    waiting: {
      title: 'Nothing happens',
      text: [
        'A [[tanda|tanda]] goes by. Then a cortina, thirty seconds of silly music, and everyone goes back to their seats. Then another tanda. And another.',
        'Nobody asks you. At first you are ashamed. Then you are furious: with them, with your shoes, with Gordon, with whoever invented chairs. Some time around one in the morning the fury comes to an end, the way a cigarette does, and you simply watch.',
        'And you begin to see. The old lady in green who always comes in on the second bar, because on the first she is greeting someone who is no longer there. The two brothers who don’t speak and have never once collided. The woman at the coat check who stands behind her counter with nobody watching, and through every song moves her weight from foot to foot.',
        'Always one breath before the beat.',
      ],
      choices: { coat: 'Go over to her' },
    },
    milonguero: {
      title: 'A tanda with Don Héctor',
      text: [
        'He is eighty at least, smells of lavender and is a head shorter than you. He takes you in his arms as if you were something that has at last been returned to him.',
        'Four tangos. He doesn’t do a single figure. He walks, he breathes, and he [[pausa|stops]] when the music is thinking. In the third you notice that you are crying onto a stranger’s jacket, and that nobody minds, least of all the jacket.',
        '“They taught you in France,” he says between two songs. “A lot of leg.” Then he smiles. “But you wait well. Where’s that from?”',
        '“From Ramiro Sosa. El Zurdo’s son.”',
        'Don Héctor laughs for a long time without a sound, his shoulders bouncing under your hand. He nods towards the coats.',
        '“The woman over there taught all of us, señora. Anselmo too. Anselmo most of all. He was slow.”',
      ],
      choices: { coat: 'Go to the woman at the coat check' },
    },
    coatcheck: {
      title: 'Number 57',
      text: [
        '“You stand on both your feet,” says the woman, without looking up from the hangers. “Most foreigners stand on one and apologise with the other. Who taught you?”',
        'You say the name. Her hand stops on somebody’s coat.',
        '“Sosa,” she repeats. “So they put it on posters now.”',
        'Among the coats, on a nail, hangs a pair of women’s dancing shoes. The leather is cracked like an old photograph. The soles are almost new.',
        {
          when: { clue: 'soles' },
          text: 'The finest leather in Paris. A boy on a crate holds out a flat parcel to a woman, and she writes “printed matter”. You hold on to the counter.',
        },
        'On her lapel is a badge like the ones all the staff wear. Delfina.',
      ],
      choices: {
        letter: 'Give her the letter Ramiro never opened',
        frame: 'Put the can with the reel on the counter',
        name: '“You were the one leading.”',
      },
    },
    letter: {
      title: 'Four lines',
      text: [
        'She takes the envelope and sees at once that it has never been opened. She isn’t hurt. She nods like someone who has won a bet she had hoped to lose. She tears it open herself and hands it to you.',
        '“This year the soles did not come, so Anselmo is dead. Your father owed me eleven seconds and was paying them off in leather. I owe him the same and have nothing to pay with. The table by the column is reserved, Thursday. D. R.”',
        '“I’ve kept it for two years,” says Delfina. “The regulars decided I was waiting for a man. I didn’t put them right. It was true, only I didn’t know how old he was.”',
        'She takes the shoes down from the nail and puts them in a supermarket bag, with care, heels inwards.',
        '“I close at four. You can carry my things.”',
      ],
      choices: { go: 'Take the bag' },
    },
    delfina: {
      title: 'The mate tin',
      text: [
        'Her kitchen in Boedo is the size of a lift. There are two objects on the table: a pair of scissors and a mate tin.',
        '“A studio was looking for a star,” says Delfina. “They gave us a test. Anselmo was beautiful and I was good. They liked us. Then somebody cleverer than the rest saw who was leading whom. It went quiet. And the director said: we’ll put that he’s left-handed. They gave him a nickname. They gave me the coats.”',
        'She washes two cups that are clean.',
        '“He took the nickname to Paris. From the first October the soles began to come. Thirty-eight pairs, without a line. He couldn’t write. What he could do was be late.”',
        '“But they wear out,” you say. “The shoes. Every year.”',
        '“At four everybody goes home,” says Delfina. “And the music’s paid for until five.”',
        'She lays her palm on the tin.',
        '“I cut off the ending. It was the only place where we were both telling the truth, and I wasn’t going to leave it to people who would make use of it. I won’t show it to you. I’ll dance it for you. Decide which side you’re going to stand on.”',
      ],
      choices: {
        lead: '“I’ll lead.”',
        follow: '“Lead me.”',
      },
    },
    leading: {
      title: 'To lead',
      text: [
        'Your right hand settles on her back. You take a step and drag her along like a wardrobe.',
        '“That was an order,” says Delfina. “I’m sixty-three, I’ve heard enough of them. Offer me something. Then wait and hear what I say.”',
        'You try again. You offer. You wait. She answers with something else, something better than what you had in mind, and your next step is born out of it. For eighteen years you have filmed people and asked them to land exactly on the little cross of tape on the floor. Now there is no cross.',
        '“There,” she says. “You lead with your ears.”',
        'Between the stove and the fridge, without stopping, Delfina lifts your hand from her back and lays hers on yours. [[intercambio|The exchange]] has no seam. She is already leading you, and you haven’t yet understood that you are not.',
        '“That’s where the reel ends,” she says.',
      ],
      choices: { tin: 'Take a breath' },
    },
    following: {
      title: 'To follow',
      text: [
        'She leads you between the stove and the fridge, and suddenly there is room enough.',
        'With Ramiro, following meant guessing, an exam in which the questions keep changing. Here nobody is examining you. Delfina offers and waits, really waits, to see what you will do. Only now do you understand that Ramiro’s pause, the one that goes on too long, that makes the audience gasp and Cécile count, was meant to be a question.',
        '“Following isn’t doing as you’re told,” she says over your shoulder. “It’s an answer. If nobody answers, the one in front is just out for a walk by himself.”',
        'Then, without stopping, she takes your left hand, places your right on her back, and now you are the one leading. [[intercambio|The exchange]] has no seam. You haven’t even had time to be frightened.',
        '“That’s where the reel ends,” she says.',
      ],
      choices: { tin: 'Take a breath' },
    },
    tin: {
      title: 'Eleven seconds',
      text: [
        'Outside it is getting light. Delfina pushes the tin across the table.',
        'Inside, coiled as small as a coin, lie two hundred and sixty-four frames. You hold them up to the window and settle your mother’s loupe over them.',
        'They are standing. He bends his head and asks her something. She laughs. A foot leaves the floor. And somewhere between two frames, in the thin black line that nobody ever sees, the arms change places. You go back. You look again. The dance doesn’t so much as blink.',
        '“What did he ask you?”',
        '“If I wasn’t tired of carrying us both.”',
        '“And?”',
        '“I gave him my other hand.” Delfina tops up the mate. “From there on, he led. He led nicely. I loved him, and he chose the nickname. People choose stupider things.”',
        'You are holding the ending with two fingers. With it, Ramiro’s show, the shoes, the five years in front of the mirror all turn into a different story. It is a truer one. You don’t know if a person can dance in it.',
        '“Take it,” says Delfina. “I’m tired of looking after it. Tonight I’m going to dance.”',
      ],
      choices: {
        splice: 'Splice the ending onto the reel, where it belongs',
        keep: 'Leave it in the tin until Ramiro has seen it',
      },
    },
    fax: {
      title: 'Fax',
      text: [
        'At the boarding house there is a fax waiting for you. One of the cats has already walked across it.',
        '“NORA. TOBY SHOWED ME THE THREE MINUTES. FORGET ‘GLASS’. WE’RE MAKING ‘EL ZURDO’. THE SON PLAYS THE FATHER. ONE MAN, ONE LEGEND, CLEAR WHO’S LEADING. FOR THE WOMAN WE’LL FIND SOMEONE PRETTY. SIGN BY FRIDAY. GORDON”',
        'There is a sum at the bottom. The cat sits down on it, and you can still see it.',
        {
          when: { flag: 'bluff' },
          text: '“I’ve got the dance,” you told him in June. Well, now you have. Gordon was the only one who believed you, and he has come to collect.',
        },
        {
          when: { flag: 'deal' },
          text: 'You shook Ramiro’s hand before you knew what you were promising. A part. Here it is, a whole part, with his face and somebody else’s name on top.',
        },
        'You stand there for a long time. You think about a desk with eleven notches, and about how not one of the people who left out your mother’s name was a bad man. It just had to be done by Friday.',
      ],
      choices: {
        refuse: 'Write “No” across the whole page and send it back',
        pocket: 'Fold it and put it in your pocket',
      },
    },

    // -------------------------------------------------------- 6. Last tanda
    returns: {
      title: 'A man with a suitcase',
      text: [
        'Thursday, Salón Aurora. The table by the column is reserved. Next to the table is a suitcase, and next to the suitcase Ramiro Sosa, in a crumpled shirt and glasses, is looking at the sign without its L.',
        {
          when: { flag: 'ticket' },
          text: '“The ticket was for last week,” he says. “I changed it twice. The first time for later.”',
        },
        {
          when: { noFlag: 'ticket' },
          text: '“I sold my car,” he says. “It was a bad car.”',
        },
        {
          when: { flag: 'confessed' },
          text: '“At passport control they asked if it was my first time.” He takes off his glasses, wipes them, puts them back on. “I said yes, Nora. In Spanish. The man didn’t even look up.”',
        },
        '“You can read it,” he says, nodding at the door. “I’ve looked at that photograph all my life and I never read it.”',
        'Behind the counter Delfina is taking coats. She has seen him. He hasn’t seen her yet. In your bag the tin weighs as much as a small heart.',
        '“Did you find them?” asks Ramiro.',
      ],
      choices: {
        tell: 'Tell him everything, right here beside the suitcase',
        delfina: 'Take him by the elbow and lead him to the coat check',
        lie: '“No. There’s nothing left.” He needs the legend more than the truth',
      },
    },
    absent: {
      title: 'Long distance',
      text: [
        'Salón Aurora has one telephone, on the wall by the toilets. You dial Paris. It is morning there.',
        '“I’m rehearsing,” says Ramiro. The metro passes behind his voice, and you can hear the chairs shiver. “With a new partner. She’s very exact.”',
        '“Ramiro, I’ve found the ending.”',
        'The line crackles. The ocean joins the conversation and sits down between you.',
        '“I don’t know if I want it,” he says. “I’ve got a performance tomorrow. I have to go out there and be him. Do you see? If you tell me, tomorrow I’ll have to go out there and be me.”',
        'At the other end somebody puts on the music. You hear the opening bars, and you hear Ramiro not moving.',
      ],
      choices: {
        tell: 'Tell him. The legend’s name is Delfina',
        listen: 'Say nothing. Turn the receiver towards the hall and let him hear it',
        lie: '“Nothing to worry about. He was exactly what you think he was.”',
      },
    },
    lasttanda: {
      title: 'The last tanda',
      text: [
        'Delfina and Ramiro stand on either side of the counter. She hands him a tag. He hands her his coat. They look at the coat for a long time. Then she says something, he laughs through his tears, and for a moment he is the very image of the man on the reel.',
        {
          when: { flag: 'spliced' },
          text: 'You watched the film on a tablecloth stretched between two columns. When the arms changed places, nobody gasped. “Well, at last,” said Don Héctor, and asked for it to be run again.',
        },
        {
          when: { noFlag: 'spliced' },
          text: 'Ramiro looked at the eleven seconds against the bar lamp, frame by frame, through your loupe. At the hundredth frame he stopped counting. At the last he said, “It’s from there.”',
        },
        'Twenty to four. The DJ leans in to the microphone.',
        '“Last [[tanda|tanda]], friends.”',
        'You don’t give the last tanda to just anyone. You save it. Oscar Levi sets the bandoneon on his knee and plays the first three notes. La zurda.',
        'Ramiro is looking at you across the whole hall. He doesn’t nod. He is waiting.',
      ],
      choices: {
        credits: 'Lay the nine frames side by side on the counter',
        lead: 'You nod. Tonight you lead',
        follow: 'Answer his look and step into the embrace',
        delfina: 'Turn to Delfina. This tanda is hers',
        camera: 'Take out the camera',
      },
    },
    lastalone: {
      title: 'The last tanda',
      text: [
        'You hang up the receiver. It is still warm.',
        'The table by the column is reserved and empty. Delfina looks at you and doesn’t ask. She puts down a glass of wine that nobody ordered, and with her sleeve she wipes away a crumb that isn’t there.',
        'Twenty to four. The DJ leans in to the microphone.',
        '“Last [[tanda|tanda]], friends.”',
        'You don’t give the last tanda to just anyone. You save it. Oscar Levi sets the bandoneon on his knee and plays the first three notes. La zurda.',
        'The floor empties. In the middle of it there is exactly enough room for one person who knows where she is standing.',
      ],
      choices: {
        delfina: 'Cross the hall and invite Delfina',
        camera: 'Take out the camera',
        alone: 'Walk out onto the floor alone',
      },
    },
    lost: {
      title: 'Lost',
      text: [
        'In the second tango you lose the beat. It slips away from you like a name you know.',
        'You are standing in the middle of Salón Aurora, the ronda is flowing round you, and the familiar thing rises in your chest: fix it, direct it, say “again”.',
        'Ramiro doesn’t pull you. He doesn’t rescue you. He stands there breathing, and for the first time since you met him it is written on his face that he doesn’t know what comes next either.',
        '“I’m lost,” he whispers.',
        '“So am I.”',
        'He says it as if someone had given him a present. The bandoneon holds the note and waits for you. Oscar Levi can wait a long time. He has waited forty-one years.',
      ],
      choices: {
        pause: 'Stay in the pause. Move when you both move',
        give: 'Close your eyes and give him the next step',
      },
    },

    // -------------------------------------------------------------- Endings
    end_exchange: {
      title: 'The Exchange',
      text: [
        'You offer a step. He answers with another.',
        'Somewhere in the second verse the arms change places. You won’t be able to say who started it. Neither will Don Héctor, who is watching from the bar and swears he didn’t blink.',
        {
          when: { flag: 'fax' },
          text: 'The fax is still in your pocket when you get home. You take it out and give it to the cats.',
        },
        'The film comes out two years later. There is no body on page three. Gordon watches it alone, in an empty screening room, and comes out with red eyes.',
        '“I couldn’t tell who was leading,” he says. “I kept waiting to find out. Then I forgot to wait.”',
        'The last eleven seconds are from 1957. Before them are another eleven, shot on your camera by the cashier of Salón Aurora, at four in the morning, one-handed, since her knitting was in the other. You splice them yourself, on your mother’s table. The cut falls exactly where the two women breathe in, one of them forty-one years after the other, and it can’t be seen. You sit in front of it until the glue has cooled. Your mother would have nodded. She would have asked why, if it can’t be seen, you are crying.',
        'In Spanish SALIDA means exit. In tango it is the name of the first step.',
      ],
    },
    end_embrace: {
      title: 'Jacaranda City',
      text: [
        'You close your eyes, so as to hear.',
        'Ramiro leads differently now. He offers and he waits. Once you are late on purpose, he is late with you, and you can feel him laughing without a sound, from a place under the ribs that he has never shown onstage.',
        'Your plane leaves on Sunday. On Sunday the jacarandas are in flower, and the two of you are at the market in San Telmo, arguing over the price of a chair. One more that doesn’t match.',
        {
          when: { flag: 'confessed' },
          text: '“Are you foreigners?” asks the stallholder. “I am,” you say. Ramiro thinks about it for so long that the man lowers the price.',
        },
        'No film comes out. A studio opens, with six and a half pupils (the half is eight years old and comes with her grandmother), above a handbag workshop, in Boedo this time. The sign on the door says “Sosa & Velin”. Every week somebody turns it over and writes “Velin & Sosa”. Nobody owns up.',
        'In October Ramiro buys a pair of women’s soles in the finest leather in the district, wraps them flat, and sends them through the post to an address two blocks away. Delfina signs for them, smells the leather and says they’re late.',
        'Your mother’s table arrives by ship in March. There are cups on it, sheet music, shoes. The bulb is on. It hasn’t been clean for years.',
      ],
    },
    end_zurda: {
      title: 'La Zurda',
      text: [
        'You walk past everybody’s eyes and stop in front of the coats.',
        '“Señora Roca,” you say. “I believe this one’s yours.”',
        'Delfina takes the shoes down from the nail. She does up the straps slowly, one, then the other. She comes out from behind the counter for the first time while there are still people there, and the hall opens in front of her the way water opens.',
        'She holds out her left arm. The open one. She leads you through four tangos, and by the end of the first everyone is standing, and by the end of the third they have sat down again, because they understand that it isn’t something to applaud. This time the old lady in green comes in on the first bar.',
        {
          when: { flag: 'fax' },
          text: 'On the back of the fax you write: “For the woman, I’ve found someone pretty.” Gordon doesn’t answer for three months. Then he sends half the money and a single sentence: “I for one can see who’s leading.”',
        },
        'The film is called “La Zurda”. Delfina Roca wears the same shoes to the premiere. A young journalist asks how it feels to have been discovered at last.',
        '“My boy,” she says, “I was never lost. You were looking somewhere else.”',
        'Hers is the first name in the credits. The second you added yourself, by hand, straight onto the film, and not one of the distributors dared to ask who Vera Velina was, or what she was doing there.',
      ],
    },
    end_camera: {
      title: 'Behind the Camera',
      text: [
        'The camera is cold and familiar and weighs exactly as much as it should.',
        'You stand by the column, where somebody stood in 1957. You don’t say “action”. You don’t say “again”. You take a step when they take a step, and you stop when the music is thinking. The film whispers past your ear like someone confiding in you.',
        'At some point you realise that you are dancing. You hadn’t decided to. The floor saw to it.',
        'The critics will write that the shot lasts eight minutes and that you never once feel who is holding it. One of them will mention its “collective breath”, and because of the word “collective” you will cut out the review and slip it under the glass of the table. You keep the mistake at minute five as well, when Delfina looks straight into the lens and winks.',
        'Then London, rain without malice, June. The phone rings and you let it ring. There is a page on the desk. At the top it says “The Last Tanda”. Further down, by now, it says something too.',
      ],
    },
    end_axis: {
      title: 'Your Own Axis',
      text: [
        'Nobody goes out on the floor alone for the last tanda. There is no rule against it. It just isn’t done.',
        'You step onto your left foot.',
        'Your arms hold the air, wide enough for someone to fit there, and they aren’t waiting for him. You walk. The ronda opens and takes you in between two couples. Don Héctor makes room for you with a nod. In the third tango you feel that you are not alone in the embrace. There is a woman there, bending over a lighted sheet of glass and talking without raising her head. Don’t cut the movement. You don’t cut it.',
        'In the spring you move to Plovdiv, the city where your mother was born. On the map it has seven hills; in fact there are six. They turned the seventh into paving stones, and people walk on it without knowing. You rent a hall with a bad floor. Nine people come to the first lesson, and you put on no music.',
        '“Step onto your left foot,” you say.',
        'Outside a train goes by. The chairs shiver, each in its own voice. You watch nine people thinking about their left feet, and your heart tightens with tenderness.',
        '“No,” you say. “Again.”',
        'And you hear what it sounds like from the other side. It sounds like an invitation.',
      ],
    },
    end_legend: {
      title: 'The Legend',
      text: [
        'He believes you. That’s the worst of it, how easily he believes you.',
        {
          when: { flag: 'fax' },
          text: 'You sign the fax at the bar, on top of a napkin so it won’t get wet. It is Friday.',
        },
        {
          when: { noFlag: 'fax' },
          text: 'Gordon sends another fax. Either your answer never reached him or he has decided it was a bad line. This time you sign.',
        },
        'The film is called “El Zurdo”. It is beautiful. Ramiro dances in it from the left, flawlessly, and wins a statuette that looks like a melted man. The woman is played by someone pretty. She is third in the credits.',
        'Gordon sends flowers. “At last,” says the card, “you can see who’s leading.”',
        'The mate tin is in the bottom drawer of the editing table. Sometimes, late, you think you can hear something rolling about inside. You open it. They are still there. He bends his head and asks her, and you shut the tin before she laughs.',
        'One Thursday an envelope arrives with Argentine stamps. The handwriting is angry. You stand over the bin with it for a long time, on both your feet, the way you were taught.',
        'Then you pick up the scissors and make a twelfth notch in the edge of the table. It isn’t difficult. Your mother must have been surprised, too, at how little difficulty there was.',
      ],
    },
    end_glass: {
      title: 'Glass',
      text: [
        'You put the can on the shelf, with the other things you’ll deal with later.',
        '“Glass” comes out the following autumn. The body is on page three. There is a dance in the middle, hot, Latin, on a rooftop. During the shoot the actor asks how he should hold his partner, and you say:',
        '“However you like. It won’t show.”',
        'The film does decently. The audience knows who’s leading the whole way through.',
        'One night Toby rings.',
        '“Remember that reel? Someone’s been asking after it. A woman, actually. From Paris. Patient.”',
        'You look at the shelf. You think about two people standing in the middle of a hall, doing nothing.',
        '“No,” you say. “I don’t remember.”',
        'In the morning you take the cloth and wipe the desk. It comes clean first time.',
      ],
    },
    end_credits: {
      title: 'Credits',
      text: [
        'You lay them out on the coat-check counter, one beside another: the sign, the breath, the photograph, the parcels, the third row, the letter, the cut, the song, the old man’s words. Delfina moves the tags aside to make room. Ramiro holds the lamp.',
        'You look at the nine frames through your mother’s loupe, and for the first time you aren’t searching for what is missing. They have an order. They have always had one. It only wanted somebody to splice them.',
        'The film you make of them begins at the end. The credits come first. Half the audience stands up and puts on its coats, the other half decides it hasn’t started yet, and both halves are right.',
        'Leads | Delfina Roca',
        'Leads | Anselmo Sosa, once, for eleven seconds',
        'Leads | Ramiro Sosa, born in Saint-Denis',
        { when: { flag: 'confessed' }, text: 'Leads | Nora Velina, last letter included' },
        { when: { noFlag: 'confessed' }, text: 'Leads | Nora Velin' },
        'Follows, only earlier | Cécile Morel',
        'Bandoneon and good ear | Oscar Levi',
        'Look, nod, lavender | Don Héctor',
        'Second camera and knitting | the cashier of the Aurora',
        'Oranges | Toby Finch',
        'Broom | the woman downstairs',
        'Soles | thirty-eight pairs',
        'Body on page three | none',
        'Producer | Gordon Pryce, who couldn’t tell who was leading and asked to see it again',
        'Edited by | Vera Velina',
        'The last line stays on the screen for eleven seconds. Nobody does up a button.',
        'Then the lights come on, and those who have stayed see, in the middle of the white screen, a door, and over the door a sign. They read it left to right. Without trying.',
      ],
    },
  },
}
