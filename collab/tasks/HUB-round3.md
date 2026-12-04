# Feedback hub round 3 (4 Dec 2026), state at handoff

Hub chat: https://claude.ai/code/session_01JuyZEToSfFXjs5ERYjz83a

## Shipped (main @ 5cc0665, AppInfra #240)
#75 doghouse faces exterior camera, #76 load into Studio, #77-#78 Get in touch popup + bigger text, #79 Light default, #80 2-min day cycle loop, #81 GL pendants out of hover (stools stay), #88 GL invite-only beta (not open source; DT = public beta + open source), #89 Caddy compression/cache (AppInfra #238) + T-036 poster-first load, #90 full-width pin descriptions, #91 blue active pin, #92 DM distinct (no beard, black hair, round glasses, teal), #93 player 4 no stubble, #94 popup stripe texture removed.

## Open
- T-033 (branch t-033-slides-fixes, T-025 chat https://claude.ai/chat/a347662e-3af5-436e-8f33-5c24add4a9ea): #82 + part of #86 done; #84 "?" badge hover, #85 tooltip orphans (last line >= 3 words, trim copy) NOT done. Locked-doc line changes to collect from its handoff.
- T-037 phone decks in code (#95 portrait slides in HTML, #96 labelled CTA "Open <app>"): prompt given, status unknown.
- T-038 mobile UX audit + 3D controls + framing (#97, #98, #99 centred on Menno, zoomed out on phone) + #100 phone sizing (toasts up, compact pins) + #101 dog lines: prompt given, status unknown.
- AppInfra issue #241: precompressed sidecars give 206 in Caddy test; deploy without .br/.zst/.gz until fixed.
- Ask Menno: does menno.vg open outside on his phone (screenshot 05:17 showed exterior at night)?

## Locked copy (#101, Dog.tsx)
- Outdoor: "The mower says it's AGI: Autonomous Grass Intelligence. I remain unconvinced." (replaces Passivhaus line) + new "Dug a hole by the pond. Calling it a data lake."
- Indoor: "Dog in the loop: every merge gets a sniff test." (replaces "Barked at the robot mower again...")
- DT builders: six everywhere. DT status: Public beta. GL: Invite-only beta.

Next task ID: T-039. Next feedback item: #102.
