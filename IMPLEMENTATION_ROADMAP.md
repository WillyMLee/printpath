# PrintPath Implementation Roadmap

Last updated: 2026-10-11

## 2026-10-11 — Hardware correction: screws only up to 16 mm

- Supersedes the M3 × 30 availability confirmation below. Keep old files as history; mark shelf V10 and panel row V7 on hold for the current kit.
- Prepare shelf V11 with recessed crossbolts and higher captive deck nuts for M3 × 16; retain 708 × 209 footprint, 25 mm rim and 55 mm top height above the bars. No change to nominal seating/span or load status.
- Prepare panel row V8 with 12 mm connector grip for M3 × 16. Retain the three-column grid, both seams and upward continuation. V7/V8 joints must not be mixed.
- User subsequently confirmed M3 × 16 socket-head screws and ordinary M3 nuts; total quantity and actual fit remain to check. No washers or countersunk heads included in the design stack. 26 pairs for shelf plus 4 for this panel bottom row.
- Fresh artifact validation and slicing tracked in [SHORT_HARDWARE_REVIEW.md](SHORT_HARDWARE_REVIEW.md). No printer dispatch, deployment, structural load rating or release of the full panel covers is implied.
- V11/V8 artifacts generated and all ten native plates verified: shelf 53 h 16 min / 1558.09 g; panel bottom row 15 h 40 min / 371.83 g. Ten revision tests and 17 historical/regression tests passed. Physical fit, hardware count and shelf load capacity remain unverified.

## 2026-10-11 — Shelf V10 mechanical print preparation; panel row continuation fixed

- User elects to skip shelf load testing. Recorded that choice without claiming a passed test or a 30–40 lb printed capacity. User confirms M3 × 30 mm screws and M3 nuts are available; total quantities remain to count.
- Shelf V10 separates three floors from two U-rims/two middle rails, resolving the integral-rim printing problem while preserving 25 mm basket depth and 55 mm rim-top height above bar crowns. Seven supports gain fourteen guided adjustable under-bar caps and six captive-nut deck anchor points. Rear seating slots accommodate the original strip's reported +1–2 mm span shortfall (196–197 mm candidate centers); physical fit is not claimed.
- Shelf source plan: 28 printed pieces on eight P1S/PLA plates; 26 M3 × 30 screw/nut pairs. Bolts, nut pockets, adjustment, assembled clearances, print orientations and plate keep-outs have targeted tests. Old shelf meshes remain preserved.
- Confirmed the panel defect: V6's connecting tile had left receivers only and could not connect a third tile. V7 adds right tongues, a mirrored right-edge tile, and upward continuation tongues to all three bottom tiles. Both horizontal seams and the future vertical interface are now digitally checked. Visible row stays 506 × 199.7 mm within the lower 506 × 400 mm cover plan.
- Panel source plan: three bottom-row tiles on two plates, four M3 × 30 screw/nut pairs. The full upper row/middle-bar hooks and shared-rail boundary with the 380 mm upper cover are still not released. Do not reuse V6's slice estimate or assume the old pair is a production center tile.
- Native Bambu Studio CLI slicing/verification is tracked per plate in the new project folders. Existing unsaved GUI work was preserved; no print dispatch or website deployment. Final estimates and success status must come from the new slice receipts, not this design checklist.
- Completed native slicing: shelf eight plates **53 h 15 min / 1,559.71 g PLA**, corrected panel bottom row two plates **16 h 50 min / 408.07 g PLA**. All ten native packages match source geometry/orientation/placement/profile within float-storage precision, have valid G-code checksums, and report no CLI warnings/out-of-bounds objects. Estimates are not guarantees. Physical fit/load capacity remain unverified; no job sent.

## 2026-10-11 — V9 deeper basket; confirmed 25–30 mm rim inside 55 mm height

- User clarified the intended rim is 25–30 mm, not 2–3 mm, while the overall above-bar height remains 55 mm. Selected 25 mm: floor 30 mm above bar crowns, 4 mm skin and support tops 26 mm above crowns. Floor and supports are 20 mm lower than V8.
- Preserved 708 × 209 mm candidate footprint, three sections, seven support positions, 16.4 mm seats and unconfirmed 196 mm span. Perimeter-only walls; no internal raised dividers. The seams are not watertight.
- Redesigned the shorter beams with continuous webs instead of applying the taller version's fixed-size openings. No load-capacity claim follows from this geometry change.
- Added V9 actual-CAD assembly, cutaway and height-section previews, separate study meshes and targeted tests. Preserved V7/V8 mesh history. The 30 mm-rim alternative is exercised in CAD tests, not selected/exported.
- Integral-rim print orientation, under-bar retainers, deck locks, physical span fit and PLA load testing remain unresolved. No production print release, slicer estimates, dispatch or live-site deployment.

## 2026-10-11 — V8 shallow basket rim; shorter supports

- User requested a 5 mm lip and slightly shorter beams. Allocated the original 55 mm above-bar envelope as 46 mm support rise + 4 mm deck + 5 mm rim, keeping the rim top at 55 mm and lowering the floor to 50 mm. This interpretation avoids an unrequested increase in total height.
- Added an outside-only 2.8 mm-thick rim; no internal seam dividers. Retained 708 mm width, three deck sections, seven support locations and candidate bar fit. Original small seam gaps remain; not watertight.
- Generated separate V8 study geometry and actual-mesh assembled/cutaway/height previews while preserving V7. Shorter beam depth is not claimed to retain or establish a 40 lb printed rating.
- Flagged the integral rim's print-orientation consequence: old face-down placement would suspend the floor 5 mm above the bed. No old-profile reuse or unsupported bridging approval; support/orientation versus a separate lip remains to resolve before slicing.
- No new print dispatch, load approval or website deployment. Positive retention and physical testing remain pending.

## 2026-10-11 — Shelf assembled/cutaway views and original span feedback

- User clarifies the tested strip was the original long V3 piece, reported very close but 1–2 mm short. Recorded original 195 mm centers / 208 mm length and separated this from the untested 196/197 pair and local five-notch seat feedback. No new physical fit or precise span was inferred.
- Added fully seated assembly, same-height cutaway and side-height explanation from V7 geometry. The former exploded illustration lifted the deck 85 mm for viewing only; the actual supports are concealed by the fascia.
- Height explanation: 51 mm above bar crowns to deck underside + 4 mm skin = requested 55 mm. Overall support-part height is 59.2 mm including the profiled region below the crown. No added stack height or design-height reduction.
- Preview-only update; study STLs unchanged, retention/load gates remain, and nothing sliced, dispatched or deployed.

## 2026-10-11 — Printed-support shelf V7; no added metal

- User states existing frame can carry 40 lb and declines additional metal beams. Recorded as a user-supplied capacity input, not independent certification. User confirms only PLA is available; current prototype material is PLA.
- Modeled an all-printed geometry study: seven short front-to-back supports under ends/seams/panel centers and three removable ribbed deck sections with full-height black fascia. Candidate width 708 mm, finished top 55 mm above bar crowns, maximum deck support-center gap 118.1 mm. Geometry dimensions are not a strength or creep rating.
- Supports reuse the 16.4 mm seat family. The 196 mm center spacing remains a placeholder pending the already-prepared 196/197 mm trial; no large print based on that assumption.
- Added true-geometry support/exploded previews, study-only STL history and assembly/clearance checks. Finished under-bar retainers, deck fasteners and anti-racking behavior are not modeled/validated yet. Next full-height prototype is one support plus representative deck/retainer after span and hardware details.
- Superseded the hybrid proposal without deleting its history. No new 3MF, slice, load approval, printer dispatch or deployment; previous printer-side-panel hold unchanged.

## 2026-10-11 — Shelf width confirmed; 30–40 lb payload requires structural review

- User confirms 740 mm outside / 710 mm inside and access under both round bars for fasteners. The 708 mm candidate deck leaves nominal 1 mm each end; screws/welds/full-height fit remain to check.
- Recorded estimated 30–40 lb wet plant payload (up to about 18.1 kg), with shelf/support self-weight additional. This is a design input, not the stand's capacity or a measured load.
- User suggests supports first, with the deck latching/sliding onto them. Recommended evaluating concealed metal reinforcement and a supported load-spreading deck, with printed black finish/locators and mechanical retention from below. Hybrid construction remains proposed, not selected; no hardware purchase or new structural CAD.
- Updated the current plan to hold full-shell printing. Printed beams alone do not establish long-term strength, and extra crossmembers on existing round bars do not establish bar/joint/stand capacity. Need upper-rack support/rating and stability review, plus final load-path design.
- Previous shell geometry and sample files preserved as appearance/fit studies. No printer dispatch, slice, new capacity claim or website deployment.

## 2026-10-10 — Shelf design consolidated; matched-span pair prepared (local)

- Added a single current print plan to the V5 height-study folder: three black hollow sections, full-height side faces, finished top 55 mm above bar crowns. Preserved the 740 mm user measurement; 708 mm candidate inside width and 196 mm layout spacing remain unconfirmed.
- Recorded the distinction between bearing fit and retention: five-notch / 16.4 mm seats without pressing; four-notch / 16.2 mm needs pressure. Next-test choice is 16.4 mm, not a claim of final user approval or load capacity.
- Prepared two matched-seat V6 long gauges with 196/197 mm centers, 209/210 mm overall lengths, and one/two identifying notches at the middle edge. These test the reported 1–2 mm shortfall without changing seat diameter between candidates. Source STL/3MF only; no new slice estimate or dispatch.
- Full shelf release remains gated on inside width, both-bar span, wet plant weight/stand capacity, finished mechanical seams, separate positive retention and physical testing. Main shell geometry unchanged; no website deployment, and printer-side-panel hold remains in place.

## 2026-10-10 — Panel recheck and direct-seat shelf fit tests (local)

- User explicitly asks not to start the panel print. Recorded the hold; native saved panel geometry/profile/hash and nominal fit checks re-run. No dispatch. Found unsaved state in the existing Studio session and preserved it by preparing the shelf in a separate window.
- Shelf V2 uses the confirmed 210 mm outside-to-outside bar span and nominal 15 mm diameter to derive 195 mm centers. Full shelf width of 708 mm remains an assumption pending the clear inside width at bar height; wet plant load, stand rating, retention and final joints remain unknown.
- Generated V3 fit gauges only: a 24 × 208 × 11 mm ribbed two-seat strip and three notched samples with 15.2 / 15.6 / 16.0 mm recesses. All rest directly on round bars; no riser legs or forced snap engagement. No load approval.
- Checked connected closed geometry, winding, nominal seated bar clearance including a bounded 0.005 mm faceting correction, lift-off path, wrong-spacing negative control, face-down printability and plate margins. Fixed a source 3MF relationship-type packaging error found during actual Studio import and added a regression check before the successful reload.
- Sliced four PLA parts on one P1S/0.4/Textured PEI plate with no supports: **1 h 31 min / 40.52 g** (Studio estimate), 0.20 mm / four walls / 20% gyroid / 3 mm brim. Native ready file, receipt, actual-CAD visual and step-by-step test guide are in `public/projects/printer-stand-plant-shelf-v3-fit-test-oct-2026/`.
- Nothing sent to printer, no live-site publication. Older panel/shelf files and original Studio sessions preserved. Next physical evidence: sample fit on both bars, span trial left/middle/right, clear width, wet plant weight; remove gauges after testing and do not load them above equipment.

## 2026-10-10 — Full-size V6 edge + connecting tile test (local)

- User explicitly approved **506 mm outer width** for front-push clips over the measured 500 mm frame. Original measured zones remain 500 × 380 mm and 500 × 400 mm.
- Generated two actual-size lower-cover test faces, each 168.267 × 199.7 mm. Three columns/two rows with 0.6 mm seams total 506 × 400 mm; the test pair is 337.133 × 199.7 mm. No silent change to the 400 mm lower reference height.
- Integral, rear-opening pole snaps replace V4's offset receiver; their tapered arms and curved roots are printed upright so the clip profile lies within layers. Three pads reference only the vertical post; the horizontal rail's front offset is not a required input for this test.
- Follow-up: user confirms the horizontal bar and vertical post front faces are flush. Recorded as qualitative user-confirmed alignment; no V6 geometry/profile change or re-slice is needed for this clarification. Physical mounting remains unverified.
- Two rear tongue/receiver joints have M3 × 30 crossbolts and nuts. Two bearing feet rest on the nominal 15 mm bottom bar for self-weight testing. The middle-bar hooks needed for the complete lower cover are still pending.
- A nominal frame-collision test caught rear ribs touching the bottom bar; corrected the lower 15 mm rib depth before slicing. Increased nut-corner clearance before the final slice. Tests cover sizing, closed connected meshes, settled frame clearance, connector sweep, positive bolt retention and bed margin.
- Prepared and sliced a one-plate, two-part PLA project in Bambu Studio with supports and an 8 mm brim: **9 h 30 min / 230.78 g** (slicer estimate). Final native geometry, placement, profile and receipt hash verified; nine V6 tests and seven V4 regression tests pass. Final native receipt and handoff guide are in `public/projects/printer-stand-wire-panels-v6-two-tile-test-oct-2026/`. No print dispatch or live-site deployment.
- Preserved V1–V5. Physical latch fit, seam flushness, removal access and lower-bar seating must be tested before production tiles. Upper cover and shared-middle-rail boundary remain unreleased to prevent overlapping full-height skins.

## 2026-10-10 — Mounted panel flatness feedback and V5 study (local)

- User confirms the V4 sample is flat loose but tilts/bends when mounted. Latest clarification: not appreciable play, but a natural seated angle at the latch/pole. A/B grip choice and retainer use remain unresolved; do not mark the fit accepted.
- Explained that the 60 × 50 mm panel was deliberately a coupon. Proposed a larger approximately 166 × 185 mm corner study for more representative alignment, without approving the 506 mm full-face width.
- Reviewed the source: V4 already connects from the clip back, but a narrow offset neck and receiver clearances may permit tilt. These are hypotheses, not a photo-proven failure mechanism.
- Preserved the initial separate-snap V5 concept, then superseded it with **V5B integral edge tiles** at the user's request. The clips open toward the stand interior so the tile can approach from outside; this changes the old clip architecture instead of simply fusing it to the face.
- V5B shows a ribbed panel with integral clips, three frame-contact pads and a 12-tile full-face mockup. Center tiles use proposed hidden alignment keys/rear locks; lower-cover hooks remain a separate load-support requirement. Frame steps, bolt heads, snap preload, PLA print orientation, release access and full-assembly installation need checking before printable CAD.
- Saved a labeled concept render and review notes. No revised printable file, Studio change, print dispatch or website deployment; existing artifacts preserved.

## 2026-10-10 — Refined original snap + panel-edge fit test (local)

- User accepted the continuous-face assembly direction, prefers the original snap family, and confirmed the original coupons used PLA and no full tiles are printed yet.
- Generated A/B latches with 15.0/14.8 mm nominal channels, softened stepped lead-ins, and a 60 × 50 × 2 mm panel sample at the 5 mm face offset. No screw is required to grip the pole.
- Moved the new receiver center inward to clear the clip wall; added a closed upper stop and one removable M3 crossbolt to prevent lift-off. This receiver is deliberately not a V1 drop-in. Geometry checks cover connected closed meshes, relative assembly sweep and clearances; physical fit remains to test.
- Original C-clips extend past the outer post edge: the sample conceals this with a 3 mm lip. A two-sided full face would be 506 mm wide; that expansion requires user clearance approval before full-panel CAD.
- Saved and actually sliced the native PLA plate in Bambu Studio: three pieces, one plate, **45:52 / 19.92 g**, P1S/0.4/Textured PEI, 0.20 mm, five walls and 100% rectilinear. Left it open; no print sent. Source PETG package remains unsliced.
- Added exact-mesh test render, print/assembly guide, slice receipt and focused tests. The original coupons, V1 panels, V2 clamp projects and V3 assembly study remain preserved. Hooks and full covers are not yet approved; no live-site deployment.

## 2026-10-10 — Full wire-panel V3 appearance study (local)

- User finds the V2 clamp bulky; this is appearance feedback, not a confirmed V2 physical test. Preserved all original coupon, panel and clamp print files.
- Mocked up both stacked panel sections with a single front plane, 5 mm ahead of the nominal metal frame: 2 mm black skin with hidden ribs and inward-facing hardware. Explicitly described this as a slim overlay, not truly flush-to-metal.
- Proposed three lower-panel hooks on the middle crossbar, two upper-panel bearing feet on that bar, rear-adjustable side grips without external bolt ears, and positively fastened rear splices. No top hook beside the worktop.
- Added front/rear assembly views, a middle-bar mounting closeup and scaled section, tile map, design notes and nominal layout checks. Accent hardware colors are explanatory; the finished intent is all black.
- Identified the shared-rail interpretation: two outside heights of 380/400 mm containing the same 15 mm rail yield a 765 mm stack. New 3 × 2 skins per bay are only a study until this and any already-printed tiles are checked.
- Rear tool access, exact rounded-tube profile, positive mount connection, installation sweep and structural retention remain unverified. No revised STL, plate/time promise, print dispatch or live-site deployment in this step.

## 2026-10-10 — Adjustable frame clamp, first print prepared (local)

- Generated a separate V2 grip trial: two identical jaws on one plate, external M4 screws/nuts/washers, no guessed captive pockets or printed threads. Designed around nominal 15 mm poles with a visible closure gap.
- Required test hardware: two M4 × 20 mm flat-under-head screws, two matching nuts, four approximately 0.8 mm thick flat washers. Exact inventory remains to check even though M2–M5 screws are available.
- Opened a second Bambu Studio instance to preserve the existing unsaved coupon. Saved native P1S/0.4/Textured PEI projects with five walls, 0.20 mm layers and 100% rectilinear infill; corrected defaults that the initial generated package failed to retain.
- Verified actual Studio slices: PLA **30:12 / 13.61 g**; PETG **34:03 / 13.52 g**. The loaded slots reported PLA, so the separate PLA fit-test copy is left open. No print was sent.
- Added actual-mesh assembly/orientation renders, a short print/assembly guide, machine-readable slice observations, and focused mesh/profile tests. Original STL/3MF files remain unchanged.
- Still required: physical grip/access test, positively retained panel interface, middle-bar dimensions/access for reinforced hooks, and full seam-retention review. The full lower panel is not approved. These files are local, not published.

## 2026-10-10 — Wire-panel physical fit feedback and lower-panel hooks

- User confirmed all three original latch-coupon fits were slightly loose. The bottom support is a structural pole; direction of play remains unknown. Fit is not production-approved.
- Identified the hook target as the rounded-rectangle middle crossbar separating the two panels. Proposed two upper hooks for the 500 × 400 mm lower panel, reinforced rib connections and positively retained seams.
- Prefer replaceable screw-adjustable side clamps. The user confirmed Kadrick M2/M3/M4/M5 screws are available; M4 is the provisional design choice, with available lengths, head style and matching nuts still to confirm. Clamps remove play; the upper hooks carry the panel weight.
- Audited the existing latch tongue/receiver: the receiver is open-ended without an axial lock. Preserve its nominal interface where possible, but do not reuse it unmodified as a hanging-load attachment.
- Kept the 380 mm upper panel separate because its worktop-side access differs. No hook geometry or new STL has been generated from assumed rail dimensions.
- Preserved baseline STLs/3MF, flagged the original plate guide as excluding the hook revision, and removed instructions that could casually overwrite the printed baseline.
- Next: confirm hardware, actual crossbar dimensions and hook access, then prototype one adjustable clamp and one reinforced hook interface. Check which tiles are already printed and the full seam-retention path before revising the plate plan. Notes are local, not deployed.

## 2026-10-10 — Plant shelf V2, direct round-bar seats (local)

- Replaced the active raised-support direction with recessed underside saddles that rest directly on both photographed round bars. No riser legs; nominal top is about 3.2 mm above the bar crowns.
- User clarified 210 mm outside-to-outside over the bars. With two nominal 15 mm diameters, the layout uses 195 mm center spacing.
- Generated a new ribbed closed-mesh prototype and seat samples, actual-mesh installed/underside renders, and a dimensioned section. These are not sliced or print-approved.
- Reduced the provisional lower shelf width to 708 mm only under the explicit assumption that 740 mm includes two 15 mm end members. Clear width at bar level, wet plant load, stand capacity and retention remain gates.
- Preserved V1 preview and files, added selectable history, and retired its active plate/time estimates. No new top-level project is counted for V2.
- This is a local revision, not a production deployment. Neither the drawer print nor the active wire-panel print was operated.

## 2026-10-10 — Printer stand drawer, photo-informed draft (local)

- Added a separate Tool Drawer project without changing the wire-panel print or plant-shelf work.
- Saved the 210 × 500 × 150 mm bay, confirmed rear 90 mm cord zone, outside-left panel location, and 10 lb contents target separately from assumptions.
- Kept the candidate body at 155 × 370 × 110 mm: 25 mm rear buffer and a 5 mm total mounting contingency within the nominal 180 mm clear width.
- Added closed/open/support renders, a top-view clearance diagram, and design notes. The user's room photo is not copied into public assets.
- Planned four removable black side-cover tiles, an open rear, reinforced two-half drawer, positive stops, and independent weight-bearing supports. The photograph does not establish a right-side bearing rail or a load rating.
- Added selectable views and explicit layout-only status, with no STL/G-code handoff. Plates, grams and time remain pending CAD/slicing.
- Derived the sidebar showcase count from the concept list plus the five existing parent projects; saved design versions do not increase it.
- Remaining: measure actual mounting tubes and minimum clear width, establish load support on both sides and rear access, check spool/cord clearance, then design and test coupons, joints, rails and stops. This draft has not been deployed.

## 2026-08-24 — Vase estimate + Cozy Harvest phone stand

- Calculated the Porcelain Reed STL's solid volume at approximately 216.5 cm³, or about 275 g of PETG; added a clearly labeled 9–11 hour planning range pending the final Bambu Studio slice.
- Added Cozy Harvest Dock as phone-stand version 5 without replacing Tidepool Buddy, Capiz Cove, or the two earlier saved directions.
- Kept the farming-game influence at the level of original pixel geometry: terraced field, structural barn support, stone-bridge cable lip, and replaceable crop tiles; no copied Stardew Valley sprites, logo, characters, or map.
- Expanded the phone selector to three featured studies with responsive three-, two-, and one-column layouts.

## 2026-08-24 — Porcelain Reed vase + Evergarden bouquet

- Added a third saved vase version without replacing Petal Twist or Leaf Bloom.
- Translated the supplied white-vase reference into original printable geometry: 245 mm tall, 36 fine vertical ribs, a softly planted base, a clean round rim, 2.4 mm walls, and a 3.2 mm floor.
- Added the approved vase STL and a white-PETG print guide; the body remains capable of holding real flowers after a leak test.
- Added a coordinated printable-flower study with three interchangeable head silhouettes, universal keyed stems, leaves, snap-fit color centers, and a removable arrangement grid.
- Kept the bouquet labeled as design review until its joints and seven-stem composition have fit-tested STLs.

## 2026-08-24 — Capiz Cove shell study

- Added Capiz Cove as version 4 inside the existing phone-stand project rather than replacing Tidepool Buddy.
- Chose a Filipino-first visual language: white pearlescent capiz-pane rhythm, dark-blue scallop reef structure, and a light-blue measured phone cradle.
- Added a compact two-version selector so Tidepool Buddy and Capiz Cove can be compared and reopened independently; the earlier forest and fern directions remain recorded in project history.
- Avoided reproducing Niʻihau shell lei patterns. Hawaiian shell lei remain a living, specific practice; Capiz Cove keeps only a broad shoreline mood while sourcing its cultural design reference from documented Filipino capiz art and architecture.

## 2026-08-24 — Tidepool Buddy phone stand

- Advanced the saved phone-stand project to a third direction: an original ocean-themed Tidepool Buddy with a manta-like base, curling wave support, and removable sea-foam accents.
- Locked the visual palette to light blue, dark blue, and white as three separately printable parts, keeping the design practical for a single-nozzle P1S without requiring AMS.
- Preserved the earlier forest-guardian and fern-cradle directions as project history rather than replacing them.
- CAD remains gated on the exact phone and case envelope, camera bump, viewing orientation, and charging method; the first print is a lip-depth and viewing-angle coupon.

## 2026-08-19 — Bathroom additions

- Added a priority Sink Rack Drain Bridge concept: removable PETG catch adapter plus measured drain channel so the rack can sit level. CAD remains gated on the rack outlet, sink reach, and available fall; the first artifact is an outlet-and-slope coupon.
- Added two low-clutter bathroom concepts: a ventilated Retainer Drying Dock with washable insert, and a Low-Profile Shower Tool Rail with replaceable open-draining clips.
- Project counts now reflect 17 top-level projects: 1 completed, 4 active, and 12 concepts.
- Next physical input: one straight side photo of the rack and sink, plus the outlet size, horizontal reach to the inside sink edge, and vertical drop.

This is the living implementation record for PrintPath. Update it whenever a feature ships, a workflow decision changes, or a new project exposes friction.

## Product principles

1. Capture intent before dimensions.
2. Prefer deterministic generators and checks for supported templates.
3. Use agents only when ambiguity, novelty, or assembly risk justifies them.
4. Keep Bambu Studio as the final slice-and-print safety boundary.
5. Maintain one shared application database when cloud sync is introduced.
6. Show actual generated geometry in project imagery whenever possible.

## Shipped

| Area | Capability | Status |
| --- | --- | --- |
| Intake | Intent, dimension meaning, fit, Gridfinity relationship, obstacles, and one-part gates | Shipped |
| Printer context | Bambu Lab P1S, nozzle, plate, material, build-volume, wall, and margin checks | Shipped |
| Orchestration | Deterministic, guided, and independently reviewed routes | Shipped |
| Local control tower | IndexedDB projects, drafts, immutable checkpoints, approval, and handoff state | Shipped |
| Bambu handoff | Pairing-protected local bridge, approved-design gate, STL generation, and Studio launch | Shipped |
| Gridfinity gap tray | One 254.4 × 39.4 × 49.4 mm part for a 255 × 40 × 50 mm envelope | Completed |
| Project presentation | Clean actual-STL product renders, readable project typography, and labeled sharing covers | Shipped |
| Information architecture | Maker-focused navigation, room/use template categories, and one unified process page | Shipped |
| Branding | PrintPath cube favicon for browser tabs and bookmarks | Shipped |
| Vase project | Visible saved-version history for Petal Twist v1 and Leaf Bloom v2; both manifold and downloadable | Design review |
| Project controls | Working status filters and persistent version selection | Shipped |
| 7 Wonders Duel organizer | Official inventory research, 196 × 196 × 42 mm reference envelope, four-module layout v1, and measurement gate | Layout v1 |
| Cozy Stickerville organizer | Official inventory map, P1S-aware modular concept, campaign-state workflow, and measurement packet | Research mapped |
| Magnetic hex token pods | Generated single, split, and triple tray STLs, 6 mm magnet-fit coupon, replaceable cups, two-pod connection-test plate, and staged print guide | Printable alpha |
| Vase inspiration | Four original form directions informed by spiral, fan, cloud-stack, and folded-organic references on Thangs | Saved study |
| Deployment | GitHub workflow and Cloudflare Workers static hosting | Shipped |
| Public access | Browse-only showcase with protected project authoring | Shipped |
| AI cost boundary | Signed Maker Mode sessions, server-only OpenAI key, body/token caps, and rate limits | Shipped |
| Print planning facts | Readable plate, print-job, component, material, and time estimates on every project card | Shipped |
| Honest concept estimates | Geometry-backed projects show one planning estimate; project cards and workbench metrics show `Pending CAD` until volume exists | Shipped |
| Cozy source dimensions | Published 305 × 225 × 51 mm box and 181 unsleeved 63 × 88 mm cards mapped; three physical fit checks remain | Shipped |
| Responsive 7 Wonders pipeline | One full-image organizer composition maps published box/card data and reduces the fit gate to three physical checks | Shipped |
| Navigation and library cleanup | Five top-level projects, nested drafts excluded from the count, simplified Overview, and a minimal category-based template list | Shipped |
| Responsive project cards | Card columns follow available workspace width; headings, print facts, and next steps wrap safely on compact desktop and phone layouts | Shipped |
| Organizer presentation standard | 7 Wonders, Cozy Stickerville, and magnetic-token workbenches use one full-image 16:9 layout with contain-fit artwork on desktop and mobile | Shipped |
| Project workspace cleanup | Removed the duplicate thumbnail gallery; active projects use full workbench rows and completed prints have a dedicated archive section | Shipped |
| Project master-detail workspace | Completed-first project index, most-recent marker, minimal clickable cards, and one selected detail workbench | Shipped |
| New concept queue | Pottery signature stamps, perfume Lazy Susan, three saved phone-stand directions, ceramic cabinet risers, and a film-camera toolkit with measurement gates | Outlined |
| Board-game and apartment concepts | Token upgrade studio, five-plate magnetic 3D island scaffold, official-CAD Steam Controller dock, and four-part quiet utility kit | Outlined |
| Draft geometry renders | Product-style mesh previews for Tidepool Buddy, Capiz Cove, Cozy Harvest, and the Evergarden bouquet, with clearly labeled pre-CAD plate, time, and material ranges | Shipped |
| Printer-stand wire panels | Two exact-size 5 × 2 modular covers, ten P1S tile plates, hidden rear seam keys, replaceable side latches, and a three-fit 15 mm frame coupon | Prototype CAD ready |
| Printer-stand plant shelf | Three 245.6 × 208 mm rib-backed topper modules, four hidden seam keys, a 15 mm round-rail coupon, and a gated six-plate support plan | Prototype CAD ready |

## Next implementation candidates

### Project history and learning

- Add a post-print outcome: `perfect`, `too tight`, `too loose`, `warped`, or `failed`.
- Store the actual print date, filament, slicer estimate, and user notes.
- Let a completed project create a revised version without losing the approved artifact.
- Add artifact download links and checksums to the project detail page.

### Central data control tower

- Implement one Convex adapter for projects, versions, approvals, printer profiles, and artifact metadata.
- Keep IndexedDB as the offline cache/outbox after Convex becomes authoritative.
- Reuse Maker Mode identity when cross-device sync is enabled; do not create a second login system.
- Do not create a parallel Cloudflare project database.

### Modeling accuracy

- Add photo-guided measurement capture and annotated reference images.
- Add multi-location measurements for long, tapered, or non-square openings.
- Create reusable test coupons before long prints.
- Validate generated mesh bounds against the approved design packet automatically.
- Add an optional orbitable STL viewer; keep static covers for fast project browsing.

### Bambu workflow

- Record handoff receipts and attach them to the matching project version.
- Test Bambu Studio CLI-based 3MF creation behind an experimental flag.
- Preserve manual slice review before any print action.
- Improve phone reprint guidance as supported Bambu workflows evolve.

### Template pipeline

- Promote templates only after they have a deterministic generator and validation tests.
- Start compound projects with an inventory, plate plan, test-fit stop, and assembly order.
- Create cover renders from the generated artifact rather than illustrative placeholders.

## Suggested next projects

1. **Drawer divider end-cap** — a small, quick print that tests snug-versus-sliding fit.
2. **Board-game token tray** — one compartment with a pour corner; introduces curved access without assembly.
3. **Sleeved-card holder** — tests usable-inside dimensions and finger clearance.
4. **Plant drip tray** — tests PETG defaults, water containment, and exact outside sizing.
5. **Two-part board-game insert** — first compound workflow with a plate and fit-check plan.

## Deferred

- Additional printer models beyond the P1S
- Automatic printing without a human Bambu Studio review
- Public community publishing and template marketplace
- Multi-user live collaboration

## Decision log

- **2026-10-11 — catcher mount clarified:** User selected a push-in tension fit into the chute mouth; stop offering magnets or screw mounting. V2 brief proposes a shallow collar with tapered flexible side tabs, an insertion stop and accessible release; lower-rim bearing depends on actual stationary lip geometry. Require mouth/rim dimensions, safe insertion depth and exact outlet clearance before a small collar test. Body dimensions remain provisional, older concept retained, no catcher print released; shelf/panel files unchanged.

- **2026-10-11 — smaller first-fit plates and compact catcher:** Stage one unchanged V11 shelf support plus two retainers (~3h17 / 83 g PLA), and a 506 × 37 mm V8 three-section panel strip (~2h58 / 64 g PLA). The panel crop preserves both seams and one post clip per end, but requires hand support and does not qualify full-height retention. Both use M3 × 16 hardware. Add an original low-drop P1S purge-catcher body concept with an upward backstop; exact chute-to-outlet/plug gap, rear projection and screw-free mounting choice are required before print release. Preserve all older revisions. Local staging only; no print dispatch or website deployment. See `PRINT_QUEUE.md`.

- **2026-10-10 — seating versus retention clarification:** User says four notches / 16.2 mm contacts fully when pressed; five notches / 16.4 mm does so without pressing. Recommend 16.4 mm for the next bearing-seat/span trial and separate anti-slide/anti-lift retention, rather than depend on interference. This is an assistant recommendation, not final user approval. Both-bar coverage and movement direction remain unknown. V5 geometry already uses the 16.4 mm placeholder and was not regenerated. No new print sent.

- **2026-10-10 — seat pair physical feedback:** User prefers four notches / 16.2 mm, described as a bit tight; five notches / 16.4 mm matches the pole shape but glides too much. Record 16.2 mm as preferred next-trial candidate, not final approval. Clarify full unforced seating, both-bar coverage and sliding versus rocking before locking span-trial geometry. Keep retention separate from interference fit. Existing V5 layout mesh remains unchanged; no new print sent.

- **2026-10-10 — two-seat print and shelf height correction:** Reduced V4 to unchanged four-notch 16.2 mm and five-notch 16.4 mm samples; native Studio estimate 22m3s / 6.37 g PLA, one plate. User confirmed bed/material readiness; job `Shelf Seat Pair - Oct 2026` sent once and acknowledged by the P1S in bed-heating preparation. Receipt lives in the V4 `two-sample-test` folder. User clarified finished shelf top must be 55 mm above round-bar crowns (approximately 70 mm above bottoms), not the V2 low-deck height. V5 now models a hollow, full-height side-walled platform study; width, seat choice, span, connectors, retention and wet-load approval remain pending. No full shelf or panel print dispatched; no website deployment.

- **2026-10-10 — shelf fit feedback:** User confirmed V3 gauges were PLA at 100%. Three-notch 16.0 mm seat was closest but still tight; 15.2/15.6 mm were much too tight. Front-to-back span strip seems 1–2 mm short, not the full 740 mm shelf width. V4 adds an unchanged 16.0 mm control and 16.2/16.4/16.6 mm local seat coupons. Keep span selection separate because the V3 strip used tight 15.6 mm seats: after a seat passes, compare 195/196/197 mm centers using that diameter. V4 is an unsliced source plate; no print dispatched, full shelf unapproved, prior panel hold unchanged. See `public/projects/printer-stand-plant-shelf-v4-seat-followup-oct-2026/TEST-GUIDE.md`.

- **2026-10-10:** Add Pole Laptop Dock and Monitor Mac mini Cradle as local measurement-gated concepts; see `WORKSTATION_MOUNTS.md`. Laptop targets are MacBook Pro and Lenovo ThinkPad with adjustable padded slots and separate sizing inserts; one-at-a-time use is an unconfirmed assumption. User confirmed the stand's 15 mm rounded-square frame, but actual clamp fit and positive bearing location remain unverified. Use bolted, positively supported mounts, model-specific port/vent clearances and cable service loops. Do not assume VESA screw compatibility or mark either design print-ready before fit and load verification. No live-site change is included in this design pass.

- **2026-08-13:** Keep project data local-first and prepare a single Convex adapter rather than adding D1.
- **2026-08-13:** Treat the 255 × 40 × 50 mm dimensions as a maximum available envelope.
- **2026-08-13:** Apply 0.3 mm clearance per horizontal side and 0.6 mm top clearance to the drawer gap tray.
- **2026-08-13:** Describe the tray as adjacent to Gridfinity, not Gridfinity-compatible.
- **2026-08-13:** Use the generated STL as the source for the project cover render.
- **2026-08-13:** Remove Control Tower and Bambu Handoff from primary navigation; explain both as project memory and print handoff within one process page.
- **2026-08-13:** Organize the design library by Kitchen, Bathroom, Bedroom, Board Games, Plants, and Desk & Workshop while keeping Gridfinity as a featured system.
- **2026-08-13:** Keep the water-holding vase seam-free at 245 mm tall; use PETG, a 2.4 mm wall, a 3.2 mm floor, and require a physical leak test.
- **2026-08-13:** Use text-free actual-STL renders inside the interface and reserve labeled covers for sharing or export.
- **2026-08-13:** Treat vase redesigns as versions of one project; keep every artifact available and let one version be explicitly selected.
- **2026-08-13:** Never remove a prior design from the visible project record; experiments remain previewable and downloadable even when another version is selected.
- **2026-08-13:** Project filters must change the visible project set, and selecting a saved version must update the active preview and artifact links.
- **2026-08-13:** Start the 7 Wonders Duel organizer with four lift-out modules; require actual box, sleeve, expansion, and storage-orientation answers before CAD.
- **2026-08-13:** Keep the showcase public while requiring Maker Mode for project authoring and every paid AI request.
- **2026-08-13:** Keep OpenAI credentials server-only; cap, rate-limit, and fail closed on all AI intake requests.
- **2026-08-14:** Treat 196 × 196 × 42 mm as a 7 Wonders Duel reference insert envelope, not a guaranteed fit; require the user's box, sleeve, and deck measurements before CAD.
- **2026-08-14:** Make Cozy Stickerville modular across staged P1S plates because its published 225 × 300 × 53 mm outer box exceeds one P1S plate direction.
- **2026-08-14:** De-risk the magnetic token system with a three-size magnet coupon and separate glue-on cups before integrating magnets into full trays.
- **2026-08-14:** Use Thangs references only as form vocabulary; preserve original PrintPath geometry and the PETG water-holding requirements.
- **2026-08-14:** Show plate count, print jobs, components, material, and time together; label unsliced numbers as estimates and keep Bambu Studio as the final authority.
- **2026-08-14:** Require a two-pod magnetic connection test before batch-printing token storage; one pod alone cannot validate polarity or holding strength.
- **2026-08-14:** Keep organizer artwork in one 16:9 contain-fit presentation instead of maintaining crop-prone project-specific mobile compositions.
- **2026-08-14:** Use full project records for active work and a separate completed archive instead of repeating every project in a thumbnail gallery and a detail row.
- **2026-08-14:** Put completed work first, keep the vase first among active projects as the most recent, and render full diagrams and print facts only for the selected project.
- **2026-08-15:** Keep new ideas as five top-level projects; the creature and nature phone stands remain saved directions inside one project. A third ocean direction was added on 2026-08-24.
- **2026-08-15:** Require test coupons before clay-stamp relief, Lazy Susan bearing fit, phone lip angle, or any lens-cap contact becomes full printable geometry.
- **2026-08-17:** Treat game-specific token replacements as kits inside one reusable studio rather than separate top-level projects for every game.
- **2026-08-17:** Stage the magnetic 19-hex island across five planning plates; keep board magnets permanently captured and prefer ferrous inserts over second magnets in small player pieces.
- **2026-08-17:** Use Valve's official Steam Controller and Puck CAD plus keep-out drawings as the fit authority before creating the holder geometry.
- **2026-08-17:** Group small apartment optimizations into one quiet utility family whose pieces consume no new floor area and share a restrained visual language.
- **2026-08-26:** Distinguish approved-STL renders from geometry-draft renders; show conservative planning ranges for draft projects and keep Bambu Studio as the source of final print time and filament usage.
- **2026-10-10:** Cover the 500 × 380 mm and 500 × 400 mm stand openings with thin face-down tiles, hidden rear keys, and replaceable side-only PETG latches; require the 15 mm frame coupon before any full-panel plate.
- **2026-10-10:** Treat the 740 × 210 mm plant surface as a metal-frame-supported topper, not a free-spanning plastic shelf; split it into three P1S modules and require a round-rail coupon, exact bar offset, wet-load target, and progressive load test before generating the final support pack.
