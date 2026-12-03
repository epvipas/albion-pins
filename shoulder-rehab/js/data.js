/* Shoulder Rehab: content data.
 * Every YouTube ID below was checked on 2026-12-03 with YouTube's oEmbed endpoint
 * (it exists and allows embedding). Its thumbnail and auto-generated frames were
 * also reviewed to confirm it shows the named exercise and who demonstrates it.
 * "look" describes what the frames show:
 *   shirtless: male demonstrator shirtless for the frames reviewed
 *   male:      male demonstrator, clothed
 *   female:    female demonstrator
 *   mixed:     several presenters or a talking-head explainer
 */
window.REHAB = (function () {
  const V = (id, title, channel, look, note) => ({ id, title, channel, look, note: note || "" });

  const exercises = [
    // ---------------- MOBILITY ----------------
    {
      id: "pendulum", type: "mobility", name: "Pendulum swings", perDay: 2,
      dose: "30–60 s each direction · twice daily",
      summary: "Gentle, gravity-driven movement to ease pain and keep the joint moving.",
      start: "Lean forward with your left hand on a table or chair back. Let the right arm hang straight down, fully relaxed.",
      steps: [
        "Shift your body weight gently so the arm sways forward and back.",
        "Then side to side, then small circles each way.",
        "The arm swings because your body moves. Don't lift it with your shoulder muscles.",
      ],
      errors: ["Actively swinging the arm with the shoulder muscles", "Making circles too large", "Rounding or straining the lower back"],
      cautions: ["Should feel easy and soothing, not painful.", "If bending forward bothers your back, support your chest on a table."],
      videos: [
        V("-37fDuC83DQ", "How to Properly Perform Pendulum Exercises", "The Physical Therapy Advisor (Ben Shatto, DPT)", "male", "Clear, focused demo by a physical therapist."),
        V("wD3jQJ-dGnY", "Pendulum Exercises Done Correctly!", "Ortho Eval Pal (Paul Marquis, PT)", "male", "Explains the common mistake of muscling the arm."),
      ],
    },
    {
      id: "tableslide", type: "mobility", name: "Table slides (assisted flexion)",
      dose: "10–15 reps · daily",
      summary: "Uses your body, not the sore shoulder, to move the arm forward and up.",
      start: "Sit side-on or facing a table. Rest your right hand on a towel on the table top.",
      steps: [
        "Lean your body forward, letting the hand slide away along the table.",
        "Go until you feel a gentle stretch. Stop well before significant pain.",
        "Sit back up, letting the hand slide back. Keep the shoulder relaxed throughout.",
      ],
      errors: ["Pushing the arm with shoulder effort instead of leaning", "Shrugging the shoulder up to the ear", "Holding your breath"],
      cautions: ["Stop before significant pain. Range should improve gradually over weeks."],
      videos: [
        V("hN4r5srqnHg", "Shoulder Rehabilitation Exercise - Table Slides Demonstration", "TSAOG Orthopaedics & Spine", "male", "Seated table slide with towel, male clinician."),
        V("xKgqYhfs8BQ", "Table Slide Shoulder Flexion", "Defence Forces Physiotherapy", "female", "Good side view of the forward lean."),
      ],
    },
    {
      id: "stickER", type: "mobility", name: "Assisted external rotation with stick",
      dose: "10 reps · 5–10 s holds · daily",
      summary: "The left arm guides the right forearm outward. This keeps rotation moving without loading the cuff.",
      start: "Stand or lie on your back. Right elbow tucked into your side, bent to 90°. Hold a stick, umbrella or broom handle in both hands.",
      steps: [
        "Use the left hand to push the stick so the right forearm rotates outward.",
        "Keep the right elbow pinned to your side; a rolled towel under the arm helps.",
        "Hold 5–10 seconds at a comfortable stretch, then return.",
      ],
      errors: ["Elbow drifting away from the body", "Arching the back or twisting the trunk", "Forcing into pain at the end of range"],
      cautions: ["Gentle stretch only. Don't force painful end-range movement, especially if stiffness is increasing."],
      videos: [
        V("8OQett2hM4s", "Increasing Shoulder External Rotation", "The Prehab Guys", "male", "Short standing stick demo (17 s)."),
        V("-b2rMamJeqo", "Supine Shoulder External Rotation with Stick", "Defence Forces Physiotherapy", "mixed", "Lying-down version, easiest to relax into."),
        V("IxLuC-Bw8T4", "Shoulder Cane Stretch (for External Rotation)", "Ortho Eval Pal (Paul Marquis, PT)", "mixed", "PT coaching a patient through the lying version."),
      ],
    },
    {
      id: "wallwalk", type: "mobility", name: "Wall walking / wall slides",
      dose: "10 reps · daily",
      summary: "Fingers walk or slide up a wall to gradually regain overhead reach.",
      start: "Stand facing the wall (or side-on for abduction), about an arm's length away. Fingertips on the wall at chest height.",
      steps: [
        "Walk the fingers (or slide the hand on a towel) up the wall.",
        "Step closer as you go if comfortable. Stop at a mild stretch.",
        "Slide back down slowly with control.",
      ],
      errors: ["Hitching the shoulder up toward the ear", "Arching the lower back to fake extra height", "Pushing through sharp pain"],
      cautions: ["Pain above shoulder height is common here. Work within the comfortable range and expect gradual gains."],
      videos: [
        V("V7-M7UONtwI", "Wall Walks", "Tangelo Health", "male", "Classic finger-walk up the wall."),
        V("Eaj_NG5_hIo", "Exercises for Shoulder Pain: Wall Slides", "British Elbow & Shoulder Society (BESS)", "female", "UK shoulder society. Towel wall-slide version."),
      ],
    },
    {
      id: "scapset", type: "mobility", name: "Scapular setting",
      dose: "10 reps · 5 s holds · daily",
      summary: "Teaches the shoulder blade to sit in a good position before you load the arm.",
      start: "Sit or stand tall, arms relaxed by your sides.",
      steps: [
        "Gently draw the shoulder blades back and slightly down, as if into your back pockets.",
        "About 30% effort. You should still be able to breathe and talk easily.",
        "Hold 5 seconds, relax fully, repeat.",
      ],
      errors: ["Shrugging up instead of setting down", "Squeezing too hard", "Sticking the chest or ribs out"],
      cautions: ["This should be pain-free. Use it as the 'set' position before band work."],
      videos: [
        V("N6XOYoBZE4E", "Scapula Setting for posture and shoulder/back pain", "Northallerton Osteopaths (UK)", "male", "Exactly this exercise, front and side views."),
        V("RBsNqZhX1gk", "Scapular Depression and Retraction", "Evolve Chiropractic", "male", "Kneeling and lying progressions."),
        V("_94If_xw7Lg", "Scapula Strengthening Exercises | Early Shoulder Rehab", "Physiotutors", "mixed", "Physio education channel. Shirtless back in the thumbnail; presenter in a polo for the intro."),
      ],
    },
    {
      id: "crossbody", type: "mobility", name: "Cross-body stretch",
      dose: "3 × 15–20 s · only if comfortable",
      summary: "Stretches the back of the shoulder (posterior capsule and cuff).",
      start: "Stand or sit tall. Bring the right arm across the chest at shoulder height or a little lower.",
      steps: [
        "Use the left hand at the right elbow (not the wrist) to ease the arm across.",
        "Keep the right shoulder blade down. Don't let the shoulder roll forward.",
        "Hold 15–20 seconds at a gentle stretch.",
      ],
      errors: ["Pulling at the wrist and twisting the elbow", "Letting the shoulder blade wing forward", "Lifting the arm too high"],
      cautions: ["Skip this stretch if it causes pain at the top of the shoulder (AC joint)."],
      videos: [
        V("udHa1DL3aac", "Posterior Capsule and Rhomboid Stretch", "The Prehab Guys", "shirtless", "Shirtless male demonstrator throughout; clear view of the shoulder blade."),
        V("swvXpKN832E", "How to Properly Perform the Cross Body Stretch", "The Prehab Guys", "shirtless", "Shirtless back view: right vs wrong scapular position."),
        V("aIq0fLi8iak", "Shoulder Crossbody Stretch", "React Physical Therapy", "male", "20-second basic demo."),
      ],
    },

    // ---------------- STRENGTH ----------------
    {
      id: "isoER", type: "strength", name: "Isometric external rotation",
      dose: "8–10 reps · 5–10 s holds",
      summary: "Loads the rotator cuff with no movement. This is usually the best-tolerated way to start.",
      start: "Stand side-on to a wall or door frame, right side nearest. Elbow tucked at your side, bent to 90°, thumb up. Back of the wrist against the wall (a folded towel is comfortable).",
      steps: [
        "Press the back of the hand gently outward into the wall. Nothing should actually move.",
        "Build up to about 30–50% effort, keeping pain at 0–3/10.",
        "Hold 5–10 s, relax, repeat.",
      ],
      errors: ["Elbow coming away from the side", "Pushing so hard the trunk twists", "Holding the breath"],
      cautions: ["Effort should be moderate and comfortable. Reduce pressure if pain rises above 3/10."],
      videos: [
        V("NoNzQc3jLfA", "Isometric Shoulder External Rotation", "E3 Rehab Exercise Library", "male", "Exact exercise, short demo by a physical therapy clinic."),
        V("Ui80_Sw4Mqc", "Shoulder External Rotation Wall Isometric", "The Movement Clinic", "male", "Doorway version."),
        V("npIr82HHjXA", "Best Shoulder Pain Relief Exercises | Rotator Cuff Tendinopathy", "Physiotutors", "shirtless", "Shirtless male physio. Covers rotator cuff tendinopathy exercises in general, not this exercise alone."),
      ],
    },
    {
      id: "isoIR", type: "strength", name: "Isometric internal rotation",
      dose: "8–10 reps · 5–10 s holds",
      summary: "The opposite direction: press the palm inward against a door frame.",
      start: "Stand facing the edge of a door frame with your right side next to it. Elbow tucked and bent to 90°. Palm against the frame.",
      steps: [
        "Press the palm gently inward toward your stomach. No movement.",
        "About 30–50% effort, pain 0–3/10.",
        "Hold 5–10 s, relax, repeat.",
      ],
      errors: ["Elbow drifting forward", "Rolling the shoulder forward as you press", "Going too hard too early"],
      cautions: ["Same rule as before: moderate effort, symptoms settle afterwards."],
      videos: [
        V("wMJMGwnPb5c", "Isometric Shoulder Internal Rotation", "Elite Performance Institute", "male", "Exact exercise using a rack upright."),
        V("0d8OPH6aeo8", "Isometric shoulder internal rotation wall", "Rehab My Patient", "female", "Simple wall-corner version."),
      ],
    },
    {
      id: "bandER", type: "strength", name: "Resistance-band external rotation",
      dose: "2 × 10–12 reps",
      summary: "Progression from isometrics once those feel easy. Slow and controlled, especially on the return.",
      start: "Band anchored at elbow height to your left. Stand side-on. Right elbow tucked into your side, with a small rolled towel between elbow and ribs. Forearm across the stomach.",
      steps: [
        "Set the shoulder blade (see scapular setting).",
        "Rotate the forearm outward, keeping the elbow on the towel, about 2 s out.",
        "Return slowly, about 3 s. Don't let the band snap you back.",
      ],
      errors: ["Elbow leaving the side (it becomes a deltoid exercise)", "Leaning or twisting the trunk", "Band too heavy, so the movement turns jerky"],
      cautions: ["Start with the lightest band. Introduce this only once isometrics are comfortable."],
      videos: [
        V("U1hIHwLsiq8", "Top 3 Rotator Cuff Exercise Mistakes", "ATHLEAN-X (Jeff Cavaliere, PT)", "shirtless", "Shirtless, muscular presenter. Technique faults in band rotation. Gym-oriented channel with an energetic style."),
        V("_UvmPNGtlPM", "Shoulder External Rotation with Resistive Band", "AskDoctorJo (DPT)", "female", "Plain, slow demo (bilateral band version)."),
        V("npIr82HHjXA", "Best Shoulder Pain Relief Exercises | Rotator Cuff Tendinopathy", "Physiotutors", "shirtless", "Shirtless male physio. Covers cuff tendinopathy exercise in general."),
      ],
    },
    {
      id: "bandIR", type: "strength", name: "Resistance-band internal rotation",
      dose: "2 × 10–12 reps",
      summary: "The mirror image: pull the forearm in toward your stomach.",
      start: "Band anchored at elbow height to your right. Stand side-on. Right elbow tucked with a towel roll. Forearm pointing forward or slightly out.",
      steps: [
        "Pull the forearm in across the stomach, keeping the elbow by your side.",
        "Pause, then return slowly.",
      ],
      errors: ["Elbow flaring out", "Rolling the shoulder forward", "Rushing the return"],
      cautions: ["Usually well tolerated. Still respect the 0–3/10 pain rule."],
      videos: [
        V("7bXPgfGzW9k", "Standing Banded Internal Rotation (Neutral)", "E3 Rehab Exercise Library", "male", "Exact exercise, clean demo."),
        V("ZXncuZKonas", "Internal rotation shoulder strengthening with band", "Rehab My Patient", "female", "Front view with movement arrow."),
      ],
    },
    {
      id: "scaption", type: "strength", name: "Scaption",
      dose: "2 × 10 reps",
      summary: "Raises the arm in the 'scapular plane' (about 30° forward of sideways), which is kinder to the cuff than straight lateral raises.",
      start: "Stand tall, shoulder blades set. Arms by your sides, thumbs up.",
      steps: [
        "Raise the arms in a shallow V, about 30° forward of straight out to the side.",
        "Lift only to a comfortable height. Below shoulder height at first is fine.",
        "Lower slowly. Start with no weight; later perhaps 0.5–1 kg if tolerated.",
      ],
      errors: ["Shrugging to get the arm up", "Thumbs turned down ('empty can')", "Going higher than symptoms allow"],
      cautions: ["Pain above shoulder height is a feature of your symptoms. Cap the range there until it settles."],
      videos: [
        V("sJYXn8thNEQ", "Shoulder Scaption", "ReQuest Physical Therapy", "male", "Front and side views showing the plane."),
        V("N3P7rp7bCYc", "Dumbbell Scaption Raise", "The Active Life", "male", "Light dumbbell version, a later progression."),
      ],
    },
    {
      id: "serratus", type: "strength", name: "Wall push-up plus (serratus)",
      dose: "2 × 10 reps",
      summary: "Strengthens serratus anterior, which keeps the shoulder blade moving well around the ribcage.",
      start: "Stand facing a wall, hands on the wall at shoulder height, slightly wider than shoulders.",
      steps: [
        "Do a gentle wall press-up.",
        "At the top, keep pushing so the shoulder blades glide forward around the ribs (the 'plus').",
        "Relax back, then repeat.",
      ],
      errors: ["Sagging hips", "Shrugging the shoulders up", "Missing the 'plus' at the end"],
      cautions: ["Keep it pain-free. Progress later to a bench or the floor."],
      videos: [
        V("ILNQF20c1dU", "Wall Push Up Plus: Serratus Anterior Activation", "MYo Lab Health & Wellness", "male", "Exact exercise, side view."),
        V("RFbjeyq_ZPc", "Push Up Plus", "E3 Rehab Exercise Library", "male", "Floor progression for later weeks."),
        V("oMSVe7PWJ3o", "Wall Slides for Serratus Anterior Activation", "The Prehab Guys", "shirtless", "Shirtless back view; you can see the shoulder blade glide. A related serratus drill, not the push-up plus itself."),
        V("VCPp1DUypo0", "How to Fix Scapular Winging (Step by Step)", "ATHLEAN-X", "shirtless", "Shirtless model; serratus-focused. More advanced; for later stages."),
      ],
    },
  ];

  // Programme phases. Week numbers are 1-based.
  const phases = [
    {
      weeks: [1, 2], name: "Phase 1: Settle & move",
      goal: "Calm symptoms, keep moving comfortably, start gentle cuff loading.",
      mobility: ["pendulum", "tableslide", "stickER", "wallwalk", "scapset"],
      strength: ["isoER", "isoIR"],
      notes: [
        "Mobility daily. Strength 3× per week with a rest day between.",
        "Leave out the cross-body stretch for now, or add it only if comfortable.",
        "Pause overhead pressing and lateral raises (see Gym).",
      ],
    },
    {
      weeks: [3, 4], name: "Phase 2: Begin dynamic loading",
      goal: "Swap in band rotations once isometrics feel easy. Introduce scaption and serratus.",
      mobility: ["pendulum", "stickER", "wallwalk", "scapset", "crossbody"],
      strength: ["isoER", "bandER", "bandIR", "scaption", "serratus"],
      notes: [
        "Keep isometric external rotation as a warm-up.",
        "Scaption with no weight, below shoulder height at first.",
        "Progress one exercise at a time.",
      ],
    },
    {
      weeks: [5, 6], name: "Phase 3: Build capacity",
      goal: "Gradually increase resistance and range.",
      mobility: ["stickER", "wallwalk", "scapset", "crossbody"],
      strength: ["bandER", "bandIR", "scaption", "serratus"],
      notes: [
        "When 2 × 12 is easy with no next-morning flare, step up the band or add 0.5–1 kg to scaption.",
        "Start light pressing at reduced range if symptoms allow (see Gym).",
      ],
    },
    {
      weeks: [7, 8], name: "Phase 4: Return to training",
      goal: "Keep the cuff work going and gradually reintroduce gym movements.",
      mobility: ["wallwalk", "scapset", "crossbody"],
      strength: ["bandER", "bandIR", "scaption", "serratus"],
      notes: [
        "Cuff work can become 2× per week as a maintenance routine.",
        "Reintroduce one aggravating lift at a time, starting light.",
        "If you're not clearly improving by now, get a physiotherapy or clinical review.",
      ],
    },
  ];

  const milestones = [
    { id: "coat", label: "Putting on a coat" },
    { id: "overhead", label: "Reaching overhead (shelf)" },
    { id: "side", label: "Reaching out to the side" },
    { id: "behind", label: "Reaching behind back" },
    { id: "sleep", label: "Lying on right side at night" },
  ];
  const milestoneScale = ["Can't", "Very painful", "Some pain", "Mild", "Easy"];

  const gymVideos = [
    V("ItVl70_M544", "“My Shoulder Hurts When I Bench Press”", "ATHLEAN-X (Jeff Cavaliere, PT)", "mixed", "Bench-press modifications. Shirtless model in the thumbnail; presenter in a T-shirt."),
    V("tcSB11crOis", "The Overhead Shoulder Pain Solution", "ATHLEAN-X", "shirtless", "Shirtless male model for much of it. Overhead pain and scapular control."),
    V("_QdIgoJ1G0o", "Working Out with a Shoulder Injury (You Can If…)", "ATHLEAN-X", "male", "Training around a sore shoulder."),
    V("kL3cIDFUafU", "Rotator Cuff Stretches (The Ones You Really Need)", "ATHLEAN-X", "shirtless", "Shirtless presenter throughout."),
  ];

  const clinicalVideos = [
    V("7qclKHXElEE", "Rotator Cuff Related Shoulder Pain | Physiotherapy Guideline Review", "Physiotutors", "mixed", "Evidence summary of the leading working diagnosis."),
    V("QIyGVHzSAZM", "Subacromial Pain Syndrome | Early Phase Rehab", "Physiotutors", "mixed", "Early-stage exercise examples."),
    V("WyB4iJWj1Z8", "Subacromial Pain Syndrome | Intermediate Phase Rehab", "Physiotutors", "female", "Mid-stage progression."),
    V("mC_gYttfbBw", "Subacromial Pain Syndrome | Late Phase Rehab", "Physiotutors", "female", "Late-stage loading."),
  ];

  // ---- Callum (AI-generated, MiniMax H3) clips ----
  // List exercise ids once their files exist in media/callum/<id>.mp4 + <id>.jpg.
  // See media/BRIEF-callum-h3.md. They are added as the first video option.
  const CALLUM_CLIPS = ["pendulum", "tableslide", "stickER", "wallwalk", "scapset", "crossbody", "isoER", "bandER", "bandIR", "scaption", "serratus"];
  const CALLUM_INTRO = true;
  exercises.forEach(ex => {
    if (CALLUM_CLIPS.includes(ex.id)) ex.videos.unshift({
      id: "callum-" + ex.id, src: "media/callum/" + ex.id + ".mp4", poster: "media/callum/" + ex.id + ".jpg",
      title: "Callum demonstrates: " + ex.name, channel: "AI-generated demo (MiniMax H3)", look: "ai",
      note: "AI-generated illustration of the exercise, checked against the real-person reference videos below.",
    });
  });
  const intro = CALLUM_INTRO ? { id: "callum-intro", src: "media/callum/intro.mp4", poster: "media/callum/intro.jpg",
    title: "Meet Callum", channel: "AI-generated (MiniMax H3)", look: "ai", note: "", sound: true } : null;

  // Every app-hosted media file, for the offline download in Settings.
  const mediaFiles = [];
  [intro, ...exercises.flatMap(ex => ex.videos)].forEach(v => { if (v && v.src) mediaFiles.push(v.src, v.poster); });

  return { exercises, phases, milestones, milestoneScale, gymVideos, clinicalVideos, intro, mediaFiles };
})();
