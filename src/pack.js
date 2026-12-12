/*
 * Craft Ad Prompt Pack: the generator and the prompt checker.
 * Plain JavaScript, no dependencies. Works in the browser (window.PackBuilder)
 * and in Node (module.exports), so the same code runs in the page and the tests.
 */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- crafts

  var CRAFTS = {
    crochet: {
      label: "Crochet",
      doing: "crocheting",
      verb: "crochet",
      materials: "a ball of soft yarn and a wooden crochet hook",
    },
    knit: {
      label: "Knitting",
      doing: "knitting",
      verb: "knit",
      materials: "a ball of soft yarn and a pair of wooden knitting needles",
    },
    sew: {
      label: "Sewing",
      doing: "sewing",
      verb: "sew",
      // Image models often refuse scissors near hands, so they are left out.
      materials: "folded fabric, a pincushion and a spool of thread",
    },
    other: {
      label: "Other handmade",
      doing: "working on it by hand",
      verb: "make",
      materials: "neatly laid-out craft supplies",
    },
  };

  // ------------------------------------------------------------- toolchains

  var TOOLCHAINS = {
    "chatgpt-runway": {
      label: "ChatGPT images + Runway video",
      imageTool: "ChatGPT (image)",
      videoTool: "Runway (image to video)",
      imageSuffix:
        "Vertical 9:16. Photorealistic candid smartphone photo, natural light, real home, slight clutter, caught mid-moment. No text, no logos, no watermark.",
      videoSuffix:
        "Handheld phone camera with small natural shake. Real, casual, continuous action from the first frame. Not a zoom or push-in on a still photo.",
      attach: false,
    },
    "nano-omni": {
      label: "Google Flow: Nano Banana 2 + Omni Flash",
      imageTool: "Nano Banana 2 (image)",
      videoTool: "Omni Flash (frames to video)",
      imageSuffix:
        "Vertical 9:16. Photorealistic candid smartphone photo, natural light, real home, caught mid-moment. No text, no logos, no watermark.",
      videoSuffix:
        "Single continuous shot, handheld phone feel, real casual action from the first frame. Natural sound. No dialogue, no music, no subtitles. Not a zoom on a still.",
      attach: true,
    },
    generic: {
      label: "Any image + video model",
      imageTool: "Image model",
      videoTool: "Video model (image to video)",
      imageSuffix:
        "Vertical 9:16. Photorealistic candid photo, natural light, caught mid-moment. No text, no logos.",
      videoSuffix:
        "Handheld camera, real continuous action from the first frame. Not a zoom on a still photo.",
      attach: false,
    },
  };

  // ----------------------------------------------------------------- angles
  //
  // Every angle is a small story: hook (opens a question), tension, twist,
  // payoff. Each beat has:
  //   set     the place and props, with no people (safe for any still)
  //   people  what people are doing in the still, when people are allowed
  //   motion  the action in the clip (people may enter here)
  //   item    true when the finished item is visible (adds real size)
  //   text    on-screen text, about the feeling, not the features
  //   sfx     sound cues for the edit
  //
  // Placeholders: {item} {verb} {doing} {materials} {product}

  var ANGLES = [
    {
      id: "unexpected-gift",
      name: "The gift they didn't expect",
      emotion: "surprise",
      hook: "She said \"don't get me anything\"...",
      beats: [
        {
          set: "A kitchen table in soft evening light, two mugs, a small parcel wrapped in brown paper and twine.",
          people: "One person slides the parcel across the table; the other raises an eyebrow, half smiling, unconvinced.",
          motion: "A hand slides the parcel across the table. The other person laughs, shakes their head, then picks it up and turns it over.",
          text: "She said \"don't get me anything\"...",
          sfx: ["paper slide on wood", "soft laugh"],
        },
        {
          set: "Close on the parcel on the table, twine half untied, tissue paper peeking out.",
          people: "Two hands pull the twine loose, slowly, teasing.",
          motion: "Fingers pull the twine free and fold back crinkly tissue paper. A short pause before the reveal.",
          text: "...so I didn't buy anything.",
          sfx: ["twine pull", "tissue paper rustle"],
        },
        {
          set: "The open parcel with the {item} resting on the tissue paper.",
          people: "The recipient lifts the {item} out, hand to mouth, eyes wide.",
          motion: "The recipient lifts the {item} out of the paper, freezes for a beat, then covers their mouth and looks up.",
          item: true,
          text: "\"Wait... you MADE this?!\"",
          sfx: ["gasp", "paper rustle"],
        },
        {
          set: "The same kitchen, the {item} now out of the box, mugs pushed aside.",
          people: "The recipient holds the {item} up to show it off; the maker grins proudly.",
          motion: "The recipient holds the {item} up to the light, then pulls the maker into a quick laughing hug.",
          item: true,
          text: "Best thing I never bought.",
          sfx: ["happy laugh", "chair scrape"],
        },
      ],
    },
    {
      id: "last-minute",
      name: "Three days, no gift",
      emotion: "relief",
      hook: "3 days until the party. Still no gift.",
      beats: [
        {
          set: "A couch with a phone lying face-up showing a calendar, a wall calendar with a date circled in red behind it.",
          people: "A person slumps on the couch scrolling the phone, sighing.",
          motion: "A person drops onto the couch, scrolls the phone, glances at the circled date and lets their head fall back with a sigh.",
          text: "3 days until the party. Still no gift.",
          sfx: ["couch flop", "sigh", "phone tap"],
        },
        {
          set: "A table at night under a warm lamp: {materials}, a steaming mug.",
          people: "Hands are busy {doing}, steam rising from the mug.",
          motion: "Hands work quickly and steadily, {doing}. Steam drifts from the mug. The lamp light flickers on the work.",
          text: "Plan B. (It was always Plan A.)",
          sfx: ["mug set down", "quiet work rustle"],
        },
        {
          set: "The same table in morning light, the finished {item} lying next to an empty mug.",
          people: "The maker sets the finished {item} down and lets out a long breath.",
          motion: "The maker places the finished {item} on the table, sits back, exhales and smiles.",
          item: true,
          text: "Done. With a day to spare.",
          sfx: ["relieved exhale", "item set on table"],
        },
        {
          set: "A party table with balloons and a small pile of gifts, the {item} on top with a ribbon.",
          people: "The guest of honour picks up the {item}, laughing, friends clapping in the background.",
          motion: "The guest of honour picks up the {item}, laughs and turns to show the friends behind them, who cheer.",
          item: true,
          text: "Nobody guessed it was last-minute.",
          sfx: ["party chatter", "cheer"],
        },
      ],
    },
    {
      id: "grandma",
      name: "The way grandma made it",
      emotion: "nostalgia",
      hook: "My grandma used to make these every winter.",
      beats: [
        {
          set: "A wooden side table by a window with an old faded family photo in a simple frame.",
          people: "A hand rests on the photo frame.",
          motion: "A hand picks up the old photo, tilts it to the light and holds it for a moment.",
          text: "My grandma used to make these every winter.",
          sfx: ["frame lifted", "clock ticking softly"],
        },
        {
          set: "An armchair by the same window, {materials} in a basket, soft afternoon light.",
          people: "Someone sits {doing}, the basket at their side.",
          motion: "Hands work slowly and carefully, {doing}, pausing to check the work against the old photo propped up nearby.",
          text: "I never asked her how.",
          sfx: ["chair creak", "quiet work rustle"],
        },
        {
          set: "The finished {item} beside the old photo on the side table.",
          people: "The maker places the {item} next to the photo, eyes glistening.",
          motion: "The maker lays the finished {item} next to the old photo, looks from one to the other and smiles with wet eyes.",
          item: true,
          text: "Turns out I didn't need to.",
          sfx: ["soft breath", "item set down"],
        },
        {
          set: "A family living room, the {item} on the arm of a sofa.",
          people: "The maker hands the {item} to an older relative who holds it close.",
          motion: "The maker hands over the {item}; the older relative turns it in their hands, then smiles and squeezes the maker's arm.",
          item: true,
          text: "Some things are meant to be passed on.",
          sfx: ["gentle laugh", "fabric rustle"],
        },
      ],
    },
    {
      id: "first-finish",
      name: "The first thing I ever finished",
      emotion: "pride",
      hook: "I had never finished a single project.",
      beats: [
        {
          set: "A basket overflowing with half-finished craft projects and tangled loose ends.",
          people: "A person looks down at the basket and shrugs.",
          motion: "A person lifts a half-finished project out of the basket, looks at it, shrugs and drops it back in.",
          text: "I had never finished a single project.",
          sfx: ["basket rustle", "small sigh"],
        },
        {
          set: "A table with printed pattern pages, one step highlighted, and {materials}.",
          people: "The maker runs a finger along the highlighted step, nodding.",
          motion: "A finger traces down the pattern page, then the hands go back to {doing}, faster and more sure.",
          text: "This one actually made sense.",
          sfx: ["page turn", "pen tap"],
        },
        {
          set: "The finished {item} on the table, the printed pattern pages beside it.",
          people: "The maker holds the finished {item} up, eyes wide.",
          motion: "The maker holds up the finished {item}, stares at it, then does a small fist pump and laughs.",
          item: true,
          text: "Wait. I did it?",
          sfx: ["laugh", "small table thump"],
        },
        {
          set: "A laptop on the table with a video call open, the {item} in front of it.",
          people: "The maker holds the {item} up to the camera.",
          motion: "The maker holds the {item} up to the laptop camera; a friend on the call claps and cheers.",
          item: true,
          text: "Project #1: finished.",
          sfx: ["video call chime", "cheer"],
        },
      ],
    },
    {
      id: "the-bet",
      name: "The weekend bet",
      emotion: "triumph",
      hook: "My friend bet I couldn't make this in one weekend.",
      beats: [
        {
          set: "A coffee shop table with two cups and a phone showing a photo of the {item}.",
          people: "One friend points at the phone and laughs; the other narrows their eyes.",
          motion: "One friend taps the phone and laughs; the other leans in, then holds out a hand. They shake on it.",
          text: "My friend bet I couldn't make this in one weekend.",
          sfx: ["cafe chatter", "handshake clap"],
        },
        {
          set: "A sofa on a Saturday night, {materials}, a cat curled on a cushion.",
          people: "The maker is {doing}, the cat watching.",
          motion: "Hands work steadily, {doing}; the cat lifts its head and watches, then stretches.",
          text: "Saturday, 9 pm.",
          sfx: ["cat purr", "quiet work rustle"],
        },
        {
          set: "The same coffee shop table on Monday, the finished {item} in the middle.",
          people: "The friend's jaw drops.",
          motion: "The maker slides the finished {item} across the table; the friend picks it up, mouth open, and turns it over.",
          item: true,
          text: "Monday morning.",
          sfx: ["slide on table", "\"no way\" gasp"],
        },
        {
          set: "Two coffee cups, one being pushed across the table as a payout.",
          people: "The friend pushes a coffee over in defeat; both laugh.",
          motion: "The friend pushes a fresh coffee across in mock defeat; both burst out laughing.",
          text: "Coffee's on you.",
          sfx: ["cup slide", "laughter"],
        },
      ],
    },
    {
      id: "morning-reveal",
      name: "The morning surprise",
      emotion: "wonder",
      hook: "I stayed up late for this moment.",
      beats: [
        {
          set: "A living room late at night, one lamp on, {materials} on the sofa.",
          people: "The maker is {doing}, yawning.",
          motion: "Hands keep {doing} under the lamp; the maker yawns and checks the clock, then keeps going.",
          text: "I stayed up late for this moment.",
          sfx: ["clock tick", "yawn"],
        },
        {
          set: "A tidy bedroom in early morning light, the {item} set on the pillow.",
          people: "The maker tiptoes out of the doorway.",
          motion: "A hand places the {item} gently on the pillow and smooths it, then pulls back out of frame.",
          item: true,
          text: "Shh.",
          sfx: ["door creak", "soft fabric"],
        },
        {
          set: "The same bedroom, morning sun on the pillow and the {item}.",
          people: "The maker watches from the doorway, hand on the frame.",
          motion: "Small hands reach into the frame and pick up the {item}; the maker in the doorway breaks into a wide smile.",
          item: true,
          text: "Worth every minute.",
          sfx: ["delighted squeal", "bed creak"],
        },
        {
          set: "A breakfast table, the {item} next to a bowl of cereal.",
          people: "The maker sips coffee and smiles at the {item}.",
          motion: "The maker sits down with coffee, looks across at the {item} and smiles to themself.",
          item: true,
          text: "Made by hand. Kept forever.",
          sfx: ["spoon on bowl", "coffee sip"],
        },
      ],
    },
    {
      id: "cozy-ritual",
      name: "My 20-minute evening reset",
      emotion: "cozy calm",
      hook: "My 20-minute after-work reset.",
      beats: [
        {
          set: "A front door and hallway at dusk, keys in a bowl, a candle on a shelf.",
          people: "Someone drops their keys in the bowl and kicks off their shoes.",
          motion: "A person walks in, drops keys in the bowl, kicks off their shoes and lights the candle.",
          text: "My 20-minute after-work reset.",
          sfx: ["keys in bowl", "match strike"],
        },
        {
          set: "A sofa with a knitted blanket, a cup of tea and {materials}, rain on the window.",
          people: "The maker pulls the blanket over their legs and starts {doing}.",
          motion: "The maker pulls the blanket over, sips the tea, sets it down and starts {doing} as rain runs down the glass.",
          text: "Phone face down.",
          sfx: ["rain on window", "cup set down"],
        },
        {
          set: "Close on the work in progress, the {item} taking shape, candle glow.",
          people: "Hands work slowly, shoulders dropping.",
          motion: "Hands work in a slow steady rhythm; the maker rolls their shoulders and lets out a long breath.",
          item: true,
          text: "Breathe in. Breathe out.",
          sfx: ["long exhale", "candle crackle"],
        },
        {
          set: "The finished {item} on the blanket, tea cup empty, candle low.",
          people: "The maker holds the {item} and leans back, smiling.",
          motion: "The maker holds up the finished {item}, studies it, then leans back into the sofa with a content smile.",
          item: true,
          text: "Best part of my day.",
          sfx: ["content sigh", "rain"],
        },
      ],
    },
    {
      id: "stranger-compliment",
      name: "A stranger stopped me",
      emotion: "pride",
      hook: "A stranger stopped me at the market.",
      beats: [
        {
          set: "An outdoor weekend market with fruit stalls, busy in the background.",
          people: "The maker walks through carrying the {item}.",
          motion: "The maker walks between the stalls with the {item}; someone behind taps them on the shoulder and they turn around.",
          item: true,
          text: "A stranger stopped me at the market.",
          sfx: ["market chatter", "shoulder tap"],
        },
        {
          set: "A market stall corner, the {item} in clear view.",
          people: "A stranger points at the {item}, curious.",
          motion: "The stranger points at the {item}, asks something, leans in for a closer look.",
          item: true,
          text: "\"Where did you buy that?\"",
          sfx: ["curious \"ooh\""],
        },
        {
          set: "The same spot, the {item} held up between the two people.",
          people: "The maker grins, a little shy.",
          motion: "The maker grins, shrugs a little shyly and taps their own chest, saying 'I made it' without sound.",
          item: true,
          text: "\"I made it.\"",
          sfx: ["laugh", "surprised \"no way\""],
        },
        {
          set: "A kitchen table at home with printed pattern pages and the {item}.",
          people: "The maker taps the pattern pages, smiling at the camera.",
          motion: "The maker sets the {item} down next to the pattern pages and taps them, smiling at the camera.",
          item: true,
          text: "Now she's making one too.",
          sfx: ["paper tap", "door close"],
        },
      ],
    },
    {
      id: "rescue",
      name: "Saved from the bin",
      emotion: "satisfaction",
      hook: "This was about to go in the bin.",
      beats: [
        {
          set: "A bin bag by a door overflowing with leftover materials and scraps.",
          people: "Someone pauses with the bag half-lifted.",
          motion: "A person lifts the bag to take it out, stops, looks inside and slowly puts it back down.",
          text: "This was about to go in the bin.",
          sfx: ["bag rustle", "thoughtful \"hmm\""],
        },
        {
          set: "A large table with the leftovers sorted into neat piles by colour.",
          people: "Hands sort the scraps into piles.",
          motion: "Hands pull scraps out of the bag and sort them into neat colour piles, quick and satisfying.",
          text: "Then I had an idea.",
          sfx: ["soft sorting thuds"],
        },
        {
          set: "The same table with {materials} and the {item} half made.",
          people: "The maker is {doing}, focused.",
          motion: "Hands keep {doing}; the half-made {item} grows on the table.",
          item: true,
          text: "Zero new materials.",
          sfx: ["quiet work rustle"],
        },
        {
          set: "The finished {item} on the clean table, an empty folded bin bag beside it.",
          people: "The maker holds the {item} up next to the empty bag.",
          motion: "The maker holds up the finished {item}, glances at the empty bag, and grins.",
          item: true,
          text: "From trash to favourite thing.",
          sfx: ["bag crumple", "satisfied laugh"],
        },
      ],
    },
    {
      id: "matching",
      name: "We made matching ones",
      emotion: "connection",
      hook: "We said we'd make one together. We made two.",
      beats: [
        {
          set: "A sofa with two cushions, two sets of {materials}, a bowl of popcorn between them.",
          people: "Two friends sit side by side, starting at the same time.",
          motion: "Two friends drop onto the sofa side by side, grab their materials and count down together before starting.",
          text: "We said we'd make one together.",
          sfx: ["sofa bounce", "\"3, 2, 1\" laugh"],
        },
        {
          set: "Close on two pairs of hands working side by side.",
          people: "One friend peeks at the other's work.",
          motion: "Both pairs of hands are {doing}; one friend leans over to peek and gets playfully nudged away.",
          text: "No peeking.",
          sfx: ["playful nudge", "giggle"],
        },
        {
          set: "Two finished {item}s side by side on the sofa.",
          people: "The friends hold them up together.",
          motion: "Both friends hold up their finished {item}s at the same time and burst out laughing at how alike they are.",
          item: true,
          text: "We made two.",
          sfx: ["laughter", "high five"],
        },
        {
          set: "A phone propped on the coffee table, camera timer counting down.",
          people: "The friends pose with their {item}s for a selfie.",
          motion: "The friends squeeze together with their {item}s as the phone timer flashes; they hold the pose, then collapse laughing.",
          item: true,
          text: "Tag the friend you'd make this with.",
          sfx: ["camera shutter", "laughter"],
        },
      ],
    },
  ];

  // ---------------------------------------------------------------- helpers

  function fill(text, ctx) {
    return String(text).replace(/\{(\w+)\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(ctx, key) ? ctx[key] : m;
    });
  }

  function clean(s) {
    return String(s == null ? "" : s).trim();
  }

  function sentence(s) {
    s = clean(s);
    if (!s) return "";
    return /[.!?]$/.test(s) ? s : s + ".";
  }

  // Seconds per clip that add up to the total; the first clip is the shortest
  // (a quick hook), the rest share the remainder.
  function splitTiming(total, clips) {
    total = Math.max(clips, Math.round(Number(total) || 15));
    if (clips === 1) return [total];
    var first = Math.max(2, Math.floor(total / clips) - 1);
    var rest = total - first;
    var each = Math.floor(rest / (clips - 1));
    var out = [first];
    for (var i = 1; i < clips; i++) out.push(each);
    var diff = total - out.reduce(function (a, b) { return a + b; }, 0);
    for (var j = out.length - 1; diff > 0; j--, diff--) out[j] += 1;
    return out;
  }

  // Map the angle's 4 story beats onto 3, 4 or 5 clips.
  function beatsFor(angle, clips) {
    var b = angle.beats;
    if (clips === 3) {
      // Merge tension into the hook's follow-up: hook, twist, payoff.
      return [b[0], b[2], b[3]];
    }
    if (clips === 5) {
      return b.concat([
        {
          set: "A clean, softly lit table with the {item} placed in the centre and printed pattern pages fanned out beside it.",
          people: "",
          motion: "A hand straightens the pattern pages and rests beside the {item}; the camera drifts slightly as if handheld.",
          item: true,
          text: "{cta}",
          sfx: ["paper slide", "soft chime"],
          endCard: true,
        },
      ]);
    }
    return b.slice(0, 4);
  }

  function normalise(input) {
    input = input || {};
    var craft = CRAFTS[input.craft] || CRAFTS.crochet;
    var toolchain = TOOLCHAINS[input.toolchain] || TOOLCHAINS["chatgpt-runway"];
    var clips = Math.min(5, Math.max(3, parseInt(input.clipsPerVideo, 10) || 4));
    var videos = Math.min(ANGLES.length, Math.max(1, parseInt(input.videos, 10) || 3));
    var item = clean(input.item) || "handmade item";
    return {
      product: clean(input.product) || item + " pattern",
      item: item,
      isPattern: input.isPattern !== false,
      look: clean(input.look),
      realSize: clean(input.realSize),
      scaleRef: clean(input.scaleRef),
      holdPose: clean(input.holdPose),
      audience: clean(input.audience),
      cta: clean(input.cta) || "Get the pattern. Link in bio.",
      craft: craft,
      craftKey: input.craft in CRAFTS ? input.craft : "crochet",
      toolchain: toolchain,
      toolchainKey: input.toolchain in TOOLCHAINS ? input.toolchain : "chatgpt-runway",
      clips: clips,
      videos: videos,
      seconds: Math.max(clips * 2, parseInt(input.seconds, 10) || 15),
      noPeopleInStills: !!input.noPeopleInStills,
      angleIds: Array.isArray(input.angleIds) ? input.angleIds : null,
    };
  }

  function sizeLine(o) {
    var parts = [];
    if (o.realSize) parts.push("Real size of the " + o.item + ": " + o.realSize);
    if (o.scaleRef) parts.push("about " + o.scaleRef.replace(/^about\s+/i, ""));
    var line = parts.length ? sentence(parts.join(", ")) : "";
    if (line) line += " Keep these proportions exactly, do not enlarge or shrink it.";
    return line;
  }

  function lookLine(o) {
    return o.look ? sentence("The " + o.item + " looks exactly like the reference photo: " + o.look) : "";
  }

  function pickAngles(o) {
    var list = ANGLES;
    if (o.angleIds && o.angleIds.length) {
      list = o.angleIds
        .map(function (id) { return ANGLES.filter(function (a) { return a.id === id; })[0]; })
        .filter(Boolean);
      if (!list.length) list = ANGLES;
    }
    return list.slice(0, o.videos);
  }

  // ---------------------------------------------------------------- builder

  function buildPack(input) {
    var o = normalise(input);
    var ctx = {
      item: o.item,
      verb: o.craft.verb,
      doing: o.craft.doing,
      materials: o.craft.materials,
      product: o.product,
      cta: o.cta,
    };
    var timing = splitTiming(o.seconds, o.clips);
    var tc = o.toolchain;

    var videos = pickAngles(o).map(function (angle, vi) {
      var beats = beatsFor(angle, o.clips);
      var clips = beats.map(function (beat, ci) {
        var code = "V" + (vi + 1) + "-C" + (ci + 1);
        var showsItem = !!beat.item;
        var withPeople = !o.noPeopleInStills && clean(beat.people);

        var frame = [
          fill(beat.set, ctx),
          withPeople ? fill(beat.people, ctx) : (clean(beat.people) ? "No people in the frame yet." : ""),
          showsItem ? lookLine(o) : "",
          showsItem ? sizeLine(o) : "",
          showsItem && withPeople && o.holdPose ? sentence("Hands hold it like this: " + o.holdPose) : "",
          withPeople
            ? (showsItem
              ? sentence("Faces clearly show " + angle.emotion)
              : "Natural, unposed expressions; the story is building toward " + angle.emotion + ".")
            : "",
          tc.imageSuffix,
        ].filter(Boolean).join(" ");

        var motionStart = o.noPeopleInStills && clean(beat.people) && !beat.endCard
          ? "A person steps into frame right away. "
          : "";
        var motion = [
          motionStart + fill(beat.motion, ctx),
          showsItem && o.realSize ? sentence("The " + o.item + " stays its real size (" + o.realSize + ")") : "",
          beat.endCard ? "" : (showsItem
            ? sentence("The feeling is " + angle.emotion + ", visible on faces and in small gestures")
            : sentence("Natural reactions that build toward " + angle.emotion)),
          tc.videoSuffix,
        ].filter(Boolean).join(" ");

        var attach = null;
        if (tc.attach) {
          attach = showsItem
            ? "Image 1: product photo of the " + o.item + (ci > 0 ? ". Image 2: the start frame of V" + (vi + 1) + "-C1 (same person and place)." : ".")
            : (ci > 0 ? "Image 1: the start frame of V" + (vi + 1) + "-C1 (same person and place)." : "None.");
        }

        return {
          code: code,
          seconds: timing[ci],
          beat: ["Hook", "Tension", "Twist", "Payoff", "End card"][beats.length === 3 ? [0, 2, 3][ci] : ci],
          onScreenText: fill(beat.text, ctx),
          imageTool: tc.imageTool,
          imagePrompt: frame,
          videoTool: tc.videoTool,
          motionPrompt: motion,
          attach: attach,
          sfx: beat.sfx.slice(),
          editNote: "Start the cut on movement, not on a still pose. Put a sound on every visible action.",
        };
      });

      return {
        number: vi + 1,
        angleId: angle.id,
        title: angle.name,
        emotion: angle.emotion,
        hook: fill(angle.hook, ctx),
        clips: clips,
        cta: o.cta,
      };
    });

    return {
      product: o.product,
      item: o.item,
      craft: o.craft.label,
      toolchain: tc.label,
      seconds: timing.reduce(function (a, b) { return a + b; }, 0),
      timing: timing,
      audience: o.audience,
      warnings: packWarnings(o),
      videos: videos,
    };
  }

  function packWarnings(o) {
    var w = [];
    if (!o.realSize) w.push("No real size given. Image models guess sizes badly: measure the finished item and add it.");
    if (!o.scaleRef) w.push("No scale comparison given (for example \"about as wide as two hands\"). It helps the model keep proportions.");
    if (!o.look) w.push("No look description. Add colours and details so every frame matches your product photo.");
    return w;
  }

  // ---------------------------------------------------------------- markdown

  function toMarkdown(pack) {
    var L = [];
    L.push("# " + pack.product + ": video ad prompt pack");
    L.push("");
    L.push("- Item: " + pack.item + " (" + pack.craft + ")");
    L.push("- Tools: " + pack.toolchain);
    L.push("- Length: " + pack.seconds + " s per video, clips of " + pack.timing.join(" + ") + " s, vertical 9:16");
    if (pack.audience) L.push("- Audience: " + pack.audience);
    L.push("");
    if (pack.warnings.length) {
      L.push("> **Before you generate:**");
      pack.warnings.forEach(function (w) { L.push("> - " + w); });
      L.push("");
    }
    pack.videos.forEach(function (v) {
      L.push("## Video " + v.number + ": " + v.title);
      L.push("");
      L.push("**Emotion:** " + v.emotion + "  ");
      L.push("**Hook:** " + v.hook + "  ");
      L.push("**CTA:** " + v.cta);
      L.push("");
      v.clips.forEach(function (c) {
        L.push("### " + c.code + " · " + c.beat + " · " + c.seconds + " s");
        L.push("");
        L.push("**On-screen text:** " + c.onScreenText);
        L.push("");
        if (c.attach) {
          L.push("**Attach:** " + c.attach);
          L.push("");
        }
        L.push("**" + c.imageTool + " prompt:**");
        L.push("");
        L.push("> " + c.imagePrompt);
        L.push("");
        L.push("**" + c.videoTool + " prompt:**");
        L.push("");
        L.push("> " + c.motionPrompt);
        L.push("");
        L.push("**Sound:** " + c.sfx.join(", ") + "  ");
        L.push("**Edit:** " + c.editNote);
        L.push("");
      });
    });
    L.push("---");
    L.push("Made with Craft Ad Prompt Pack.");
    return L.join("\n");
  }

  // ----------------------------------------------------------------- checker

  var CHECKS = [
    {
      id: "zoom-only",
      level: "warn",
      test: function (p) {
        return /\b(slow\s+)?(zoom(s|ing)?\s*(in|out)?|push[- ]?in|dolly[- ]?in|ken burns)\b/i.test(p) &&
          !/\b(walk|hand|pick|lift|turn|laugh|hug|pour|open|slide|reach|step|wrap|hold|place|sit|stand)\w*\b/i.test(p);
      },
      message: "Only camera movement, no action. Clips like this look like an animated photo. Describe what a person does.",
    },
    {
      id: "frozen",
      level: "warn",
      test: function (p) { return /\b(motionless|frozen|static shot|perfectly still)\b/i.test(p); },
      message: "Asks for a still or frozen shot. Real casual motion reads as real footage.",
    },
    {
      id: "no-size",
      level: "warn",
      test: function (p) {
        return !/\b\d+(\.\d+)?\s?(cm|mm|m|in|inch|inches|")\b/i.test(p) && !/\b(real size|actual size|as (wide|big|tall) as|the size of)\b/i.test(p);
      },
      message: "No real size or scale. The model will guess the size of your product, often wrongly.",
    },
    {
      id: "risky-tools",
      level: "warn",
      test: function (p) { return /\b(scissors|knife|blade|razor|cutter)\b/i.test(p); },
      message: "Sharp tools near hands often get image prompts refused. Leave them out of stills.",
    },
    {
      id: "risky-body",
      level: "warn",
      test: function (p) { return /\b(on (his|her|their) lap|against (his|her|their) chest|kneel(s|ing)?|waistband|undress\w*)\b/i.test(p); },
      message: "Body-contact wording that image models sometimes refuse. Try \"medium shot\" or describe the object instead.",
    },
    {
      id: "child",
      level: "info",
      test: function (p) { return /\b(child|children|kid|kids|toddler|baby|girl|boy)\b/i.test(p); },
      message: "Mentions a child. Many image models refuse or soften these. Keep children out of stills and let small hands enter in the video.",
    },
    {
      id: "no-emotion",
      level: "info",
      test: function (p) {
        return !/\b(smil\w*|laugh\w*|grin\w*|tears?|teary|gasp\w*|surpris\w*|proud|pride|joy\w*|delight\w*|wonder|calm|relie\w*|nostalg\w*|excit\w*|happy|cheer\w*|hug\w*)\b/i.test(p);
      },
      message: "No emotion named or shown. Ads work better when a face shows one clear feeling.",
    },
    {
      id: "text-in-image",
      level: "info",
      test: function (p) { return /\b(text|caption|title|words|logo)\b/i.test(p) && !/\bno (text|logos?|captions?)\b/i.test(p); },
      message: "Asks for text or a logo inside the image. Models misspell it; add text in the edit instead.",
    },
  ];

  function checkPrompt(prompt) {
    var p = clean(prompt);
    if (!p) return [];
    return CHECKS.filter(function (c) { return c.test(p); }).map(function (c) {
      return { id: c.id, level: c.level, message: c.message };
    });
  }

  var api = {
    CRAFTS: CRAFTS,
    TOOLCHAINS: TOOLCHAINS,
    ANGLES: ANGLES,
    buildPack: buildPack,
    toMarkdown: toMarkdown,
    checkPrompt: checkPrompt,
    splitTiming: splitTiming,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PackBuilder = api;
})(typeof window !== "undefined" ? window : this);
