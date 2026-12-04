# Feedback hub round 3 (4 Dec 2026), state at handoff

Hub chat: https://claude.ai/code/session_01JuyZEToSfFXjs5ERYjz83a

## Shipped (main @ 5cc0665, AppInfra #240)
#75 doghouse faces exterior camera, #76 load into Studio, #77-#78 Get in touch popup + bigger text, #79 Light default, #80 2-min day cycle loop, #81 GL pendants out of hover (stools stay), #88 GL invite-only beta (not open source; DT = public beta + open source), #89 Caddy compression/cache (AppInfra #238) + T-036 poster-first load, #90 full-width pin descriptions, #91 blue active pin, #92 DM distinct (no beard, black hair, round glasses, teal), #93 player 4 no stubble, #94 popup stripe texture removed.

## Open (10:35)
- main @ 5fe4d55: T-033, T-037 (phone decks in HTML + CTAs), T-038 (mobile audit, framing, touch controls, #100 sizing) MERGED by another chat but NOT DEPLOYED. Live still runs the 593e738 build. Next hub: deploy main via AppInfra on Menno's "merge"/"ship".
- #101 dog lines NOT on main yet (Dog.tsx still has the Passivhaus line). Small task.
- Check T-033 covered #84 ("?" hover) and #85 (tooltip orphans) before closing them.
- T-037 questions for Menno: EV CTA opens GitHub (is the EV staging URL public?); DT public-beta date (none shown).
- AppInfra issue #241: precompressed sidecars give 206 in the Caddy test; deploy without .br/.zst/.gz until fixed. AppInfra PR #233 still open (older, compress + cache fallback): probably superseded by #238, check before merging.
- Ask Menno: does menno.vg open outside on his phone (screenshot 05:17 showed exterior at night)?

## Locked copy (#101, Dog.tsx)
- Outdoor: "The mower says it's AGI: Autonomous Grass Intelligence. I remain unconvinced." (replaces Passivhaus line) + new "Dug a hole by the pond. Calling it a data lake."
- Indoor: "Dog in the loop: every merge gets a sniff test." (replaces "Barked at the robot mower again...")
- DT builders: six everywhere. DT status: Public beta. GL: Invite-only beta.

Next task ID: T-039. Next feedback item: #102.

## Round 4 hub (https://claude.ai/code/session_01JuyZEUAhM3ffSKiXuWARMr)
- 10:34 `5fe4d55` deployed (AppInfra #242). ~10:55 `ad9a2a8` (#101 + About Me phone fit) deployed (AppInfra #243). #84/#85 confirmed covered by T-033.
- 11:05 Menno locked (round 4): builders "up to six" everywhere (#102); EV labels Prototype + Open source, EV button "View code on GitHub" (#103, EV is AGPL-3.0 code + CC BY 4.0 data); GL keeps no builder count; T-003 approved (STATUS.md only, CONTEXT.md retired). Builders out: T-039 (#102/#103), T-011 (perf), T-002+T-003 (docs). Next: "ship" = merge all three, deploy, close the site.
