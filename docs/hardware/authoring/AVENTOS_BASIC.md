# BASIC lift prototypes (2026-12-09)

Manual front.system@1 definitions may opt into the lightweight preview by setting basicLiftPreview=1. They must specify demoWidth, demoHeight, demoDepth, demoThickness, demoBackThickness and demoGap. Fixed-coordinate drilling is rejected after changing any checked dimensions, panel bounds, support sizes or gaps. This is intentionally a manual sample policy, not auto-selection or a manufacturing qualification.

previewOpeningAngle and previewFoldAngle are independent visual values. Fold-up rotates the lower panel around the rear side of the panel; up-over uses a simple roof-clearing trajectory. Optional pairs lift-anchor-left-base/tip and lift-anchor-right-base/tip in geometry produce visual links using the existing motion graph. Each arm can change length, so it is not an OEM linkage. The fixed anchor is on the cabinet, the moving one on a panel. No link is counted as a qualified collider.

Families: HF top, HS top, HL top, HK top, HK-S, HK-XS, HKi. Preserve the differences: folding hinge sets, parallel lift, over-top, compact lift, separate hinges for HK-XS, and milled sides for HKi. Unknown pilot diameter, seating, screw stack, load selection and milling must remain unknown. No production approval. 
