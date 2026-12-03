# Production brief: Callum exercise demos (MiniMax H3)

These clips go in the Shoulder Rehab app (`shoulder-rehab/` on branch `claude/lucid-faraday-7dkwyd` of `epvipas/albion-pins`). They replace the mixed YouTube demonstrators with one consistent presenter. The YouTube videos stay as "real-person reference" options.

**This is a rehab app, so correct technique matters more than looks.** Every clip must be checked against the verified reference video listed for it, using the "must" and "must not" points. Reject takes where the elbow drifts, hands morph, the band passes through the body, or the wrong arm moves.

## Global spec

| | |
|---|---|
| Model | MiniMax H3 via the video-suite ComfyUI (`MiniMaxH3ReferenceToVideo`, or `MiniMaxH3ImageToVideo` from a Callum start frame if identity holds better) |
| Character | **Callum**, from the existing Geek Gods cast reference image(s); identity locked in `subject_definitions` |
| Wardrobe | **Intro clip:** white ribbed gym vest (tank top), plain dark shorts, trainers. **All exercise clips:** shirtless, same plain dark shorts and trainers. No logos, jewellery or text. |
| Set | One neutral, well-lit physio/gym studio used for every clip: pale grey wall, light wood floor, soft even key light, no clutter. Props only where an exercise needs them (table and towel, wooden dowel, door frame, light band anchored to a wall hook, 1 kg dumbbell). |
| Framing | 16:9, full body or three-quarter, **static camera** (Static Shot) unless noted. Shoulder and shoulder blade clearly visible. |
| Side | **Callum works his RIGHT arm** in every exercise (matches the user's affected shoulder). |
| Length | 8–10 s per exercise clip (2–3 slow reps or one long hold). Intro 10–12 s. |
| Pace | Slow and controlled, roughly 2 s out and 3 s back. Nothing ballistic. |
| Audio | Intro: one spoken line (below). Exercise clips: quiet room tone only, no music, no dialogue. The app plays them muted on loop. |
| Style | Clean, natural, clinical-educational. Not glamour: neutral expression, relaxed, focused on the movement. |

## Deliverables

Put these in `shoulder-rehab/media/callum/`:

- `<id>.mp4`: H.264, 1280×720, 24 fps, CRF about 26, `-movflags +faststart`. **Strip audio** for exercise clips (`-an`); keep AAC audio for `intro.mp4`. Aim for 4 MB or less each.
- `<id>.jpg`: a poster frame (mid-movement, about 1280×720, quality 80).
- Filenames must match the `id` values below exactly.

Generate **`intro`, `pendulum` and `bandER` first** as a test batch and get the user's approval before doing the rest.

---

## intro: white vest
Callum stands centre-frame in the studio wearing the white gym vest. He looks at camera, gives a small friendly nod, gestures briefly to his right shoulder, then relaxes his arms.
Spoken line, warm British accent: *"Hi, I'm Callum. Let's look after that right shoulder: slow, controlled, and never through sharp pain."*
Camera: static, mid shot, slight push in with small amplitude at slow speed.

## pendulum: Pendulum swings
- **Setup:** standing, bent forward about 45°, left hand resting on a table edge. The right arm hangs straight down, completely relaxed.
- **Action:** he gently rocks his body weight, so the hanging right arm sways in small forward-and-back arcs, then small circles.
- **Must:** the arm swings passively because the body moves; right hand loose; small arcs of about 20–30 cm.
- **Must not:** actively lift or fling the arm; big circles; strained back.
- **Camera:** side-on at 45°, full body.
- **Reference:** YouTube `-37fDuC83DQ`

## tableslide: Table slides (assisted flexion)
- **Setup:** seated beside a table, right hand on a small towel on the table top.
- **Action:** he leans his trunk forward so the hand slides away along the table, pauses at a gentle stretch, then sits back as the hand slides back.
- **Must:** the movement comes from the trunk leaning; shoulder relaxed.
- **Must not:** shrugging; pushing with the arm.
- **Camera:** side view.
- **Reference:** `hN4r5srqnHg`

## stickER: Assisted external rotation with stick
- **Setup:** standing, right elbow tucked against his side with a rolled towel, bent at 90°. Both hands hold a wooden dowel horizontally in front.
- **Action:** the left hand pushes the dowel so the right forearm rotates outward. He holds briefly, then returns.
- **Must:** right elbow stays pinned to his side; trunk still.
- **Must not:** elbow drifting out; twisting the body.
- **Camera:** front-on.
- **Reference:** `8OQett2hM4s`

## wallwalk: Wall walking
- **Setup:** facing a wall about arm's length away, right fingertips on the wall at chest height.
- **Action:** the fingers walk slowly up the wall to a comfortable height (around head height), then slide back down.
- **Must:** shoulder down and relaxed.
- **Must not:** hitching the shoulder to the ear; arching the back.
- **Camera:** side-on at 45° from behind, so the shoulder blade is visible.
- **Reference:** `V7-M7UONtwI`

## scapset: Scapular setting
- **Setup:** standing tall, back to camera, arms relaxed.
- **Action:** he gently draws both shoulder blades back and slightly down, holds 3–5 s, then relaxes. Repeat once.
- **Must:** subtle and visible shoulder-blade movement; neck relaxed.
- **Must not:** shrugging up; puffing the chest; exaggerated squeeze.
- **Camera:** from behind, upper body.
- **Reference:** `N6XOYoBZE4E`

## crossbody: Cross-body stretch
- **Setup:** standing, the right arm brought across the chest at or just below shoulder height.
- **Action:** the left hand, placed **at the right elbow**, eases the arm across. He holds the stretch.
- **Must:** right shoulder blade stays down.
- **Must not:** pulling at the wrist; arm above shoulder height.
- **Camera:** three-quarter from behind on the right.
- **Reference:** `udHa1DL3aac`

## isoER: Isometric external rotation
- **Setup:** standing side-on, right side next to a door frame. Right elbow tucked at 90°, thumb up. The back of the right wrist rests against the frame with a folded towel.
- **Action:** he presses outward into the frame with **no joint movement**. Show visible light muscle engagement in the back of the shoulder for about 5 s, then relax.
- **Must:** nothing moves; elbow stays at his side.
- **Must not:** the arm moving; trunk twisting.
- **Camera:** front-on.
- **Reference:** `NoNzQc3jLfA`
- **Note:** if H3 can't show a convincing static hold, deliver a good still instead. The app can show it with arrows.

## isoIR: Isometric internal rotation
As for `isoER`, but the **palm** presses **inward** against the door-frame edge.
- **Reference:** `wMJMGwnPb5c`

## bandER: Resistance-band external rotation
- **Setup:** a light band is anchored at elbow height to his **left**. He stands side-on. The right elbow is tucked on a rolled towel at 90°, with the forearm across his stomach holding the band.
- **Action:** he rotates the forearm outward against the band (about 2 s), then returns slowly (about 3 s). Two reps.
- **Must:** elbow stays on the towel; band stays continuous and taut, attached to the anchor and his hand.
- **Must not:** elbow leaving his side; band clipping through his body; jerky movement.
- **Camera:** front-on, three-quarter body.
- **Reference:** `U1hIHwLsiq8`

## bandIR: Resistance-band internal rotation
- **Setup:** the band is anchored at elbow height to his **right**. The right elbow is tucked on a towel, with the forearm pointing forward.
- **Action:** he pulls the forearm in across his stomach, then returns slowly. Two reps.
- **Must:** elbow stays by his side.
- **Must not:** shoulder rolling forward.
- **Camera:** front-on.
- **Reference:** `7bXPgfGzW9k`

## scaption: Scaption
- **Setup:** standing tall, arms by his sides, thumbs up, holding a light (1 kg) dumbbell in each hand.
- **Action:** he raises both arms in a shallow V, about 30° forward of straight out to the side, to shoulder height only, then lowers slowly.
- **Must:** thumbs up; shoulders down.
- **Must not:** shrugging; going above shoulder height; arms straight out to the side.
- **Camera:** front three-quarter.
- **Reference:** `sJYXn8thNEQ`

## serratus: Wall push-up plus
- **Setup:** facing a wall, hands at shoulder height slightly wider than his shoulders, body straight.
- **Action:** a slow wall press-up. At the top he keeps pushing so the shoulder blades glide forward around the ribcage (the "plus"), then relaxes back.
- **Must:** the "plus" is visible at the shoulder blades.
- **Must not:** sagging hips; shrugging.
- **Camera:** three-quarter from behind, so the shoulder blades are visible.
- **Reference:** `ILNQF20c1dU`
