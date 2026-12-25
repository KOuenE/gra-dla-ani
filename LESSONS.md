# Lessons ledger (append-only)

Read at the start of every session. One lesson per line group, with the measured fact.

## 2026-11-21
- The whole game lives encrypted inside `index.html` (AES-GCM, PBKDF2 600 000 rounds, 3 key slots = 3 passwords).
  Every key slot unwraps the same content key, so re-encrypt with the decrypted content key and keep the `w` array
  as it is: all old passwords keep working. Round trip checked: decrypt(encrypt(x)) == x byte for byte.
- `beforeunload` saves the game state, so `localStorage.clear(); location.reload()` does NOT give a fresh game in a
  test: the old state is written back on unload. Stub `__app.save` first.
- New features go in their own `<script>` placed before the main bundle (it only defines `window.__ania`); the bundle
  calls it after the scenes are registered. Five one-line hooks in the bundle: init, camp depth list, camp effects
  layer (under the UI), battle units built, one simulated day. Keeping the bundle untouched otherwise made every
  feature testable on its own.
- Camp tutorial values after the first days are "upgrades", "injury", "bed", "standings" (not only "done"): a guard
  on `tuto.camp === "done"` hid every new feature after the first upgrade hint.
- Overlays freeze `scene.frame`, so anything that walks in the camp waits while the newspaper is open (wanted).
- Test in the browser with `tools/web-eye` (`serve`, `drive --stage 650x450 --browser /opt/pw-browsers/chromium`,
  `send`); its Python Playwright needs `pip install playwright==1.58.0` against the preinstalled Chromium.

## 2026-11-21 (nowa gra)
- The game is now an original title (own engine, art, synth music); the old bundle and its audio are gone:
  plain build 560 KB instead of 2.4 MB. Source lives only inside the encrypted payload, as one script.
- A headless balance run (whole game, auto-casting player, 30 runs) is the quick check after any stat change:
  last run 42 matches to the end, battles ~30 s, win rate by league 92/66/79/84 %.
- Headless Chromium draws ~110 crowd heads per frame at 41 fps; drawing the arena once into a buffer and the crowd
  from cached sprites gave 44 fps there and 60 fps in camp. Keep static layers cached.
- Stage coordinates in web-eye are game pixels (800x450 here), not screenshot pixels: a click from a 2x screenshot
  must be halved.

## 2026-12-13 (pętla gry)
- In `BSim.step` the `else` with the auto-attack belonged to the melee y-steering `if`, so guards and fighters never
  auto-attacked (only skills). After the fix melee hits use 0.62-0.84 × atk; balance re-run (40 runs): 41.6 matches
  to the end, battles ~24 s, win rate by league 82/82/74/83 %, Grand Final 63 % (Liga Górska lv 10.5 -> 11.2).
- After the Grand Final the save used to stay at `phase: "done"` with `round: 5`; "Graj dalej" then crashed on match
  day (`teams[5]` undefined). Now `startChampSeason()` (finale button, and menu for old saves) starts a "sezon
  mistrzów" in Liga Gwiezdna with a boss rematch, so other endings can be won on the same save.
- `BSim.cast` must check `phase === "fight"`: taps during the 2.2 s end banner used to change the final score.
- TextOv closed with ✕/Escape left `G.typing = true`, which silently disabled every keyboard shortcut.
- Balance harness: expose sim functions on `window.__dbg` (BSim, enemyTeam, heroStats, applyMatch, nextDay, ...)
  and run a scripted player in headless Chromium (`require('playwright')`, file:// of the decrypted page).

## 2026-12-13 (grafika)
- Flat single-gradient backgrounds read as "unfinished". What helped most: layered scenery (sky gradient with 3
  stops, sun/moon glow, shaded cloud sprites, sea with horizon haze and a sun glint, meadow with light patches,
  grass tufts and flowers scaled by depth, a vignette), outlined multi-blob trees, a stadium with roof, floodlights,
  seat rows and LED boards, a perspective pitch with mowing stripes, and a soft shade crescent + highlight on heads
  and bodies of the creatures.
- Use a seeded RNG (`srand`) inside cached drawings, so a cache rebuilt after a resize looks the same.
- Crop every cached layer to the part that is actually visible (`blit(c, key, 0, y0, W, H - y0, ...)`) and bake the
  vignette into the cache with `source-atop` instead of drawing another full-screen layer each frame: in headless
  Chromium the menu went 23 -> 34 fps from this alone.
- Sea glints drawn after a cached land layer end up on the grass: draw sky+sea, then the live sea effects, then the
  land layer on top.

## 2026-12-13 (styl „pluszowy”)
- Clean scenery alone still read as "soulless". A theme that matches the title worked better: fluffy cheek tufts and a
  cowlick on the creatures, bigger eyes with a gradient iris and two highlights, a rim light on the head, chest fluff,
  stitched (dashed) inner borders on panels and buttons, paper grain + warm/cool grade baked into the background
  caches, slightly blurred far layers, soft sun rays, and idle "personality" in the camp (yawn, wave, look around,
  hop, wash paw, eyes follow the pointer, emote bubbles).
- Spreading allies apart inside `BSim` changed balance (last league 85% -> 75% over 30 runs), because `nearest()`
  weighs y. Separate them only when drawing (`u.oy`, smoothed), and keep the sim untouched.
- Grain baked with `source-atop` must stay faint (alpha <= ~15/255 per pixel); 34/255 looked like TV noise.

## 2026-12-14 (wszystkie ekrany)
- Review every screen, overlays and finale included, from contact sheets (4 shots per sheet), not only the camp and
  the battle. Most of what still looked "weak" was a layout fault, not a style one: text over a character's ears,
  a character floating above water, a tutorial bubble peeking out from under an open window, a toast over a title.
- A portrait in a framed card (pastel gradient, slow rays, inner white rim, a small stat badge) reads far better than
  a bare sprite next to text. Locked items look inviting in pastel with a "?" and a padlock; grey-brown looked broken.
- A mini-game window needs a whole little scene inside its frame (sky, sun, far hills, a pier the cat sits on): keep
  the character inside the frame, or it looks pasted on.
- Hold toasts while an overlay is open (`!t.t && G.ov.length`), and hide camp hints under overlays.
- `ctx.filter` (brightness, blur) is ignored by Safari: a "silhouette" made with it showed the hidden character there.
- Panels and buttons: soft double shadow + inner bevel + a darker lip under buttons look cleaner than dashed stitching.
- Ciphertext is base64, so the password digits can turn up in it by chance; encrypt again with a new IV if so,
  to avoid a false alarm when someone greps the repo for the password.

## 2026-12-14 (postacie i mecz)
- Draw a character in two passes: first every part (tail, legs, body, arms, ears, head) filled and stroked in the
  line colour as one silhouette, then all the fills on top. That gives one clean "sticker" outline; stroking each part
  on its own made the joints look like separate pieces (arms read as donuts).
- A radial shade clipped only to the head ellipse stops at the ellipse edge while the cheek tufts next to it stay flat,
  so the head looks like a glass bubble. Use the same gradient object for each part of the head (tufts, cowlick,
  ellipse), each clipped to its own path and drawn back to front, and keep the white sheen faint (about .13).
- A half-transparent character (a knocked-out unit) must be drawn whole into an offscreen canvas and then put on screen
  with `globalAlpha`; otherwise the inner outlines show through the body.
- In melee all units end up on one row. Spread them only when drawing: each unit keeps its own lane (`u.oy`) and is
  pushed sideways (`u.ox`) from anyone on the same or the next row (at least ~32 px apart there, or the cat in front
  hides the face behind it). Tap areas and damage numbers must use the same offsets.
- The frog's eyes sit on top of its head: lift hats for it, or a cap covers the eyes.
- A label squeezed with `max` can still touch the icon on its left; give the label room (wider button) instead.
- Toasts at the top must clear the HUD bar (centre at y ≈ 86), or they cover the league name.

## 2026-12-14 (cała gra od nowa)
- Every screen outside the camp and the match (splash, menu, names, story, epilog, finale) uses one shared vista:
  sky with sun or moon, sea, a cliff with the lighthouse, meadow. Pass options (time of day, lit lamp, rock, aurora)
  instead of copying the scene, and cache the sky and the ground separately per mode, so one change fixes all screens.
- A parameter shadowed by a local with the same short name (`a` for alpha and for the beam angle) only shows up over
  time: the lighthouse beam got brighter every frame. Name locals after what they hold.
- Overlay windows share one grammar: paper panel, ribbon title, dark ink text in the title font, a tinted inset
  "stage" for the picture, chips for small facts, one main button. A window that keeps an older tint (the blue fishing
  window) stands out at once, so check every window again after a restyle, not only the ones that were changed.
- Show what is locked instead of empty space: ghost cards (dashed edge, faded preview, padlock, a chip with the league
  that unlocks it) fill a half-empty shop page and give the player a goal. Never ghost a secret item.
- A disabled button should say why: one short line above it ("Brakuje N ★ do ulepszenia").
- To prove a visual round did not touch the rules, diff the top-level blocks (functions, classes, consts) of the old
  and new file; a balance simulation with random numbers only shows noise.
- `cd dir && (a) & (b) &` changes the directory only for the first background job; give every job absolute paths.
- Hang a label like "KRYT!" on the particle of its number (`floatText` returns it) and keep fresh floating texts
  apart: if a new one would land on a young one, lift it above. A burst of crits stays readable.

## 2026-12-14 (postacie od nowa: łapki)
- Arms start at the sides of the body. Above ~95° the raise angle is compressed, so a raised paw ends beside the
  cheek and never covers an eye. Draw lowered arms before the head and raised arms after it.
- Draw a character in layers: one shared outline pass for the whole silhouette, then fills from back to front, then
  cel shadow and rim light. Draw small details (paw beans, toe lines, extra eye sparkle) only when the transform scale
  is above ~1.75, or they turn into noise at camp size.
- A held prop must start at the computed paw position. The fishing rod was drawn at a fixed point and came out of
  the cat's cheek. `crit` takes `o.hold = [left, right]`: each item is drawn in the paw's own frame, and small
  knuckles are drawn over the grip so the paw holds it.
- In a narrow table row use a round avatar (the head in a clipped circle), not a whole tiny character that sticks
  out of the row.
- A toast that started before a window opened must slide away while any window is open and come back afterwards;
  otherwise it covers the window's ribbon title.
- Rebuild from the clean base every time (art script, then the fix script) instead of patching an already patched
  file: once a header has changed, its replacement can no longer find it.
- Judge small props zoomed in: render at deviceScaleFactor 5 and crop. At 1x a dumbbell that reads as a stick looks
  fine.

## 2026-12-23 (three.js, nowy interfejs, poradnik, krew)
- The world, the characters and the portraits are now real 3D (three.js, bundled into the page), all built from code.
  The 2D canvas still draws the HUD and windows. Without WebGL the old 2D drawing is used as a fallback.
- One offscreen renderer draws every scene. On slow machines the background is cached and characters become sprites,
  so any new per-character option must go through all three paths: live 3D, sprite and 2D fallback.
- Calm look: few saturated colours, real light, no sparkles on every element. Windows share one frame (walnut, thin
  brass line, paper). Check every window after a restyle: the ones that draw their own frame keep the old look.
- A tutorial should read the game state, not a fixed list: pick one tip from what is true now, finish it when the
  player does the thing, and show at most one optional tip per day. Keep it non-blocking and easy to turn off.
- Hide the tip card while a toast is on screen; both live at the top centre.
- Blood is off by default, asked once before a new game and changeable in the options. It is drawing only: it never
  touches the match simulation.
- Any new question before "Nowa gra" breaks click-through tests that expect the story at once: update them together.

## 2026-12-23 (telefon, miecze, odcinanie, scenki z gośćmi)
- Phone first: play by finger, full width, and turn the picture when the phone is held upright. Test with real touch
  events in both positions, not only with mouse clicks.
- Three blood levels: none, mild, full. Texts, quests and rewards must work on every level. A quest that counts
  "cut limbs" needs its own counter for the levels where nothing is cut off ("disarmed"), or it can never be finished.
- The 2D fallback cannot draw a single limb or a lone sword. It drew the whole cat instead. Cap the blood level there
  and give each new 3D-only thing a 2D answer.
- Measure the main feature with numbers. Cutting looked fine in forced screenshots, but in real play the paw often
  stayed on, because the cat that made the cut had no sword. A failed cut now raises the chance of the next one.
- A balance test that runs only the bare match simulation does not see finger cuts or swords. Run the real battle
  scene, with an active player, with AUTO and with no cuts, and compare the three.
- State that is cleared in the drawing code never clears in a test that does not draw. Check the test before the game.
- Visitors come as short scenes: walk in, speak, let the player choose, react, give a reward. Every scene can be
  skipped, and the test plays every scene with every choice.
- During a cut: slow motion, a close camera, fewer white flashes. A bright flash hides the very thing to be seen.
- Slow software rendering: step frames by hand and draw only the captured ones. Run independent checks in parallel.

## 2026-12-23 (dobijanie, trofea, ekran główny, płynność)
- When the match is frozen for a finishing move, everything that runs on match time stops too: the white hit flash,
  bleeding, timers. Fade those by hand, block all other damage, and always end the pause by itself after a few seconds.
- A slow phone and a phone locked to 30 frames (battery saver) look the same at first. Lower the quality by one small
  step and measure again. If nothing got faster, put the picture back and stop.
- Merge damage numbers that land close together and give big messages one fixed place. Moving labels around a crowd
  still leaves them on top of each other.
- Buttons at the screen edge must respect the notch (safe-area insets), and coach arrows must follow the moved buttons.
- Home-screen install needs real files next to the page (manifest, PNG icons). The page is replaced after unlocking, so
  the tags belong both in the lock page and in the game. On iPhone the installed game has its own separate save.
- Check leaks with fixed-string search. A dot in a pattern matches any character and gives false alarms in ciphertext.

## 2026-12-23 (iPhone, odbijanie ciosów, protezy, bossowie)
- Safari starts sound only when the finger lifts (touchend, click), not on touch down. Unlock audio there, and again
  after the page comes back from the background.
- Safari opens the keyboard only if the text field gets focus inside the touch event itself. A focus one frame later or
  from a timer does nothing. Decide in touchend what was tapped, focus at once, and keep the window above the keyboard.
- iPhone takes the graphics context away from a page in the background. Hold the last picture until it is back, and use
  the 2D version only if it does not return.
- The Safari engine can be tested on Linux (webkit2gtk-driver). It catches a lot, but it is not an iPhone: keyboard,
  silent switch and haptics still need a real phone.
- A timed tap needs a clear warning, a visible closing ring, a wide window, and one frozen first try that teaches it.
- A tap that belongs to one action (a parry) must be used up, or the finger lift triggers a second action.
- When a test fails now and then, log the state frame by frame before touching the game. Here the test was wrong: the
  tapped cat had a ready power, and that tap correctly fired the power.
- Losing a limb must give the player a choice and a bonus, never only a penalty. One cat at a time.

## 2026-12-23 (ręce i miecze wchodzące w głowę)
- Smooth motion numbers do not mean the picture is right. Look at every animation on a sheet, big, step by step. The
  hands moved smoothly straight through the head, and only a sheet showed it.
- Big-head characters with short arms cannot use plain joint angles for raised arms. After posing, push the hand and the
  blade out of the head and body shapes, then bend the arm to reach the hand (two-bone solve).
- Blend arm rotation as quaternions. Blending the angles one by one makes the arm spin around itself.
- When a character turns around, mirror the stored pose too. Otherwise the weapon changes hands and swings back.
- Start every new move slowly (about 0.17 s), and give walk/stand a small dead zone so a pushed fighter does not twitch.
- Two live pictures of the same character need two models, or they pull one model between two poses.
- A sheet tool must switch off picture caching, or every step shows the first frame.

## 2026-12-23 (proste miecze, mocniejsze gore, wersja bez krwi)
- Do not get a blade's direction from the arm angles. Plan the blade direction itself (out, up, forward) for every key
  pose, and turn the weapon to it after the arm is solved. Then it stays straight in every pose, facing and body tilt.
- Measure it in real matches: angle from vertical at rest, jumps between frames, tip below the ground. First check which
  axis the model really uses, and skip parts that are hidden, or the numbers mean nothing.
- "Off" must switch off the whole feature: pictures, sounds, texts, rewards, stats, quests and visitor scenes. Use one
  function that answers "is it on", and give the quiet version its own rewards so nothing is lost.
- Test the off version with a save that already has everything from the on version, and read every text drawn on screen.
- When the fight stops (finishing blow, end of match), everything timed by the fight freezes: slash trails, shots,
  shields. Clear them at that moment.
- Many small things on the ground need light objects, not a full hidden character for each one.
- When too many blood stains are drawn, remove the small ones first, or the big pools vanish.
- A preview tool that skips drawing can spoil cached pictures. Check a strange picture without the shortcut first.

## 2026-12-23 (nowe ruchy, bronie, pułapki i życie obozu)
- Blood drops must be nearly round and very different in size. Long thin tails look like needles, and equal drops with a
  highlight on each look like beads. Give only the biggest drops a highlight.
- In a brawl, fewer texts read better: add small damage numbers together, drop labels that repeat what the number already
  shows, and limit heals to two at a time.
- Turn a whole body (flip, roll, spin) with its own unsmoothed value. Smoothing a full turn unwinds it backwards.
- New help for the player (barrel, fish, rage, combo) makes the game too easy at once. Play whole seasons again in every
  play style, then make the rivals stronger until the numbers are back.
- A bar that fills during a match must be measured in real matches. The first version never filled before the end.
- Give every new 3D prop a flat 2D version, because the weakest phones use a still background and would not show it.
- A test that waits in the camp is stopped by a visitor scene. Switch visitors off in the test before blaming the game.

## 2026-12-23 (three.js prosto na ekran, wzmocnienia, 14x gore, droga pokoju)
- Draw WebGL straight on the screen and keep the 2D canvas transparent on top for texts only. No more copying of every
  frame. Two worlds in one frame (a page turn) still need the old copy route, so keep it.
- Per-frame effect queues must also be cleared in frames that skip the world (an open window). Otherwise shields and
  glows add up and burn to white.
- Blood that stays: stamp every drop once into one big texture and shade it wet. Cost does not grow with the amount.
  Measured per execution: 2,900-5,300 drops and 26-114 pieces, before at most 420 and 24.
- A pacifist route is not "blood off" with new words. It needs its own verbs (pet, hug, treat, dance), its own prize for
  reading the rival (wishes), its own look for the beaten side (sits and waves), and its own ending.
- Relabel by wrapping the few text functions with one dictionary, then run every string of the game through it and list
  what still talks about fighting. Buttons share labels with fight texts, so map those where they are drawn.
- A wrapper added later does not cover a save that was loaded at start. Old saves without the new field must be fixed in
  both places. Here the "never fought" counter would have started from zero and given the peace ending for free.
- Whole games by a bot without drawing take 2 s each, so tune with numbers. Matches to win the cup, active player:
  before 49-52, now sword 43, full blood 43, peace 41 (first try 29, too easy).
- Test each power-up alone against an even rival (win rate near 50%). With a weak rival everything shows 100%.
- Compare speed only on the same scene. The old version was once measured still on the transition screen, and it looked
  three times faster than it was.

## 2026-12-24 (22 filmy na ostatni cios, nowe modele, mechaniki)
- A finisher film needs its own empty stage: two actors, one backdrop, one light, everyone else hidden. Then every film
  is only a list of moments (time, pose, camera, effect), and a new one takes a few lines.
- Characters look alive from many small things at once: blinking, a mouth that moves only while text is being typed,
  eyes on the speaker, hands that follow the kind of sentence. Arms alone always look like a puppet.
- Give a crowd its hats, scarves and flags as separate copies only for those who wear them. Triangles fell from 1.2
  million to 327 thousand with the same look.
- See-through light beams add up with everything behind them. One strength looked right at night and burned the stands
  white in the evening arena. Look at every arena, not at one.
- A shield bubble grows with the body. On a giant it hid the giant, so give big units less damage instead.
- Two buttons in one place show up only when both are ready at the same moment. Test new buttons with everything on.
- New tricks for the player make the game easier even when a bot uses only half of them. Matches to win the cup, active
  player: 45 before, 34 with the tricks, 41 after rivals got 10% more health and 6% more strength.
- Freezing the clock with the browser test tool also takes over the frame loop, and scenes vanish. Replace only Date.

## 2026-12-24 (druga runda: obraz, dźwięk, początek gry)
- Play the first ten minutes as a stranger. The first match came only after four camp days, so a new player saw no fight
  and no finisher. A short show match right after naming the team fixes it. It uses borrowed weapons and no league points.
- One tip at a time. The parry lesson and the combo lesson came up together in the first fight, and nobody could tell
  what to tap. A lesson now waits until the previous one is gone.
- Measure sound like speed: render every effect to memory and print its peak. A normal hit peaked at 0.05 of 1.0. After
  layering (low thump, noise snap, short room) hits sit at 0.3-0.7, with a limiter so nothing clips.
- A light only behind the actors looks great on an empty stage and hides the actors. Night films needed a front light.
- Simplified models by merging near points: 4.2 to 1.5 million triangles per frame, and a frame draws about 25% faster
  in the software renderer. Never do it to thin things: whiskers turned into white splinters.
- A new method on the character class was missing on the class for loose body parts. One film crashed, and the safety net
  turned 3D off for the whole session. Now one bad character is skipped, and 3D goes off only after 20 failed frames.
- Run every film after a shared change, not a sample. The first picks passed, and the broken one was the tenth.
- A blurred, darker crowd behind the fighters does more for readability than any detail on the fighters.

## 2026-12-24 (trzecia runda: osiem paczek naraz)
- Reviews by eight separate pairs of eyes found what one person had stopped seeing: fighters struck toward the camera
  instead of the rival, and the feet slid. Turning the body 60 degrees toward the rival did more than any new model.
- Compare the auto mode with a human-like bot. AUTO won more often than careful play, so playing by hand had no point.
  Now AUTO is 16-25 points weaker from the second league on, and a match won by hand pays a bonus.
- A second finger was ignored while the first one was down, and a cut that started on your own cat was lost. Test touch
  with two real touch points, not with mouse clicks.
- Parts that are fine alone collide when joined: a boss warning covered the name of a mix, two texts told the same
  thing, two cups were drawn in one place. After joining, look at whole screens again, not only at the test results.
- Difficulty has to be measured again after joining, because three parts changed it. One final was won 46% of the time.
- Win rates per league, human-like bot, 20 whole games: 100, 89, 81 and 73%. A lost final is replayed at once.
- Build worlds in slices of a few milliseconds behind a small loading sign. The first entry to a match froze the screen
  for seconds, and nobody could tell if the game was broken.
- Test scripts that jump straight into a match must wait for the loading sign, or they test an empty scene.
- A local file server inside each test script cannot run out of its time limit in the middle of the work.

## 2026-12-25 (czwarta runda: okładki, komiks, ujęcie zwycięstwa, kamera filmowa, druga fala nowości)
- Look at faces and films at full size. On a contact sheet every cover looked great; at full size a paw hid the hero's
  eyes and a speech bubble sat on the friend's face.
- An option nobody passes is a silent bug. The model had a "snap to the pose at once" switch, and the drawing path never
  handed it over, so faces on frozen pictures were caught in the middle of a move.
- When time stands still, nothing fades. The flash of the last hit stayed on the frozen cover and washed white cats out.
  A freeze must first switch off the lights and bursts that count on time.
- A clip with the same name in another file replaced a new one without a word. A script that lists functions and clips
  defined twice (`dupy.py`) finds it in a second; run it after every join.
- Attacks looked like paw waving because the legs never moved. A sheet with one row per attack and eight columns in time
  showed it in 20 seconds; nobody had noticed it while playing.
- What comes right after the last hit is seen in every match, so it deserves its own shot. Before: the title covered two
  faces, the cards covered the feet and the team stood in a corner.
- Keep one page with the game always running and send it small jobs. A check went from 90 seconds to about 10.
- A comic page drawn from the match itself needs no new pictures: the game grabs four frames and paints them over.
- Closed eyes drawn as a flat line look sleepy; drawn as an arch they laugh. Open mouths that are fine up close read as
  screaming from ten steps away, so the happy crowd needs smaller mouths than the hero in a close-up.
- The same 3D scene became film-like from three things only: a camera placed for the shot, a low angle, and a blurred
  background. No new models. Conversations, the concert and the first look at the camp use it now.
- Choose the detail level by the real distance to the camera. Close-ups used the far models because the level was
  counted from the size on the flat map.
- One letter used for two settings of the same object switched a drawing step off without an error. Search for the
  letter before adding it.
- A sky colour read past the end of its scale turned into stripes in the evening, and one wrong type turned it black.
  Look at every place at morning, evening and night.
- Compress before encrypting, never after: encrypted data does not shrink. The page went from 3.7 MB to 1.3 MB.
- A test server must answer like the real host, also for folders and unknown paths, or the offline copy passes the test
  and fails on the site.
- Shortcuts in tests can invent a flaw: a scene opened by a script without its lead-in looked broken and was fine.
- Closing the page during a match for two would have written the guest team over the real save. Every special mode needs
  one test: close in the middle, open again, compare the save.
- The player's last taps of a fight land exactly where the buttons of the next screen appear. Give new buttons a short
  moment before they listen.
- Test the joined version, not the parts: 36 test programs on the final file, each with its own seed, before sending it.

## 25 December, later: snow, shop, fishing, the comic and the team photo
- A season is one shared number in the materials, not new pictures. Snow, frost, blossom and autumn leaves came from the
  same models with one uniform, for 7 more draw calls in winter and none in summer.
- A test that changes only the light is not a night test: half of the game asks the clock. Change the clock itself.
- Before placing a camera, write down where the big things stand (lamp string, flagpole, trees). Three close-ups had a
  string of bulbs across a face. Props that can cover a face live in their own group, so a shot can hide them.
- The talk camera assumes a standing head. Lying down, push-ups and a jump toward the camera each need their own shot;
  a subject low on the ground is filmed from above.
- To let someone peek from behind a log, sink the figure below the ground and check the depth in the picture:
  36 units shows the ears, 20 shows the eyes.
- A reward stays hidden until the moment it is given. The mat lay on the grass before anyone had brought it.
- A full row of teeth reads as a snarl even in a smile. Only angry faces get it now.
- Players see the camp more often than any film. Idle characters should already be in the middle of doing something, each
  in a different place, the moment the screen opens.
- Two modules used one field of a shared object and one top-level name. Both broke the page only after joining, so the
  name check runs before every build.
- Things held in a paw have their own axes. Ask the drawn part where it points, not its parent.
- A long preview server needs an explicit time limit, or it dies in the middle of a check.

## 25 December, night: living camp, actors and the first minutes
- A new-player test must follow the tutorial like a hand does: drag, tap, read, answer. The old one could only tap, so it
  walked between the camp and the forge for twenty minutes and looked like a bug in the game.
- Test talks with the cats at their stations, not only idle. That is what a new player sees, and three camera flaws lived
  only there. The cure was a story one: everybody puts the weights down and comes to the fire.
- A paw on the chest needs the shoulder turned inward as well as the elbow bent. Compute the joint angles from the target
  point once, then put the numbers in the pose table.
- Parts that look flat, too dark or see-through may be inside out. A script that compares normals with the shape found
  sleeves, cuffs, a beret, headphones, a hat brim and every forged blade.
- Drawing many small parts as one mesh froze the teeth of every cat in one pose. A board with extreme faces showed it,
  a normal scene did not. Parts that move later stay out of the joined mesh.
- Someone who talks holds a weapon in one paw and speaks with the other. A gesture table for two paws needs a one-paw
  version made by a function, not a second table.
- Two guests must never arrive at once. The daily visitor waits outside the picture until the event of the day has
  chosen its scene.
- The gesture follows the words of the sentence, and it ends before the sentence does. Listeners react after the last
  word, each with a different delay.
- A module cannot use a constant of a later module while loading. The page then dies without a picture, so a one-second
  start test runs after every build.
- A large photo is the same 3D world drawn a second time with a different frame width. Afterwards give the camera back
  and clear the stored view, or the screen keeps the proportions of the photo.
- Cut-out without a green screen: the same characters on black and on white; the difference is the transparency. Turn
  vignette and bloom off for it, or grey corners stay.
- A frame that holds a whole group is computed straight from bone positions (the largest reach in four directions).
  Measure after the poses are set: a test that drew every 60th frame gave a shifted frame.
- `enabled` of a button is a function, not a value. Assigning `true` breaks drawing of the whole window.
- A test that prints a failure must also end with an error code. One printed the fault and still ended with 0, so the
  summary of 44 programs looked clean. Search the logs for the failure word as well.
- An activity for two can be drawn before the second cat has joined and before its clock starts. Draw nothing until
  both places are known.
