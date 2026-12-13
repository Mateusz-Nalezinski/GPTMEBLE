# Hardware Authoring v2 — Front system

Read the complete contract. Return one closed JSON definition, authoringVersion:2, template front.system@1. No scripts, URLs that load code or meshes. Source every technical fact with exact SKU, PDF page, revision and hash if available. Missing or contradictory data: unknown/conflict. Never infer screws from pilot diameter. Visual dimensions do not qualify manufacturing. This package is generated from code.

Units mm / deg / count / scalar / kg / kg/m3 / kg-mm. Context read-only parameters: width,height,depth,frontThickness,massKg,powerFactor,pAWidth,pAHeight,pAThickness,pBWidth,pBHeight,pBThickness. Context means actual resolved furniture dimensions, not manufacturer evidence. Define compatibility with explicit min/max fact references; omitted limit is not an invented zero. HF total mass includes handle; unequal upper panel must obey the actual product documentation.

Roles: panel.a/b, support.left/right/top/bottom. Anchors use actual sheet A/B/U0/U1/V0/V1 and physical UVN (see front contract), N offset along inward face normal. Geometry offset is a low corner in cabinet XYZ; it is visual only, separate from control flag and operations. OpeningModes defaults to handle/edge; push must be explicitly confirmed, with minimumGap fact if required. Revolute joints use X/Y and degrees, prismatic joints use Z and mm travel (angle field names the travel reference). Joints form a bounded acyclic graph (max12); parent pivots are stored in the CLOSED cabinet frame. All joints share assembly opening 0–1. Optional panel binds a real board, omitted panel is a rigid hardware member. A geometry motion references a joint ID. No telescoping rigid arms. Unknown axes: mechanics.mode unknown, no invented joints; conceptual furniture preview remains labelled. Approximate is not verified OEM motion or clearance certification. Unknown or incomplete joint graphs cannot partially replace the front graph.

Operations are references to technical parameters; untrusted coordinates remain unknown and generate no fictional bore. Round operations only in this template revision (no JSON Boolean geometry). Fasteners use actual anchor, inward axis, stack thickness, length convention and separately documented head/shaft dimensions; unknown values produce no specified screw. Depth and margins remain subject to the shared technology validator. Do not copy a synthetic example as OEM evidence.

Import from the front property panel (or existing Hardware Lab), validate and assign. Exact definition is embedded in frontVersion3.hardwareSystem; export/import/undo require no local library. A changed definition needs a new product version. Manual incompatibility is reported and never silently replaced. Automatic selection ranks compatibility, complete component references and known facts deterministically; a partial set is not ordering-ready.

### Pełna geometria zawiasu / replacement hinge model (rigidModel.version:1)
W istniejącej definicji hinge.cup@1 opcjonalne rigidModel zastępuje wszystkie bryły puszki, prowadnika i ramion. geometry musi wtedy być puste. Nie zmieniaj parametrów wierceń. Każda bryła ma member cup/plate/link-a/link-b, anchor cup (środek gniazda) / plate (środek mocowań prowadnika) / cup-pilot-0/1 / plate-pilot-0/1, size, offset (przesunięcie dolnego narożnika od rzeczywistej kotwy w zamkniętym układzie lewego zawiasu XYZ, mm) oraz opcjonalne rotationX/Y/Z (stopnie, kolejność X,Y,Z). Cylindry i tuby mają oś lokalną Y; rotationX:90 kieruje ją w +Z. Kontury polygon XY są znormalizowane; otwory nie są obróbką płyty. Jeśli okrągły otwór w metalu ma być dokładnie współosiowy z wkrętem, użyj tuby przy odpowiedniej kotwie pilot, z prawidłowym promieniem i osią. Wszystkie stanowiska powtarzają model; prawa strona jest lustrzana. Parametry i pozycje wkrętów nadal pochodzą z rzeczywistych operacji. Nieznane osadzenie = proxy, nie wymyślaj metalowej grubości. Model jest wizualny; bryły kontrolne pozostają niezakwalifikowane.
linkage jest opcjonalne: A,D nieruchome, B,C przeguby puszki, wszystkie jako [X,Z] względem środka gniazda puszki w stanie zamkniętym. plateDatum = [X,Y,Z] rzeczywistego środka prowadnika względem tego samego środka gniazda, w konfiguracji źródłowej (silnik sprawdza dopasowanie). sweepDeg oznacza kąt obrotu członu A-B, nie kąt frontu. Silnik rozwiązuje zamkniętą pętlę A-B-C-D, zachowuje długości i ciągłą gałąź rozwiązania, odrzuca pozycje osobliwe. Podaj rzeczywiste osie i źródło dokumentacji/pomiaru; jeśli nieznane, pomiń linkage i nie deklaruj link-a/link-b ani dokładnego ruchu. Czteropręt obsługuje tylko rzeczywistą zgodną topologię; nie zastępuje dowolnego wieloczłonu ani atestu producenta.

## Schema generated from current definitions

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "authoringVersion": {
      "type": "number",
      "const": 2
    },
    "product": {
      "type": "object",
      "properties": {
        "manufacturer": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
        },
        "sku": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
        },
        "version": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "label": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "manufacturer",
        "sku",
        "version",
        "label"
      ],
      "additionalProperties": false
    },
    "template": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "const": "front.system"
        },
        "version": {
          "type": "number",
          "const": 1
        }
      },
      "required": [
        "id",
        "version"
      ],
      "additionalProperties": false
    },
    "units": {
      "type": "string",
      "const": "mm"
    },
    "sources": {
      "minItems": 1,
      "maxItems": 32,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "kind": {
            "type": "string",
            "enum": [
              "technical-sheet",
              "catalog",
              "product-page",
              "measurement",
              "design",
              "workshop"
            ]
          },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 250
          },
          "url": {
            "type": "string",
            "maxLength": 1000,
            "format": "uri"
          },
          "localFile": {
            "type": "string",
            "maxLength": 250
          },
          "pdfPage": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          },
          "printedPage": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "sha256": {
            "type": "string",
            "pattern": "^[a-f0-9]{64}$"
          },
          "checkedAt": {
            "type": "string",
            "format": "date",
            "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
          }
        },
        "required": [
          "id",
          "kind",
          "title",
          "checkedAt"
        ],
        "additionalProperties": false
      }
    },
    "parameters": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
      },
      "additionalProperties": {
        "anyOf": [
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "unknown"
              },
              "reason": {
                "type": "string",
                "minLength": 1,
                "maxLength": 500
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count",
                  "kg",
                  "kg/m3",
                  "kg-mm"
                ]
              }
            },
            "required": [
              "status",
              "reason"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "conflict"
              },
              "reason": {
                "type": "string",
                "minLength": 1,
                "maxLength": 500
              },
              "sources": {
                "minItems": 2,
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                }
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count",
                  "kg",
                  "kg/m3",
                  "kg-mm"
                ]
              }
            },
            "required": [
              "status",
              "reason",
              "sources",
              "unit"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "enum": [
                  "documented",
                  "measured",
                  "visual",
                  "workshop"
                ]
              },
              "value": {
                "type": "number",
                "minimum": -100000,
                "maximum": 100000
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count",
                  "kg",
                  "kg/m3",
                  "kg-mm"
                ]
              },
              "source": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "note": {
                "type": "string",
                "maxLength": 500
              }
            },
            "required": [
              "status",
              "value",
              "unit",
              "source"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "derived"
              },
              "expr": {
                "$ref": "#/$defs/__schema0"
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count",
                  "kg",
                  "kg/m3",
                  "kg-mm"
                ]
              },
              "source": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "note": {
                "type": "string",
                "maxLength": 500
              }
            },
            "required": [
              "status",
              "expr",
              "unit",
              "source"
            ],
            "additionalProperties": false
          }
        ]
      }
    },
    "compatibility": {
      "type": "object",
      "properties": {
        "mechanisms": {
          "minItems": 1,
          "maxItems": 7,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "swing",
              "lift-up",
              "drop-down",
              "fold-up",
              "up-over",
              "parallel-up",
              "fixed"
            ]
          }
        },
        "openingModes": {
          "default": [
            "handle",
            "edge"
          ],
          "minItems": 1,
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "handle",
              "edge",
              "push"
            ]
          }
        },
        "minimumGap": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
        },
        "fits": {
          "minItems": 1,
          "maxItems": 3,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "full",
              "partial",
              "inset"
            ]
          }
        },
        "ranges": {
          "maxItems": 12,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "field": {
                "type": "string",
                "enum": [
                  "width",
                  "height",
                  "depth",
                  "frontThickness",
                  "massKg",
                  "powerFactor"
                ]
              },
              "min": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "max": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              }
            },
            "required": [
              "field"
            ],
            "additionalProperties": false
          }
        },
        "powerFactor": {
          "default": "none",
          "type": "string",
          "enum": [
            "none",
            "height-times-total-mass",
            "twice-upper-height-times-total-mass",
            "height-times-mass-plus-handle"
          ]
        },
        "symmetry": {
          "default": "any",
          "type": "string",
          "enum": [
            "any",
            "equal",
            "upper-at-least-lower"
          ]
        }
      },
      "required": [
        "mechanisms",
        "fits",
        "ranges"
      ],
      "additionalProperties": false
    },
    "components": {
      "maxItems": 40,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "product": {
            "type": "object",
            "properties": {
              "manufacturer": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
              },
              "sku": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
              },
              "version": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "manufacturer",
              "sku",
              "version"
            ],
            "additionalProperties": false
          },
          "label": {
            "type": "string",
            "minLength": 1,
            "maxLength": 200
          },
          "quantity": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "required": {
            "type": "boolean"
          },
          "role": {
            "type": "string",
            "enum": [
              "mechanism",
              "plate",
              "hinge",
              "middle-hinge",
              "arm",
              "cover",
              "fastener",
              "accessory"
            ]
          }
        },
        "required": [
          "id",
          "label",
          "quantity",
          "required",
          "role"
        ],
        "additionalProperties": false
      }
    },
    "mechanics": {
      "type": "object",
      "properties": {
        "mode": {
          "type": "string",
          "enum": [
            "unknown",
            "conceptual",
            "approximate"
          ]
        },
        "note": {
          "type": "string",
          "minLength": 1,
          "maxLength": 1000
        },
        "joints": {
          "maxItems": 12,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "parent": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "panel": {
                "type": "string",
                "enum": [
                  "a",
                  "b"
                ]
              },
              "kind": {
                "default": "revolute",
                "type": "string",
                "enum": [
                  "revolute",
                  "prismatic"
                ]
              },
              "axis": {
                "type": "string",
                "enum": [
                  "x",
                  "y",
                  "z"
                ]
              },
              "pivot": {
                "type": "object",
                "properties": {
                  "role": {
                    "type": "string",
                    "enum": [
                      "panel.a",
                      "panel.b",
                      "support.left",
                      "support.right",
                      "support.top",
                      "support.bottom"
                    ]
                  },
                  "face": {
                    "type": "string",
                    "enum": [
                      "A",
                      "B",
                      "U0",
                      "U1",
                      "V0",
                      "V1"
                    ]
                  },
                  "uvn": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "$ref": "#/$defs/__schema0"
                      },
                      {
                        "$ref": "#/$defs/__schema0"
                      },
                      {
                        "$ref": "#/$defs/__schema0"
                      }
                    ],
                    "items": false,
                    "minItems": 3,
                    "maxItems": 3
                  }
                },
                "required": [
                  "role",
                  "face",
                  "uvn"
                ],
                "additionalProperties": false
              },
              "angle": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "direction": {
                "anyOf": [
                  {
                    "type": "number",
                    "const": 1
                  },
                  {
                    "type": "number",
                    "const": -1
                  }
                ]
              }
            },
            "required": [
              "id",
              "axis",
              "pivot",
              "angle",
              "direction"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "mode",
        "note",
        "joints"
      ],
      "additionalProperties": false
    },
    "geometry": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "anchor": {
            "type": "object",
            "properties": {
              "role": {
                "type": "string",
                "enum": [
                  "panel.a",
                  "panel.b",
                  "support.left",
                  "support.right",
                  "support.top",
                  "support.bottom"
                ]
              },
              "face": {
                "type": "string",
                "enum": [
                  "A",
                  "B",
                  "U0",
                  "U1",
                  "V0",
                  "V1"
                ]
              },
              "uvn": {
                "type": "array",
                "prefixItems": [
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              }
            },
            "required": [
              "role",
              "face",
              "uvn"
            ],
            "additionalProperties": false
          },
          "motion": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "shape": {
            "type": "string",
            "enum": [
              "box",
              "cylinder",
              "tube",
              "cone",
              "L",
              "U"
            ]
          },
          "size": {
            "type": "array",
            "prefixItems": [
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "wall": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 50
          },
          "control": {
            "type": "boolean"
          },
          "accuracy": {
            "type": "string",
            "const": "visual"
          }
        },
        "required": [
          "id",
          "anchor",
          "shape",
          "size",
          "control",
          "accuracy"
        ],
        "additionalProperties": false
      }
    },
    "operations": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "anchor": {
            "type": "object",
            "properties": {
              "role": {
                "type": "string",
                "enum": [
                  "panel.a",
                  "panel.b",
                  "support.left",
                  "support.right",
                  "support.top",
                  "support.bottom"
                ]
              },
              "face": {
                "type": "string",
                "enum": [
                  "A",
                  "B",
                  "U0",
                  "U1",
                  "V0",
                  "V1"
                ]
              },
              "uvn": {
                "type": "array",
                "prefixItems": [
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              }
            },
            "required": [
              "role",
              "face",
              "uvn"
            ],
            "additionalProperties": false
          },
          "kind": {
            "type": "string",
            "enum": [
              "through",
              "blind",
              "edge",
              "pilot",
              "cup",
              "counterbore",
              "countersink",
              "dowel",
              "cam",
              "confirmat"
            ]
          },
          "diameter": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "depth": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "through": {
            "type": "boolean"
          },
          "source": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "fastener": {
            "type": "object",
            "properties": {
              "product": {
                "type": "object",
                "properties": {
                  "manufacturer": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
                  },
                  "sku": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
                  },
                  "version": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  }
                },
                "required": [
                  "manufacturer",
                  "sku",
                  "version"
                ],
                "additionalProperties": false
              },
              "diameter": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "length": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "headDiameter": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "headHeight": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "hardwareThickness": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "lengthConvention": {
                "type": "string",
                "enum": [
                  "under-head",
                  "including-head",
                  "unknown"
                ]
              }
            },
            "required": [
              "diameter",
              "length",
              "headDiameter",
              "headHeight",
              "hardwareThickness",
              "lengthConvention"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "id",
          "anchor",
          "kind",
          "diameter",
          "depth",
          "through",
          "source"
        ],
        "additionalProperties": false
      }
    },
    "hinge": {
      "type": "object",
      "properties": {
        "authoringVersion": {
          "type": "number",
          "const": 1
        },
        "product": {
          "type": "object",
          "properties": {
            "manufacturer": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
            },
            "sku": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
            },
            "version": {
              "type": "integer",
              "exclusiveMinimum": 0,
              "maximum": 9007199254740991
            },
            "label": {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            }
          },
          "required": [
            "manufacturer",
            "sku",
            "version",
            "label"
          ],
          "additionalProperties": false
        },
        "template": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "enum": [
                "hinge.cup",
                "slide.ball",
                "handle.bar"
              ]
            },
            "version": {
              "type": "number",
              "const": 1
            }
          },
          "required": [
            "id",
            "version"
          ],
          "additionalProperties": false
        },
        "units": {
          "type": "string",
          "const": "mm"
        },
        "sources": {
          "minItems": 1,
          "maxItems": 32,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "technical-sheet",
                  "catalog",
                  "product-page",
                  "measurement",
                  "design",
                  "workshop"
                ]
              },
              "title": {
                "type": "string",
                "minLength": 1,
                "maxLength": 250
              },
              "url": {
                "type": "string",
                "maxLength": 1000,
                "format": "uri"
              },
              "localFile": {
                "type": "string",
                "maxLength": 250
              },
              "pdfPage": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "printedPage": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "sha256": {
                "type": "string",
                "pattern": "^[a-f0-9]{64}$"
              },
              "checkedAt": {
                "type": "string",
                "format": "date",
                "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
              }
            },
            "required": [
              "id",
              "kind",
              "title",
              "checkedAt"
            ],
            "additionalProperties": false
          }
        },
        "parameters": {
          "type": "object",
          "propertyNames": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "additionalProperties": {
            "anyOf": [
              {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string",
                    "const": "unknown"
                  },
                  "reason": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 500
                  },
                  "unit": {
                    "type": "string",
                    "enum": [
                      "mm",
                      "deg",
                      "scalar",
                      "count"
                    ]
                  }
                },
                "required": [
                  "status",
                  "reason"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string",
                    "const": "conflict"
                  },
                  "reason": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 500
                  },
                  "sources": {
                    "minItems": 2,
                    "maxItems": 8,
                    "type": "array",
                    "items": {
                      "type": "string",
                      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                    }
                  },
                  "unit": {
                    "type": "string",
                    "enum": [
                      "mm",
                      "deg",
                      "scalar",
                      "count"
                    ]
                  }
                },
                "required": [
                  "status",
                  "reason",
                  "sources",
                  "unit"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "documented",
                      "measured",
                      "visual",
                      "workshop"
                    ]
                  },
                  "value": {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  "unit": {
                    "type": "string",
                    "enum": [
                      "mm",
                      "deg",
                      "scalar",
                      "count"
                    ]
                  },
                  "source": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                  },
                  "note": {
                    "type": "string",
                    "maxLength": 500
                  }
                },
                "required": [
                  "status",
                  "value",
                  "unit",
                  "source"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string",
                    "const": "derived"
                  },
                  "expr": {
                    "$ref": "#/$defs/__schema0"
                  },
                  "unit": {
                    "type": "string",
                    "enum": [
                      "mm",
                      "deg",
                      "scalar",
                      "count"
                    ]
                  },
                  "source": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                  },
                  "note": {
                    "type": "string",
                    "maxLength": 500
                  }
                },
                "required": [
                  "status",
                  "expr",
                  "unit",
                  "source"
                ],
                "additionalProperties": false
              }
            ]
          }
        },
        "motion": {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "enum": [
                "conceptual",
                "approximate"
              ]
            },
            "note": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            }
          },
          "required": [
            "mode",
            "note"
          ],
          "additionalProperties": false
        },
        "fastenings": {
          "default": [],
          "maxItems": 8,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "mount": {
                "type": "string",
                "enum": [
                  "cup",
                  "plate",
                  "fixed",
                  "moving",
                  "handle"
                ]
              },
              "diameter": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "length": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "headDiameter": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "headHeight": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "hardwareThickness": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "seatingDepth": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "pilotDiameter": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "pilotDepth": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "minimumAnchorage": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "product": {
                "type": "object",
                "properties": {
                  "manufacturer": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
                  },
                  "sku": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
                  },
                  "version": {
                    "type": "integer",
                    "exclusiveMinimum": 0,
                    "maximum": 9007199254740991
                  }
                },
                "required": [
                  "manufacturer",
                  "sku",
                  "version"
                ],
                "additionalProperties": false
              },
              "lengthConvention": {
                "default": "unknown",
                "type": "string",
                "enum": [
                  "under-head",
                  "including-head",
                  "unknown"
                ]
              }
            },
            "required": [
              "mount"
            ],
            "additionalProperties": false
          }
        },
        "geometry": {
          "default": [],
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "component": {
                "type": "string",
                "enum": [
                  "cup",
                  "plate",
                  "arm",
                  "fixed",
                  "middle",
                  "moving",
                  "handle"
                ]
              },
              "shape": {
                "type": "string",
                "enum": [
                  "box",
                  "cylinder",
                  "tube",
                  "cone",
                  "L",
                  "U",
                  "polygon"
                ]
              },
              "size": {
                "type": "array",
                "prefixItems": [
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "origin": {
                "type": "array",
                "prefixItems": [
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  },
                  {
                    "$ref": "#/$defs/__schema0"
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "wall": {
                "$ref": "#/$defs/__schema0"
              },
              "points": {
                "minItems": 3,
                "maxItems": 32,
                "type": "array",
                "items": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    },
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                }
              },
              "holes": {
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "center": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        },
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "radius": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 0.5
                    }
                  },
                  "required": [
                    "center",
                    "radius"
                  ],
                  "additionalProperties": false
                }
              },
              "accuracy": {
                "type": "string",
                "const": "visual"
              }
            },
            "required": [
              "id",
              "component",
              "shape",
              "size",
              "origin",
              "accuracy"
            ],
            "additionalProperties": false
          }
        },
        "rigidModel": {
          "type": "object",
          "properties": {
            "version": {
              "type": "number",
              "const": 1
            },
            "source": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
            },
            "solids": {
              "minItems": 2,
              "maxItems": 100,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                  },
                  "member": {
                    "type": "string",
                    "enum": [
                      "cup",
                      "plate",
                      "link-a",
                      "link-b"
                    ]
                  },
                  "anchor": {
                    "type": "string",
                    "enum": [
                      "cup",
                      "plate",
                      "cup-pilot-0",
                      "cup-pilot-1",
                      "plate-pilot-0",
                      "plate-pilot-1"
                    ]
                  },
                  "shape": {
                    "type": "string",
                    "enum": [
                      "box",
                      "cylinder",
                      "tube",
                      "cone",
                      "L",
                      "U",
                      "polygon"
                    ]
                  },
                  "size": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 2000
                      },
                      {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 2000
                      },
                      {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 2000
                      }
                    ],
                    "items": false,
                    "minItems": 3,
                    "maxItems": 3
                  },
                  "offset": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number",
                        "minimum": -2000,
                        "maximum": 2000
                      },
                      {
                        "type": "number",
                        "minimum": -2000,
                        "maximum": 2000
                      },
                      {
                        "type": "number",
                        "minimum": -2000,
                        "maximum": 2000
                      }
                    ],
                    "items": false,
                    "minItems": 3,
                    "maxItems": 3
                  },
                  "rotationX": {
                    "type": "number",
                    "minimum": -180,
                    "maximum": 180
                  },
                  "rotationY": {
                    "type": "number",
                    "minimum": -180,
                    "maximum": 180
                  },
                  "rotationZ": {
                    "type": "number",
                    "minimum": -180,
                    "maximum": 180
                  },
                  "wall": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 50
                  },
                  "points": {
                    "minItems": 3,
                    "maxItems": 32,
                    "type": "array",
                    "items": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        },
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    }
                  },
                  "holes": {
                    "maxItems": 8,
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "center": {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number",
                              "minimum": -0.5,
                              "maximum": 0.5
                            },
                            {
                              "type": "number",
                              "minimum": -0.5,
                              "maximum": 0.5
                            }
                          ],
                          "items": false,
                          "minItems": 2,
                          "maxItems": 2
                        },
                        "radius": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 0.5
                        }
                      },
                      "required": [
                        "center",
                        "radius"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "id",
                  "member",
                  "anchor",
                  "shape",
                  "size",
                  "offset"
                ],
                "additionalProperties": false
              }
            },
            "linkage": {
              "type": "object",
              "properties": {
                "a": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                },
                "b": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                },
                "c": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                },
                "d": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                },
                "sweepDeg": {
                  "type": "number",
                  "minimum": -180,
                  "maximum": 180
                },
                "plateDatum": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    },
                    {
                      "type": "number",
                      "minimum": -2000,
                      "maximum": 2000
                    }
                  ],
                  "items": false,
                  "minItems": 3,
                  "maxItems": 3
                },
                "source": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                }
              },
              "required": [
                "a",
                "b",
                "c",
                "d",
                "sweepDeg",
                "plateDatum",
                "source"
              ],
              "additionalProperties": false
            }
          },
          "required": [
            "version",
            "source",
            "solids"
          ],
          "additionalProperties": false
        },
        "notes": {
          "default": [],
          "maxItems": 20,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 500
          }
        }
      },
      "required": [
        "authoringVersion",
        "product",
        "template",
        "units",
        "sources",
        "parameters",
        "motion"
      ],
      "additionalProperties": false
    },
    "hingeRows": {
      "maxItems": 30,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "overlay": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "k": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          }
        },
        "required": [
          "overlay",
          "k"
        ],
        "additionalProperties": false
      }
    },
    "notes": {
      "maxItems": 30,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 1000
      }
    }
  },
  "required": [
    "authoringVersion",
    "product",
    "template",
    "units",
    "sources",
    "parameters",
    "compatibility",
    "components",
    "mechanics",
    "geometry",
    "operations",
    "notes"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "anyOf": [
        {
          "type": "number",
          "minimum": -100000,
          "maximum": 100000
        },
        {
          "type": "object",
          "properties": {
            "ref": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
            }
          },
          "required": [
            "ref"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "op": {
              "type": "string",
              "enum": [
                "add",
                "sub",
                "mul",
                "div",
                "min",
                "max"
              ]
            },
            "args": {
              "minItems": 2,
              "maxItems": 8,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "op",
            "args"
          ],
          "additionalProperties": false
        }
      ]
    }
  }
}
```

## Source-backed partial references (not production-qualified)

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-HCSLKT155-3DBEO",
    "version": 1,
    "label": "GTV SILENTO PRO 155° – nakładany H0, NF15/K5, MATRIX"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "silento-product",
      "kind": "product-page",
      "title": "GTV SILENTO PRO 155° exact SKU ZM-HCSLKT155-3DBEO",
      "url": "https://gtv.com.pl/en/produkt/ZM-HCSLKT155-3DBEO/",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "silento-mounting",
      "kind": "technical-sheet",
      "title": "GTV SILENTO PRO 155° installation sheet, mounting and NF/K tables",
      "url": "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
      "pdfPage": 3,
      "checkedAt": "2026-12-13"
    },
    {
      "id": "silento-plate",
      "kind": "technical-sheet",
      "title": "GTV adjustable cross plate PZ-HCSL3D-H0-BE0, listed for SILENTO PRO",
      "url": "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
      "pdfPage": 2,
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": 13,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "edgeK0": {
      "status": "documented",
      "value": 3,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "nf1": {
      "status": "documented",
      "value": 14,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "edgeK1": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "nf2": {
      "status": "documented",
      "value": 15,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "edgeK2": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "silento-product"
    },
    "minFrontThickness": {
      "status": "documented",
      "value": 16,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "maxFrontThickness": {
      "status": "documented",
      "value": 18,
      "unit": "mm",
      "source": "silento-mounting"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [
      {
        "field": "frontThickness",
        "min": "minFrontThickness",
        "max": "maxFrontThickness"
      }
    ],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "hinge",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-HCSLKT155-3DBEO",
        "version": 1
      },
      "label": "SILENTO PRO 155° hinge, H0 overlay version",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "plate",
      "product": {
        "manufacturer": "GTV",
        "sku": "PZ-HCSL3D-H0-BE0",
        "version": 1
      },
      "label": "Adjustable cross mounting plate H0, included with this set",
      "quantity": "one",
      "required": true,
      "role": "plate"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-HCSLKT155-3DBEO",
      "version": 1,
      "label": "GTV SILENTO PRO 155° – nakładany H0, NF15/K5, MATRIX"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "silento-product",
        "kind": "product-page",
        "title": "GTV SILENTO PRO 155° exact SKU ZM-HCSLKT155-3DBEO",
        "url": "https://gtv.com.pl/en/produkt/ZM-HCSLKT155-3DBEO/",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "silento-mounting",
        "kind": "technical-sheet",
        "title": "GTV SILENTO PRO 155° installation sheet, mounting and NF/K tables",
        "url": "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
        "pdfPage": 3,
        "checkedAt": "2026-12-13"
      },
      {
        "id": "silento-plate",
        "kind": "technical-sheet",
        "title": "GTV adjustable cross plate PZ-HCSL3D-H0-BE0, listed for SILENTO PRO",
        "url": "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
        "pdfPage": 2,
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "silento-plate"
      },
      "plateSetback": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "overlay": {
        "status": "documented",
        "value": 15,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "k": {
        "status": "documented",
        "value": 5,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "platePilotDiameter": {
        "status": "unknown",
        "reason": "The drawing does not identify a pilot for the MATRIX screw mounting used here; no pilot is generated.",
        "unit": "mm"
      },
      "openingAngle": {
        "status": "documented",
        "value": 155,
        "unit": "deg",
        "source": "silento-product"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "The exact SKU installation sheet does not specify a required cup-screw pilot; no pilot is generated.",
        "unit": "mm"
      },
      "plateDatum": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "minFrontThickness": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "maxFrontThickness": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "silento-mounting"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "pilotDiameter": "cupPilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      },
      {
        "mount": "plate",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "pilotDiameter": "platePilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      }
    ],
    "geometry": [],
    "notes": [
      "Exact GTV installation row: H0 overlay NF15/K5; front thickness 16–18 mm; cup Ø35 × 12 mm; plate A=37 mm and vertical fixing pitch 32 mm.",
      "MATRIX replaces the supplied screw set for this practical project scope. Pilot holes are not inferred. Screw-to-slot seating and physical fit are not qualified.",
      "155° is the documented product maximum. The intermediate preview uses approximate existing Cabinet motion and is not OEM kinematics or a collision guarantee.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "Exact GTV installation row: H0 overlay NF15/K5; front thickness 16–18 mm; cup Ø35 × 12 mm; plate A=37 mm and vertical fixing pitch 32 mm.",
    "MATRIX replaces the supplied screw set for this practical project scope. Pilot holes are not inferred. Screw-to-slot seating and physical fit are not qualified.",
    "155° is the documented product maximum. The intermediate preview uses approximate existing Cabinet motion and is not OEM kinematics or a collision guarantee.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC090BEO",
    "version": 4,
    "label": "GTV ZM-FCHC090BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": 14,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 3,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": 15,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 16,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC090BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC090BEO",
      "version": 4,
      "label": "GTV ZM-FCHC090BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": 15,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 4,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 96,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "pilotDiameter": "cupPilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        }
      },
      {
        "mount": "plate",
        "pilotDiameter": "platePilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        }
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC080BEO",
    "version": 4,
    "label": "GTV ZM-FCHC080BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 3,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": 6,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 7,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "partial"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC080BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC080BEO",
      "version": 4,
      "label": "GTV ZM-FCHC080BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": 7,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 97,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "pilotDiameter": "cupPilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        }
      },
      {
        "mount": "plate",
        "pilotDiameter": "platePilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        }
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC070BEO",
    "version": 4,
    "label": "GTV ZM-FCHC070BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": -2,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": -1,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 0,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 6,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "inset"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC070BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC070BEO",
      "version": 4,
      "label": "GTV ZM-FCHC070BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "derived",
        "expr": {
          "op": "add",
          "args": [
            {
              "ref": "plateDatum"
            },
            {
              "ref": "insetAllowance"
            }
          ]
        },
        "unit": "mm",
        "source": "authoring-fchc090-p2",
        "note": "GTV A=37+Gf+1.5 from side front; front back is Gf behind it, so the shared assembler datum uses A-Gf. Only this source-backed configuration uses that formula."
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": -2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 4,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 97,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "plateDatum": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "insetAllowance": {
        "status": "documented",
        "value": 1.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "unit": "mm",
        "reason": "MATRIX does not publish this dimension on the selected product page."
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "pilotDiameter": "cupPilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        }
      },
      {
        "mount": "plate",
        "pilotDiameter": "platePilotDiameter",
        "lengthConvention": "unknown",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        }
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC090BEO",
    "version": 4,
    "label": "GTV ZM-FCHC090BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": 14,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 3,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": 15,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 16,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC090BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC090BEO",
      "version": 4,
      "label": "GTV ZM-FCHC090BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": 15,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 4,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 96,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "pilotDiameter": "cupPilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      },
      {
        "mount": "plate",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "pilotDiameter": "platePilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC080BEO",
    "version": 4,
    "label": "GTV ZM-FCHC080BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 3,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": 6,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 7,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "partial"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC080BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC080BEO",
      "version": 4,
      "label": "GTV ZM-FCHC080BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": 7,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 97,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "pilotDiameter": "cupPilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      },
      {
        "mount": "plate",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "pilotDiameter": "platePilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC070BEO",
    "version": 4,
    "label": "GTV ZM-FCHC070BEO – hinge with shared MATRIX screw standard"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    },
    {
      "id": "matrix-cup-screw",
      "kind": "product-page",
      "title": "MATRIX GP3516SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      "checkedAt": "2026-12-13"
    },
    {
      "id": "matrix-plate-screw",
      "kind": "product-page",
      "title": "MATRIX GP3517SBO product data",
      "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      "checkedAt": "2026-12-13"
    }
  ],
  "parameters": {
    "nf0": {
      "status": "documented",
      "value": -2,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK0": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf1": {
      "status": "documented",
      "value": -1,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK1": {
      "status": "documented",
      "value": 5,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "nf2": {
      "status": "documented",
      "value": 0,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "edgeK2": {
      "status": "documented",
      "value": 6,
      "unit": "mm",
      "source": "authoring-fchc090-p2"
    },
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "authoring-fchc090-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "matrix-cup-screw"
    }
  },
  "compatibility": {
    "mechanisms": [
      "swing"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "inset"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "set",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-FCHC070BEO",
        "version": 3
      },
      "label": "Hinge with H0 mounting plate; screws not included",
      "quantity": "one",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "cup-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3516SBO",
        "version": 1
      },
      "label": "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    },
    {
      "id": "plate-screws",
      "product": {
        "manufacturer": "MATRIX",
        "sku": "GP3517SBO",
        "version": 1
      },
      "label": "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm",
      "quantity": "two",
      "required": true,
      "role": "fastener"
    }
  ],
  "mechanics": {
    "mode": "conceptual",
    "note": "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "hinge": {
    "authoringVersion": 1,
    "product": {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC070BEO",
      "version": 4,
      "label": "GTV ZM-FCHC070BEO – hinge with shared MATRIX screw standard"
    },
    "template": {
      "id": "hinge.cup",
      "version": 1
    },
    "units": "mm",
    "sources": [
      {
        "id": "authoring-fchc090-p2",
        "kind": "technical-sheet",
        "title": "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2",
        "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        "pdfPage": 2,
        "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        "checkedAt": "2026-12-07"
      },
      {
        "id": "matrix-cup-screw",
        "kind": "product-page",
        "title": "MATRIX GP3516SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
        "checkedAt": "2026-12-13"
      },
      {
        "id": "matrix-plate-screw",
        "kind": "product-page",
        "title": "MATRIX GP3517SBO product data",
        "url": "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
        "checkedAt": "2026-12-13"
      }
    ],
    "parameters": {
      "cupDiameter": {
        "status": "documented",
        "value": 35,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupDepth": {
        "status": "documented",
        "value": 12,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupPitch": {
        "status": "documented",
        "value": 45,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewOffset": {
        "status": "documented",
        "value": 9.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateHeight": {
        "status": "documented",
        "value": 0,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "plateSetback": {
        "status": "derived",
        "expr": {
          "op": "add",
          "args": [
            {
              "ref": "plateDatum"
            },
            {
              "ref": "insetAllowance"
            }
          ]
        },
        "unit": "mm",
        "source": "authoring-fchc090-p2",
        "note": "GTV A=37+Gf+1.5 from side front; front back is Gf behind it, so the shared assembler datum uses A-Gf. Only this source-backed configuration uses that formula."
      },
      "platePitch": {
        "status": "documented",
        "value": 32,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "overlay": {
        "status": "documented",
        "value": -2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "k": {
        "status": "documented",
        "value": 4,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMin": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "frontMax": {
        "status": "documented",
        "value": 18,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "platePilotDiameter": {
        "status": "documented",
        "value": 2,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "openingAngle": {
        "status": "documented",
        "value": 97,
        "unit": "deg",
        "source": "authoring-fchc090-p2"
      },
      "cupPilotDiameter": {
        "status": "unknown",
        "reason": "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
        "unit": "mm"
      },
      "plateDatum": {
        "status": "documented",
        "value": 37,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "insetAllowance": {
        "status": "documented",
        "value": 1.5,
        "unit": "mm",
        "source": "authoring-fchc090-p2"
      },
      "cupScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "cupScrewLength": {
        "status": "documented",
        "value": 16,
        "unit": "mm",
        "source": "matrix-cup-screw"
      },
      "plateScrewDiameter": {
        "status": "documented",
        "value": 3.5,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "plateScrewLength": {
        "status": "documented",
        "value": 17,
        "unit": "mm",
        "source": "matrix-plate-screw"
      },
      "cupScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "cupScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadDiameter": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      },
      "plateScrewHeadHeight": {
        "status": "unknown",
        "reason": "MATRIX does not publish this dimension on the selected product page.",
        "unit": "mm"
      }
    },
    "motion": {
      "mode": "conceptual",
      "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
    },
    "fastenings": [
      {
        "mount": "cup",
        "diameter": "cupScrewDiameter",
        "length": "cupScrewLength",
        "headDiameter": "cupScrewHeadDiameter",
        "headHeight": "cupScrewHeadHeight",
        "pilotDiameter": "cupPilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3516SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      },
      {
        "mount": "plate",
        "diameter": "plateScrewDiameter",
        "length": "plateScrewLength",
        "headDiameter": "plateScrewHeadDiameter",
        "headHeight": "plateScrewHeadHeight",
        "pilotDiameter": "platePilotDiameter",
        "product": {
          "manufacturer": "MATRIX",
          "sku": "GP3517SBO",
          "version": 1
        },
        "lengthConvention": "unknown"
      }
    ],
    "geometry": [],
    "notes": [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
      "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
    ]
  },
  "hingeRows": [
    {
      "overlay": "nf0",
      "k": "edgeK0"
    },
    {
      "overlay": "nf1",
      "k": "edgeK1"
    },
    {
      "overlay": "nf2",
      "k": "edgeK2"
    }
  ],
  "notes": [
    "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "Blum",
    "sku": "22F2211-HF-top-reference",
    "version": 1,
    "label": "AVENTOS HF top 22F2211 — partial planning reference"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "blum-hf-top-td142-p2",
      "kind": "technical-sheet",
      "title": "TD-142/3 EN/06.26 AVENTOS HF top, planning PDF2",
      "url": "https://www.blum.com/file/me55579279_td_dok_bau?country=eu&language=en",
      "pdfPage": 2,
      "sha256": "ac034abc5ebddc3f2fcd42b352165d802e464e84446259c32aa7ee4c004f5615",
      "checkedAt": "2026-12-08"
    }
  ],
  "parameters": {
    "minHeight": {
      "status": "documented",
      "value": 480,
      "unit": "mm",
      "source": "blum-hf-top-td142-p2"
    },
    "maxHeight": {
      "status": "documented",
      "value": 1200,
      "unit": "mm",
      "source": "blum-hf-top-td142-p2"
    },
    "maxWidth": {
      "status": "documented",
      "value": 1800,
      "unit": "mm",
      "source": "blum-hf-top-td142-p2"
    },
    "minLF": {
      "status": "documented",
      "value": 1350,
      "unit": "kg-mm",
      "source": "blum-hf-top-td142-p2"
    },
    "maxLF": {
      "status": "documented",
      "value": 6750,
      "unit": "kg-mm",
      "source": "blum-hf-top-td142-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "blum-hf-top-td142-p2"
    },
    "unknownCount": {
      "status": "unknown",
      "reason": "Threshold rule and mounting plate selection require full configuration",
      "unit": "count"
    }
  },
  "compatibility": {
    "mechanisms": [
      "fold-up"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [
      {
        "field": "height",
        "min": "minHeight",
        "max": "maxHeight"
      },
      {
        "field": "width",
        "max": "maxWidth"
      },
      {
        "field": "powerFactor",
        "min": "minLF",
        "max": "maxLF"
      }
    ],
    "powerFactor": "twice-upper-height-times-total-mass",
    "symmetry": "upper-at-least-lower"
  },
  "components": [
    {
      "id": "lifts",
      "product": {
        "manufacturer": "Blum",
        "sku": "22F2211",
        "version": 1
      },
      "label": "Lift mechanisms (system screw variant)",
      "quantity": "two",
      "required": true,
      "role": "mechanism"
    },
    {
      "id": "arms",
      "label": "22F3201 / 22F3501 / 22F3901 according to KH — selection not yet qualified",
      "quantity": "two",
      "required": true,
      "role": "arm"
    },
    {
      "id": "upper",
      "label": "70T5550.TL + matching plates; count/load must be resolved",
      "quantity": "unknownCount",
      "required": true,
      "role": "hinge"
    },
    {
      "id": "middle",
      "label": "78Z5500T + 175H3100; count/load must be resolved",
      "quantity": "unknownCount",
      "required": true,
      "role": "middle-hinge"
    }
  ],
  "mechanics": {
    "mode": "unknown",
    "note": "Missing full OEM axis graph, arm mounting positions, fastening stack and verified closed-loop solution. Uses explicitly conceptual board motion only.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "notes": [
    "Internal depth >=264 mm is a separate unresolved check (usable internal depth, not nominal cabinet depth).",
    "LF = KH * total front mass including handle; asymmetric TKH = 2*upper height + gaps. Upper panel must not be smaller."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "Blum",
    "sku": "22K2510-HK-top-reference",
    "version": 1,
    "label": "AVENTOS HK top 22K2510 — partial planning reference"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "blum-hk-top-p2",
      "kind": "technical-sheet",
      "title": "AVENTOS HK top technical data / PDF2 (Canadian English edition)",
      "url": "https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf",
      "pdfPage": 2,
      "sha256": "c6c83b864ec856b2ba21f65195b8694660371b718a88ae710f1da03c838e5e3e",
      "checkedAt": "2026-12-08"
    }
  ],
  "parameters": {
    "minLF": {
      "status": "documented",
      "value": 930,
      "unit": "kg-mm",
      "source": "blum-hk-top-p2"
    },
    "maxLF": {
      "status": "documented",
      "value": 2800,
      "unit": "kg-mm",
      "source": "blum-hk-top-p2"
    },
    "maxMass": {
      "status": "documented",
      "value": 18,
      "unit": "kg",
      "source": "blum-hk-top-p2"
    },
    "two": {
      "status": "documented",
      "value": 2,
      "unit": "count",
      "source": "blum-hk-top-p2"
    },
    "unknownCount": {
      "status": "unknown",
      "reason": "Front fixing specification not yet resolved",
      "unit": "count"
    }
  },
  "compatibility": {
    "mechanisms": [
      "lift-up"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [
      {
        "field": "powerFactor",
        "min": "minLF",
        "max": "maxLF"
      },
      {
        "field": "massKg",
        "max": "maxMass"
      }
    ],
    "powerFactor": "height-times-mass-plus-handle",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "lifts",
      "product": {
        "manufacturer": "Blum",
        "sku": "22K2510",
        "version": 1
      },
      "label": "Standard system-screw lift mechanisms — NOT TIP-ON version",
      "quantity": "two",
      "required": true,
      "role": "mechanism"
    },
    {
      "id": "fixings",
      "label": "Matching front fixings, covers and fastenings unresolved",
      "quantity": "unknownCount",
      "required": true,
      "role": "accessory"
    }
  ],
  "mechanics": {
    "mode": "unknown",
    "note": "107 degree maximum is documented, not a measured axis graph. Conceptual preview only; not a qualified TIP-ON set.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "notes": [
    "Power factor requires front mass INCLUDING DOUBLE handle weight. Total mass includes handle once; an additional explicit handleMassKg is required.",
    "Ranges and side/front fixings remain to be qualified from the complete planning card; no invented drilling."
  ]
}
```

```json
{
  "authoringVersion": 2,
  "product": {
    "manufacturer": "GTV",
    "sku": "PD-GPD03-005-reference",
    "version": 1,
    "label": "GTV DESIGN PD-GPD03-005 — partial stay reference"
  },
  "template": {
    "id": "front.system",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "gtv-gpd-p1",
      "kind": "technical-sheet",
      "title": "GTV DESIGN mechanical stay / PDF1 printed80",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/Karta_techniczna_2020_82-85.pdf",
      "pdfPage": 1,
      "printedPage": 80,
      "sha256": "c6ed699005ca28c26f0f56829189e0d280d426c8a45bafb0576aae3f601655cc",
      "checkedAt": "2026-12-08"
    }
  ],
  "parameters": {
    "one": {
      "status": "documented",
      "value": 1,
      "unit": "count",
      "source": "gtv-gpd-p1"
    },
    "screwDiameter": {
      "status": "documented",
      "value": 4,
      "unit": "mm",
      "source": "gtv-gpd-p1"
    },
    "screwLength": {
      "status": "documented",
      "value": 16,
      "unit": "mm",
      "source": "gtv-gpd-p1"
    },
    "hingeCount": {
      "status": "unknown",
      "reason": "Compatible flap hinge and load/count rule required",
      "unit": "count"
    }
  },
  "compatibility": {
    "mechanisms": [
      "lift-up",
      "drop-down"
    ],
    "openingModes": [
      "handle",
      "edge"
    ],
    "fits": [
      "full"
    ],
    "ranges": [],
    "powerFactor": "none",
    "symmetry": "any"
  },
  "components": [
    {
      "id": "stay",
      "product": {
        "manufacturer": "GTV",
        "sku": "PD-GPD03-005",
        "version": 1
      },
      "label": "Stay, two mountings, 4x4x16 screws and Allen key included",
      "quantity": "one",
      "required": true,
      "role": "mechanism"
    },
    {
      "id": "hinge",
      "label": "Separate compatible flap hinge required",
      "quantity": "hingeCount",
      "required": true,
      "role": "hinge"
    }
  ],
  "mechanics": {
    "mode": "unknown",
    "note": "Mechanical stay requires a separate hinge. Approximate angle depends on that hinge; internal axes and exact fastener heads unknown. No invented rigid arm or gas spring.",
    "joints": []
  },
  "geometry": [],
  "operations": [],
  "notes": [
    "Manufacturer technical sheet PDF2/printed81: up75/90/100deg, down90deg; H/L and minimum dimensions have separate mounting diagrams. Not converted to drilling before datum validation.",
    "Load graph is approximate; no numeric load interpolation or extrapolation. Screws4x16 do not establish pilot depth, head dimensions or under-head convention."
  ]
}
```
