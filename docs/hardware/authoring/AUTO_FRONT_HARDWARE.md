# Automatic front hardware (2026-12-10)

Studio chooses a front type, not a manufacturer SKU. Existing frontVersion3 auto intents resolve dynamically from actual board geometry. No schema change.

| Intent | Default |
|---|---|
| swing, full overlay | Existing documented GTV ZM-FCHC090BEO |
| swing, partial overlay/shared partition | Existing documented GTV ZM-FCHC080BEO |
| swing, inset | Blum BASIC 71B3750 (exact supported 18 mm row), GTV inset reference for compatible rows |
| lift-up | AVENTOS BASIC HK top v3 |
| fold-up | AVENTOS BASIC HF top v3 |
| up-over | AVENTOS BASIC HS top v3 |
| parallel-up | AVENTOS BASIC HL top v3 |
| drop-down | Existing separate partial stay reference only; no upper flap mechanism substituted |
| fixed | no moving hardware |

Manual wide 155°, HK-S/HK-XS/HKi and future gas springs are alternative families, not automatic defaults. Keep existing advanced hardware choice. Auto does not pick the highest scoring SKU across incompatible families. An AVENTOS family preview may remain visible outside the documented planning range; blocked planning yields no catalogue SKU and no drilling. Unknown mass/fastener data remain unknown. No production qualification.

Explicit manual choice remains on ordinary resize; a deliberate change to an incompatible front type or fit resets to auto unless a new explicit definition is supplied. Legacy v1/v2 behavior is unchanged. Existing v3 auto projects will resolve with the new defaults; saved manual definitions remain intact. 
