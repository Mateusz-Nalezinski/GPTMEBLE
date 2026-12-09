# AVENTOS BASIC v3 – source audit 2026-12-09

Scope: standard overlay wooden board fronts, manual, two side mechanisms. No TIP-ON/SERVO-DRIVE, no narrow frame, mitre, inset, third lift, no production qualification. Keep v2 persisted samples unchanged; v3 is explicitly selected. Geometry and motion stay lightweight.

Sources (printed catalogue page numbers in URL, individual technical sheets are one-based PDF pages):
- HF TD-142/3 EN 06.26 pp2–4,9–11. System screw coordinates 101/229 from cabinet front; H 93.5 for KH480–519, 116 from520; second row 64 below. Ø5 min11.5. Lower front 12.5 from inside side, Z170/189 from lower panel top then 32. 120° 70T5550.TL vs 78Z5500T central hinge. For MD0 upper TB=FAo−11 in exact integer 3..6; centre TB=9−F in exact integer 3..6. Cup Ø35 min12.6. Upper screw pattern45/9.5 from individual data sheet. 175H3100 is horizontal 20/32, not cruciform37/32. Hinge count thresholds width1200 or mass12 kg, width1800 or mass20 kg. X station 100 mm/even spacing is workshop, not Blum. Middle cup screw coordinates and full fastening stack still unqualified. HF arm ranges overlap; shortest feasible is a project decision, not a catalog recommendation. 
- HL TD-145/3 EN 04.26 pp2,5,6. Side 101/229 from front, 63/127 from top, Ø5 min11.5. Front Z per selected arm plus FAo, then 3×32. Lift and arm order numbers in TD are individual, catalog2027/28 set numbers differ. Stabiliser clearance still unqualified.
- HK top catalogue2027/28 pp38,40 and TD-113/1 EN-CA p4. Side37/69/133/165 from front, 36 from top, Ø5 depth11.5. Front62+FAo, pitch32×3, x=SFA+12.5. Min LH173, min depth187 (261 visible hanger), max overlay25.4. No pilot depth assumed for wood screw.
- HS catalogue pp26,28: height/mass table; two-lift set numbers. Front Z195+FAo, side geometry not promoted without crosschecking drawing.
- HK-S catalogue pp48,49: LF ranges, 3×4×35 per side; locating dowels distinct from screws. No v3 drilling until individual drawing datum is checked.
- HK-XS catalogue pp54,56: two mechanisms double individual LF, separate hinges, 3 hinges width900 or LF1800, 4 width1200 or LF2700. Mount datum H137+MD+K+SOB. No drilling yet.
- HKi catalogue pp6,7: sides16–25; min depth271; recess 265×120 radius25 depth12, tolerance and exact datum still require verification. Not modelled as drilling.

Candidate selection only; a SKU must not be used as approved BOM. Standard ranges checked using actual boards; visual preview remains available even if a candidate is out of range. Never apply old sample UV after resize. Unknown pilot dimensions remain unknown. No false approval. 

2026-12-09 follow-up: 78Z5500T product sheet confirms screw-on 45/9.5, cup 35, depth 12.6 and opening 134 degrees. Both upper and middle cup screw axes are 9.5 mm toward the panel interior from the cup centre, with 45 mm pitch. Lower arm bracket must preserve at least 17 mm plus bottom overlay below the lower screw. Added explicit coordinate regression tests.

HK-S follow-up: original Blum standard assembly pages 3, 4 and 6 were visually verified. Added Ø5 minimum 5 mm locating holes, 37/101 mm from front and 74 mm from top, and two front screw axes per side (SFA+12.5, 78-F, then 32). Known screws: front 3.5×15, case 3×4×35 per side. Case screw positions and screw head/stack remain unverified, so no complete fastener assembly. Front bracket and arm-tip preview are re-anchored to calculated front screw axes for all v3 families with known positions.

HS follow-up: retrieved original TD-144/4 EN/04.26, pages 2, 5 and 6. The individual system-screw numbers are 22S2211 / 22S2511 / 22S2811, arm 22S3501. FG includes handle weight once (not twice); min LH307. Side 101/229, 63/127, Ø5 min11.5; front Z195+FAo, SFA+12.5, three pitches32. Wall application minimum gap5 is flagged for verification. This supersedes earlier catalogue set-number and double-handle assumptions.
