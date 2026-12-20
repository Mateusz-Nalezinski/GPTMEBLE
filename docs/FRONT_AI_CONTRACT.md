# GPTMEBLE — FrontAssembly v3 / FRONT COMPLETE

To instrukcja nowego kontraktu frontVersion:3 w projekcie schemaVersion:3/layoutVersion:3. Stare projekty i frontVersion2 zachowują znaczenie. Nie dodawaj mechanizmów do starego v1/v2. Nie obliczaj współrzędnych okuć, wkrętów ani wierceń.

Wybierz mechanism: swing, lift-up (HK-type), drop-down, fold-up (HF-type), up-over (HS-type), parallel-up (HL-type), fixed. Są to typy zachowania, nie deklaracja zgodności z produktem Blum. Fold-up jest jednym zespołem single z dwiema formatkami a/b. Double ma dwie pionowe płyty otwierane niezależnie. Division oznacza udział pierwszej płyty w świetle po odjęciu szczeliny środkowej; w fold-up pierwsza płyta jest górna.

Jednostki mm, X szerokość, Y do góry, Z głębokość, front +Z. Gabaryt depth obejmuje najgrubszy front nakładany; wnętrze cofa się lokalnie za wpustem. Thickness frontu jest niezależne od korpusu; panelOverrides.a/b pozwala nadpisać grubość i materiał. Gaps: left/right/top/bottom/between; pominięte dziedziczą gap (domyślnie3). Płyty obramowania dochodzą do czoła, płyty za wpustem pozostają cofnięte.

Nie zgaduj gęstości ani masy. MassKg jest jawnym wejściem użytkownika obejmującym akcesoria. Alternatywa: densityKgM3 + accessoryMassKg, również jawne dane użytkownika. Sam dobór geometryczny nie dowodzi nośności. Mechanika nowych klap jest koncepcyjna, nie OEM. Brak danych mocowań = unknown, brak fikcyjnych otworów. Push wymaga osobnego zweryfikowanego zestawu; sama zmiana opening nie zatwierdza mechaniki.

Zmiana istniejącego projektu: zachowaj ID korpusów, modułów i frontów, wersje i definicje okuć z opakowania hardwareProjectVersion. Edytuj intencję w layouts[].fronts[], nie generuj Part ani meshów. Nie zastępuj ręcznie wybranego SKU. Eksport/import/undo używają tego samego resolvera.

## Minimalny poprawny przykład

```json
{
  "schemaVersion": 3,
  "objects": [
    {
      "id": "cabinet",
      "type": "cabinet.basic",
      "params": {
        "width": 600,
        "height": 700,
        "depth": 350,
        "shelfCount": 0,
        "doorCount": 0
      }
    }
  ],
  "layouts": [
    {
      "layoutVersion": 3,
      "cabinetId": "cabinet",
      "modules": [],
      "fronts": [
        {
          "id": "front",
          "frontVersion": 3,
          "mechanism": "fold-up",
          "hardwareSystem": {
            "mode": "auto"
          },
          "kind": "single",
          "target": "root",
          "division": 0.6
        }
      ]
    }
  ]
}
```

## Rzeczywisty schemat frontu z kodu

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "target": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
    },
    "kind": {
      "default": "single",
      "type": "string",
      "enum": [
        "single",
        "double"
      ]
    },
    "hand": {
      "default": "auto",
      "type": "string",
      "enum": [
        "auto",
        "left",
        "right",
        "up",
        "down"
      ]
    },
    "gap": {
      "default": 3,
      "type": "number",
      "minimum": 0,
      "maximum": 20
    },
    "materialId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "opening": {
      "default": "handle",
      "type": "string",
      "enum": [
        "handle",
        "edge",
        "push"
      ]
    },
    "hinges": {
      "default": {
        "mode": "auto"
      },
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "auto"
            },
            "preferred": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "manufacturer": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 80
                  },
                  "sku": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 80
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
              }
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "manual"
            },
            "product": {
              "type": "object",
              "properties": {
                "manufacturer": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 80
                },
                "sku": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 80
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
            }
          },
          "required": [
            "mode",
            "product"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "generic"
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "none"
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        }
      ]
    },
    "handle": {
      "default": {
        "mode": "auto"
      },
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "auto"
            },
            "preferred": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "manufacturer": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 80
                  },
                  "sku": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 80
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
              }
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "manual"
            },
            "product": {
              "type": "object",
              "properties": {
                "manufacturer": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 80
                },
                "sku": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 80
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
            }
          },
          "required": [
            "mode",
            "product"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "generic"
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "none"
            }
          },
          "required": [
            "mode"
          ],
          "additionalProperties": false
        }
      ]
    },
    "hingePolicy": {
      "type": "string",
      "const": "gtv-cup@1"
    },
    "hingeCount": {
      "default": 2,
      "type": "integer",
      "minimum": 2,
      "maximum": 6
    },
    "frontVersion": {
      "anyOf": [
        {
          "type": "number",
          "const": 2
        },
        {
          "type": "number",
          "const": 3
        }
      ]
    },
    "mechanism": {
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
    },
    "hardwareSystem": {
      "type": "object",
      "properties": {
        "mode": {
          "type": "string",
          "enum": [
            "auto",
            "manual",
            "generic",
            "none"
          ]
        },
        "definition": {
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
          "additionalProperties": false
        }
      },
      "required": [
        "mode"
      ],
      "additionalProperties": false
    },
    "thickness": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100
    },
    "gaps": {
      "type": "object",
      "properties": {
        "left": {
          "type": "number",
          "minimum": 0,
          "maximum": 20
        },
        "right": {
          "type": "number",
          "minimum": 0,
          "maximum": 20
        },
        "top": {
          "type": "number",
          "minimum": 0,
          "maximum": 20
        },
        "bottom": {
          "type": "number",
          "minimum": 0,
          "maximum": 20
        },
        "between": {
          "type": "number",
          "minimum": 0,
          "maximum": 20
        }
      },
      "additionalProperties": false
    },
    "division": {
      "type": "number",
      "minimum": 0.1,
      "maximum": 0.9
    },
    "panelOverrides": {
      "type": "object",
      "properties": {
        "a": {
          "type": "object",
          "properties": {
            "thickness": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 100
            },
            "materialId": {
              "type": "string",
              "minLength": 1,
              "maxLength": 80
            },
            "densityKgM3": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 3000
            },
            "grainAxis": {
              "type": "string",
              "enum": [
                "width",
                "height",
                "none"
              ]
            },
            "edges": {
              "type": "object",
              "properties": {
                "top": {
                  "type": "string",
                  "maxLength": 80
                },
                "bottom": {
                  "type": "string",
                  "maxLength": 80
                },
                "left": {
                  "type": "string",
                  "maxLength": 80
                },
                "right": {
                  "type": "string",
                  "maxLength": 80
                }
              },
              "required": [
                "top",
                "bottom",
                "left",
                "right"
              ],
              "additionalProperties": false
            }
          },
          "additionalProperties": false
        },
        "b": {
          "type": "object",
          "properties": {
            "thickness": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 100
            },
            "materialId": {
              "type": "string",
              "minLength": 1,
              "maxLength": 80
            },
            "densityKgM3": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 3000
            },
            "grainAxis": {
              "type": "string",
              "enum": [
                "width",
                "height",
                "none"
              ]
            },
            "edges": {
              "type": "object",
              "properties": {
                "top": {
                  "type": "string",
                  "maxLength": 80
                },
                "bottom": {
                  "type": "string",
                  "maxLength": 80
                },
                "left": {
                  "type": "string",
                  "maxLength": 80
                },
                "right": {
                  "type": "string",
                  "maxLength": 80
                }
              },
              "required": [
                "top",
                "bottom",
                "left",
                "right"
              ],
              "additionalProperties": false
            }
          },
          "additionalProperties": false
        }
      },
      "additionalProperties": false
    },
    "massKg": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 1000
    },
    "densityKgM3": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 3000
    },
    "accessoryMassKg": {
      "type": "number",
      "minimum": 0,
      "maximum": 100
    },
    "handleMassKg": {
      "type": "number",
      "minimum": 0,
      "maximum": 100
    },
    "handlePlacement": {
      "type": "object",
      "properties": {
        "x": {
          "type": "number",
          "minimum": 0,
          "maximum": 20000
        },
        "y": {
          "type": "number",
          "minimum": 0,
          "maximum": 20000
        },
        "orientation": {
          "type": "string",
          "enum": [
            "horizontal",
            "vertical"
          ]
        }
      },
      "required": [
        "x",
        "y",
        "orientation"
      ],
      "additionalProperties": false
    },
    "overhang": {
      "type": "object",
      "properties": {
        "left": {
          "type": "number",
          "minimum": 0,
          "maximum": 500
        },
        "right": {
          "type": "number",
          "minimum": 0,
          "maximum": 500
        },
        "top": {
          "type": "number",
          "minimum": 0,
          "maximum": 500
        },
        "bottom": {
          "type": "number",
          "minimum": 0,
          "maximum": 500
        }
      },
      "additionalProperties": false
    },
    "covers": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
      }
    },
    "fit": {
      "type": "string",
      "enum": [
        "overlay",
        "inset"
      ]
    },
    "size": {
      "type": "object",
      "properties": {
        "offsetX": {
          "type": "number",
          "minimum": -20000,
          "maximum": 20000
        },
        "offsetY": {
          "type": "number",
          "minimum": -20000,
          "maximum": 20000
        },
        "width": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 20000
        },
        "height": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 20000
        }
      },
      "required": [
        "offsetX",
        "offsetY",
        "width",
        "height"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "id",
    "target"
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

## Schemat projektu z kodu

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "schemaVersion": {
      "type": "number",
      "const": 3
    },
    "units": {
      "default": "mm",
      "type": "string",
      "const": "mm"
    },
    "id": {
      "default": "project",
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "name": {
      "default": "Projekt szafki",
      "type": "string",
      "minLength": 1,
      "maxLength": 150
    },
    "materials": {
      "default": [
        {
          "id": "white",
          "name": "Biała płyta",
          "color": "#f5f5f0"
        },
        {
          "id": "cream",
          "name": "Kremowy front",
          "color": "#e5d9c4"
        },
        {
          "id": "hdf",
          "name": "HDF",
          "color": "#d5c6af"
        },
        {
          "id": "oak",
          "name": "Dąb przykładowy",
          "color": "#b88a55"
        }
      ],
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
          },
          "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "textureAsset": {
            "type": "string",
            "pattern": "^asset:[a-zA-Z0-9._-]{1,80}$"
          }
        },
        "required": [
          "id",
          "name",
          "color"
        ],
        "additionalProperties": false
      }
    },
    "objects": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "typeVersion": {
                "default": 1,
                "type": "number",
                "const": 1
              },
              "position": {
                "default": [
                  0,
                  0,
                  0
                ],
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "rotationYDeg": {
                "default": 0,
                "type": "number",
                "minimum": -360,
                "maximum": 360
              },
              "type": {
                "type": "string",
                "const": "cabinet.basic"
              },
              "params": {
                "type": "object",
                "properties": {
                  "width": {
                    "default": 900,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "height": {
                    "default": 2100,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "depth": {
                    "default": 400,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "thickness": {
                    "default": 18,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 100
                  },
                  "backThickness": {
                    "default": 3,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "shelfCount": {
                    "default": 5,
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "doorCount": {
                    "default": 2,
                    "anyOf": [
                      {
                        "type": "number",
                        "const": 0
                      },
                      {
                        "type": "number",
                        "const": 1
                      },
                      {
                        "type": "number",
                        "const": 2
                      }
                    ]
                  },
                  "gap": {
                    "default": 3,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 50
                  },
                  "materialId": {
                    "default": "white",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "frontMaterialId": {
                    "default": "cream",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "backMaterialId": {
                    "default": "hdf",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  }
                },
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "type",
              "params"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "typeVersion": {
                "type": "number",
                "const": 1
              },
              "position": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "rotationYDeg": {
                "type": "number",
                "minimum": -360,
                "maximum": 360
              },
              "type": {
                "type": "string",
                "const": "panel.rect"
              },
              "params": {
                "type": "object",
                "properties": {
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "height": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "thickness": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 100
                  },
                  "materialId": {
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "grainAxis": {
                    "type": "string",
                    "enum": [
                      "width",
                      "height",
                      "none"
                    ]
                  },
                  "edges": {
                    "type": "object",
                    "properties": {
                      "top": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "bottom": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "left": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "right": {
                        "type": "string",
                        "maxLength": 80
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "required": [
                  "width",
                  "height",
                  "thickness",
                  "materialId",
                  "grainAxis",
                  "edges"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "typeVersion",
              "position",
              "rotationYDeg",
              "type",
              "params"
            ],
            "additionalProperties": false
          }
        ]
      }
    },
    "assumptions": {
      "default": [],
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 1000
      }
    },
    "equipment": {
      "default": [],
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "cabinetId": {
            "type": "string",
            "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
          },
          "policy": {
            "default": "basic-door@1",
            "type": "string",
            "enum": [
              "basic-door@1",
              "cabinet-core@1"
            ]
          },
          "catalogueVersion": {
            "default": "2.0.0",
            "type": "string",
            "enum": [
              "2.0.0",
              "2.1.0"
            ]
          },
          "shelves": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "enum": [
                  "fixed",
                  "adjustable"
                ]
              },
              "support": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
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
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "clearance": {
                "default": 1,
                "type": "number",
                "minimum": 0,
                "maximum": 3
              },
              "gridPitch": {
                "default": 32,
                "type": "number",
                "minimum": 16,
                "maximum": 64
              }
            },
            "required": [
              "kind"
            ],
            "additionalProperties": false
          },
          "carcass": {
            "type": "object",
            "properties": {
              "system": {
                "type": "string",
                "enum": [
                  "confirmat",
                  "dowel",
                  "cam",
                  "none"
                ]
              },
              "connector": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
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
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              }
            },
            "required": [
              "system"
            ],
            "additionalProperties": false
          },
          "doors": {
            "default": {},
            "type": "object",
            "properties": {
              "hinges": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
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
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "handle": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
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
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "hingeCount": {
                "type": "integer",
                "minimum": 2,
                "maximum": 6
              }
            },
            "additionalProperties": false
          },
          "doorOverrides": {
            "default": [],
            "maxItems": 2,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "partId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 200
                },
                "hinges": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "auto"
                        },
                        "preferred": {
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "manual"
                        },
                        "product": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      },
                      "required": [
                        "mode",
                        "product"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "generic"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "none"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    }
                  ]
                },
                "handle": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "auto"
                        },
                        "preferred": {
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "manual"
                        },
                        "product": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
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
                        }
                      },
                      "required": [
                        "mode",
                        "product"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "generic"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "none"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    }
                  ]
                },
                "hingeCount": {
                  "type": "integer",
                  "minimum": 2,
                  "maximum": 6
                }
              },
              "required": [
                "partId"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "cabinetId"
        ],
        "additionalProperties": false
      }
    },
    "layouts": {
      "default": [],
      "maxItems": 200,
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "layoutVersion": {
                "type": "number",
                "const": 1
              },
              "cabinetId": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "nextId": {
                "default": 1,
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000
              },
              "modules": {
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "shelf",
                        "partition"
                      ]
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "position": {
                      "default": {
                        "mode": "ratio",
                        "value": 0.5
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "ratio"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "offset"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 20000
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "legacyShelfIndex": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 99
                    }
                  },
                  "required": [
                    "id",
                    "kind",
                    "target"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "layoutVersion",
              "cabinetId",
              "modules"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "layoutVersion": {
                "type": "number",
                "const": 2
              },
              "cabinetId": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "nextId": {
                "default": 1,
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000
              },
              "modules": {
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "shelf",
                        "partition"
                      ]
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "position": {
                      "default": {
                        "mode": "ratio",
                        "value": 0.5
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "ratio"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "offset"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 20000
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "legacyShelfIndex": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 99
                    },
                    "mounting": {
                      "type": "object",
                      "properties": {
                        "system": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "confirmat",
                            "dowel",
                            "confirmat-dowel",
                            "none"
                          ]
                        }
                      },
                      "required": [
                        "system"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "id",
                    "kind",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "mounting": {
                "default": {
                  "policy": "fixed-joints@1",
                  "catalogueVersion": "2.1.0",
                  "system": "auto",
                  "confirmat": {
                    "mode": "auto"
                  },
                  "dowel": {
                    "mode": "auto"
                  },
                  "drilling": {}
                },
                "type": "object",
                "properties": {
                  "policy": {
                    "default": "fixed-joints@1",
                    "type": "string",
                    "const": "fixed-joints@1"
                  },
                  "catalogueVersion": {
                    "default": "2.1.0",
                    "type": "string",
                    "const": "2.1.0"
                  },
                  "system": {
                    "default": "auto",
                    "type": "string",
                    "enum": [
                      "auto",
                      "confirmat",
                      "dowel",
                      "confirmat-dowel",
                      "none"
                    ]
                  },
                  "confirmat": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "dowel": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "drilling": {
                    "default": {},
                    "type": "object",
                    "properties": {
                      "confirmatClearance": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatAngle": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 180
                      },
                      "dowelDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostInsertion": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelEdgeDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "tolerance": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 5
                      },
                      "minimumEdge": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      },
                      "minimumRemaining": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "additionalProperties": false
              }
            },
            "required": [
              "layoutVersion",
              "cabinetId",
              "modules"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "layoutVersion": {
                "type": "number",
                "const": 3
              },
              "cabinetId": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "nextId": {
                "default": 1,
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000
              },
              "modules": {
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "shelf",
                        "partition"
                      ]
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "position": {
                      "default": {
                        "mode": "ratio",
                        "value": 0.5
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "ratio"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "offset"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 20000
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "legacyShelfIndex": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 99
                    },
                    "mounting": {
                      "type": "object",
                      "properties": {
                        "system": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "confirmat",
                            "dowel",
                            "confirmat-dowel",
                            "none"
                          ]
                        }
                      },
                      "required": [
                        "system"
                      ],
                      "additionalProperties": false
                    },
                    "frontSetback": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20000
                    }
                  },
                  "required": [
                    "id",
                    "kind",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "mounting": {
                "default": {
                  "policy": "fixed-joints@1",
                  "catalogueVersion": "2.1.0",
                  "system": "auto",
                  "confirmat": {
                    "mode": "auto"
                  },
                  "dowel": {
                    "mode": "auto"
                  },
                  "drilling": {}
                },
                "type": "object",
                "properties": {
                  "policy": {
                    "default": "fixed-joints@1",
                    "type": "string",
                    "const": "fixed-joints@1"
                  },
                  "catalogueVersion": {
                    "default": "2.1.0",
                    "type": "string",
                    "const": "2.1.0"
                  },
                  "system": {
                    "default": "auto",
                    "type": "string",
                    "enum": [
                      "auto",
                      "confirmat",
                      "dowel",
                      "confirmat-dowel",
                      "none"
                    ]
                  },
                  "confirmat": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "dowel": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "drilling": {
                    "default": {},
                    "type": "object",
                    "properties": {
                      "confirmatClearance": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatAngle": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 180
                      },
                      "dowelDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostInsertion": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelEdgeDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "tolerance": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 5
                      },
                      "minimumEdge": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      },
                      "minimumRemaining": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "additionalProperties": false
              },
              "frontPolicy": {
                "default": "section-doors@1",
                "type": "string",
                "const": "section-doors@1"
              },
              "fronts": {
                "default": [],
                "maxItems": 25,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "kind": {
                      "default": "single",
                      "type": "string",
                      "enum": [
                        "single",
                        "double"
                      ]
                    },
                    "hand": {
                      "default": "auto",
                      "type": "string",
                      "enum": [
                        "auto",
                        "left",
                        "right",
                        "up",
                        "down"
                      ]
                    },
                    "gap": {
                      "default": 3,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "opening": {
                      "default": "handle",
                      "type": "string",
                      "enum": [
                        "handle",
                        "edge",
                        "push"
                      ]
                    },
                    "hinges": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "handle": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "hingePolicy": {
                      "type": "string",
                      "const": "gtv-cup@1"
                    },
                    "hingeCount": {
                      "default": 2,
                      "type": "integer",
                      "minimum": 2,
                      "maximum": 6
                    },
                    "frontVersion": {
                      "anyOf": [
                        {
                          "type": "number",
                          "const": 2
                        },
                        {
                          "type": "number",
                          "const": 3
                        }
                      ]
                    },
                    "mechanism": {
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
                    },
                    "hardwareSystem": {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "manual",
                            "generic",
                            "none"
                          ]
                        },
                        "definition": {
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
                          "additionalProperties": false
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    "thickness": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 100
                    },
                    "gaps": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "between": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        }
                      },
                      "additionalProperties": false
                    },
                    "division": {
                      "type": "number",
                      "minimum": 0.1,
                      "maximum": 0.9
                    },
                    "panelOverrides": {
                      "type": "object",
                      "properties": {
                        "a": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        },
                        "b": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        }
                      },
                      "additionalProperties": false
                    },
                    "massKg": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 1000
                    },
                    "densityKgM3": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 3000
                    },
                    "accessoryMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handleMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handlePlacement": {
                      "type": "object",
                      "properties": {
                        "x": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "y": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "orientation": {
                          "type": "string",
                          "enum": [
                            "horizontal",
                            "vertical"
                          ]
                        }
                      },
                      "required": [
                        "x",
                        "y",
                        "orientation"
                      ],
                      "additionalProperties": false
                    },
                    "overhang": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        }
                      },
                      "additionalProperties": false
                    },
                    "covers": {
                      "minItems": 1,
                      "maxItems": 100,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                      }
                    },
                    "fit": {
                      "type": "string",
                      "enum": [
                        "overlay",
                        "inset"
                      ]
                    },
                    "size": {
                      "type": "object",
                      "properties": {
                        "offsetX": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "offsetY": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "width": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        },
                        "height": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        }
                      },
                      "required": [
                        "offsetX",
                        "offsetY",
                        "width",
                        "height"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "id",
                    "target"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "layoutVersion",
              "cabinetId",
              "modules"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "layoutVersion": {
                "type": "number",
                "const": 4
              },
              "cabinetId": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "nextId": {
                "default": 1,
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000
              },
              "modules": {
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "shelf",
                        "partition"
                      ]
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "position": {
                      "default": {
                        "mode": "ratio",
                        "value": 0.5
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "ratio"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "offset"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 20000
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "legacyShelfIndex": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 99
                    },
                    "mounting": {
                      "type": "object",
                      "properties": {
                        "system": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "confirmat",
                            "dowel",
                            "confirmat-dowel",
                            "none"
                          ]
                        }
                      },
                      "required": [
                        "system"
                      ],
                      "additionalProperties": false
                    },
                    "frontSetback": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20000
                    }
                  },
                  "required": [
                    "id",
                    "kind",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "mounting": {
                "default": {
                  "policy": "fixed-joints@1",
                  "catalogueVersion": "2.1.0",
                  "system": "auto",
                  "confirmat": {
                    "mode": "auto"
                  },
                  "dowel": {
                    "mode": "auto"
                  },
                  "drilling": {}
                },
                "type": "object",
                "properties": {
                  "policy": {
                    "default": "fixed-joints@1",
                    "type": "string",
                    "const": "fixed-joints@1"
                  },
                  "catalogueVersion": {
                    "default": "2.1.0",
                    "type": "string",
                    "const": "2.1.0"
                  },
                  "system": {
                    "default": "auto",
                    "type": "string",
                    "enum": [
                      "auto",
                      "confirmat",
                      "dowel",
                      "confirmat-dowel",
                      "none"
                    ]
                  },
                  "confirmat": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "dowel": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "drilling": {
                    "default": {},
                    "type": "object",
                    "properties": {
                      "confirmatClearance": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatAngle": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 180
                      },
                      "dowelDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostInsertion": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelEdgeDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "tolerance": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 5
                      },
                      "minimumEdge": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      },
                      "minimumRemaining": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "additionalProperties": false
              },
              "frontPolicy": {
                "default": "section-doors@1",
                "type": "string",
                "const": "section-doors@1"
              },
              "fronts": {
                "default": [],
                "maxItems": 25,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "kind": {
                      "default": "single",
                      "type": "string",
                      "enum": [
                        "single",
                        "double"
                      ]
                    },
                    "hand": {
                      "default": "auto",
                      "type": "string",
                      "enum": [
                        "auto",
                        "left",
                        "right",
                        "up",
                        "down"
                      ]
                    },
                    "gap": {
                      "default": 3,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "opening": {
                      "default": "handle",
                      "type": "string",
                      "enum": [
                        "handle",
                        "edge",
                        "push"
                      ]
                    },
                    "hinges": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "handle": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "hingePolicy": {
                      "type": "string",
                      "const": "gtv-cup@1"
                    },
                    "hingeCount": {
                      "default": 2,
                      "type": "integer",
                      "minimum": 2,
                      "maximum": 6
                    },
                    "frontVersion": {
                      "anyOf": [
                        {
                          "type": "number",
                          "const": 2
                        },
                        {
                          "type": "number",
                          "const": 3
                        }
                      ]
                    },
                    "mechanism": {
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
                    },
                    "hardwareSystem": {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "manual",
                            "generic",
                            "none"
                          ]
                        },
                        "definition": {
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
                          "additionalProperties": false
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    "thickness": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 100
                    },
                    "gaps": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "between": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        }
                      },
                      "additionalProperties": false
                    },
                    "division": {
                      "type": "number",
                      "minimum": 0.1,
                      "maximum": 0.9
                    },
                    "panelOverrides": {
                      "type": "object",
                      "properties": {
                        "a": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        },
                        "b": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        }
                      },
                      "additionalProperties": false
                    },
                    "massKg": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 1000
                    },
                    "densityKgM3": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 3000
                    },
                    "accessoryMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handleMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handlePlacement": {
                      "type": "object",
                      "properties": {
                        "x": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "y": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "orientation": {
                          "type": "string",
                          "enum": [
                            "horizontal",
                            "vertical"
                          ]
                        }
                      },
                      "required": [
                        "x",
                        "y",
                        "orientation"
                      ],
                      "additionalProperties": false
                    },
                    "overhang": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        }
                      },
                      "additionalProperties": false
                    },
                    "covers": {
                      "minItems": 1,
                      "maxItems": 100,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                      }
                    },
                    "fit": {
                      "type": "string",
                      "enum": [
                        "overlay",
                        "inset"
                      ]
                    },
                    "size": {
                      "type": "object",
                      "properties": {
                        "offsetX": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "offsetY": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "width": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        },
                        "height": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        }
                      },
                      "required": [
                        "offsetX",
                        "offsetY",
                        "width",
                        "height"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "id",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "drawerPolicy": {
                "default": "wooden-box@1",
                "type": "string",
                "const": "wooden-box@1"
              },
              "drawers": {
                "default": [],
                "maxItems": 25,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "floorY": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20000
                    },
                    "height": {
                      "default": 150,
                      "type": "number",
                      "minimum": 60,
                      "maximum": 500
                    },
                    "frontHeight": {
                      "default": 150,
                      "type": "number",
                      "minimum": 60,
                      "maximum": 500
                    },
                    "wall": {
                      "default": 16,
                      "type": "number",
                      "minimum": 10,
                      "maximum": 25
                    },
                    "bottom": {
                      "default": 6,
                      "type": "number",
                      "minimum": 3,
                      "maximum": 18
                    },
                    "frontSetback": {
                      "default": 0,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "slide": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "mode",
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    }
                  },
                  "required": [
                    "id",
                    "floorY"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "layoutVersion",
              "cabinetId",
              "modules"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "layoutVersion": {
                "type": "number",
                "const": 5
              },
              "cabinetId": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "nextId": {
                "default": 1,
                "type": "integer",
                "minimum": 1,
                "maximum": 1000000
              },
              "modules": {
                "maxItems": 100,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "shelf",
                        "partition"
                      ]
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "position": {
                      "default": {
                        "mode": "ratio",
                        "value": 0.5
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "ratio"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "offset"
                            },
                            "value": {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 20000
                            }
                          },
                          "required": [
                            "mode",
                            "value"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "legacyShelfIndex": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 99
                    },
                    "mounting": {
                      "type": "object",
                      "properties": {
                        "system": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "confirmat",
                            "dowel",
                            "confirmat-dowel",
                            "none"
                          ]
                        }
                      },
                      "required": [
                        "system"
                      ],
                      "additionalProperties": false
                    },
                    "frontSetback": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20000
                    }
                  },
                  "required": [
                    "id",
                    "kind",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "mounting": {
                "default": {
                  "policy": "fixed-joints@1",
                  "catalogueVersion": "2.1.0",
                  "system": "auto",
                  "confirmat": {
                    "mode": "auto"
                  },
                  "dowel": {
                    "mode": "auto"
                  },
                  "drilling": {}
                },
                "type": "object",
                "properties": {
                  "policy": {
                    "default": "fixed-joints@1",
                    "type": "string",
                    "const": "fixed-joints@1"
                  },
                  "catalogueVersion": {
                    "default": "2.1.0",
                    "type": "string",
                    "const": "2.1.0"
                  },
                  "system": {
                    "default": "auto",
                    "type": "string",
                    "enum": [
                      "auto",
                      "confirmat",
                      "dowel",
                      "confirmat-dowel",
                      "none"
                    ]
                  },
                  "confirmat": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "dowel": {
                    "default": {
                      "mode": "auto"
                    },
                    "oneOf": [
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "auto"
                          },
                          "preferred": {
                            "maxItems": 10,
                            "type": "array",
                            "items": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "manual"
                          },
                          "product": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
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
                          }
                        },
                        "required": [
                          "mode",
                          "product"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "generic"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      },
                      {
                        "type": "object",
                        "properties": {
                          "mode": {
                            "type": "string",
                            "const": "none"
                          }
                        },
                        "required": [
                          "mode"
                        ],
                        "additionalProperties": false
                      }
                    ]
                  },
                  "drilling": {
                    "default": {},
                    "type": "object",
                    "properties": {
                      "confirmatClearance": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "confirmatPilotDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "headSeatAngle": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 180
                      },
                      "dowelDiameter": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelHostInsertion": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "dowelEdgeDepth": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 200
                      },
                      "tolerance": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 5
                      },
                      "minimumEdge": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      },
                      "minimumRemaining": {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 100
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "additionalProperties": false
              },
              "frontPolicy": {
                "default": "section-doors@1",
                "type": "string",
                "const": "section-doors@1"
              },
              "fronts": {
                "default": [],
                "maxItems": 25,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "target": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                    },
                    "kind": {
                      "default": "single",
                      "type": "string",
                      "enum": [
                        "single",
                        "double"
                      ]
                    },
                    "hand": {
                      "default": "auto",
                      "type": "string",
                      "enum": [
                        "auto",
                        "left",
                        "right",
                        "up",
                        "down"
                      ]
                    },
                    "gap": {
                      "default": 3,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20
                    },
                    "materialId": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "opening": {
                      "default": "handle",
                      "type": "string",
                      "enum": [
                        "handle",
                        "edge",
                        "push"
                      ]
                    },
                    "hinges": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "handle": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            },
                            "preferred": {
                              "maxItems": 10,
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "manufacturer": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
                                  },
                                  "sku": {
                                    "type": "string",
                                    "minLength": 1,
                                    "maxLength": 80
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
                              }
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "product": {
                              "type": "object",
                              "properties": {
                                "manufacturer": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
                                },
                                "sku": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 80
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
                            }
                          },
                          "required": [
                            "mode",
                            "product"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "generic"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "none"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "hingePolicy": {
                      "type": "string",
                      "const": "gtv-cup@1"
                    },
                    "hingeCount": {
                      "default": 2,
                      "type": "integer",
                      "minimum": 2,
                      "maximum": 6
                    },
                    "frontVersion": {
                      "anyOf": [
                        {
                          "type": "number",
                          "const": 2
                        },
                        {
                          "type": "number",
                          "const": 3
                        }
                      ]
                    },
                    "mechanism": {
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
                    },
                    "hardwareSystem": {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "enum": [
                            "auto",
                            "manual",
                            "generic",
                            "none"
                          ]
                        },
                        "definition": {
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
                          "additionalProperties": false
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    "thickness": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 100
                    },
                    "gaps": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        },
                        "between": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20
                        }
                      },
                      "additionalProperties": false
                    },
                    "division": {
                      "type": "number",
                      "minimum": 0.1,
                      "maximum": 0.9
                    },
                    "panelOverrides": {
                      "type": "object",
                      "properties": {
                        "a": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        },
                        "b": {
                          "type": "object",
                          "properties": {
                            "thickness": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 100
                            },
                            "materialId": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "densityKgM3": {
                              "type": "number",
                              "exclusiveMinimum": 0,
                              "maximum": 3000
                            },
                            "grainAxis": {
                              "type": "string",
                              "enum": [
                                "width",
                                "height",
                                "none"
                              ]
                            },
                            "edges": {
                              "type": "object",
                              "properties": {
                                "top": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "bottom": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "left": {
                                  "type": "string",
                                  "maxLength": 80
                                },
                                "right": {
                                  "type": "string",
                                  "maxLength": 80
                                }
                              },
                              "required": [
                                "top",
                                "bottom",
                                "left",
                                "right"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "additionalProperties": false
                        }
                      },
                      "additionalProperties": false
                    },
                    "massKg": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 1000
                    },
                    "densityKgM3": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 3000
                    },
                    "accessoryMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handleMassKg": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "handlePlacement": {
                      "type": "object",
                      "properties": {
                        "x": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "y": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 20000
                        },
                        "orientation": {
                          "type": "string",
                          "enum": [
                            "horizontal",
                            "vertical"
                          ]
                        }
                      },
                      "required": [
                        "x",
                        "y",
                        "orientation"
                      ],
                      "additionalProperties": false
                    },
                    "overhang": {
                      "type": "object",
                      "properties": {
                        "left": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "right": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "top": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        },
                        "bottom": {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 500
                        }
                      },
                      "additionalProperties": false
                    },
                    "covers": {
                      "minItems": 1,
                      "maxItems": 100,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$"
                      }
                    },
                    "fit": {
                      "type": "string",
                      "enum": [
                        "overlay",
                        "inset"
                      ]
                    },
                    "size": {
                      "type": "object",
                      "properties": {
                        "offsetX": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "offsetY": {
                          "type": "number",
                          "minimum": -20000,
                          "maximum": 20000
                        },
                        "width": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        },
                        "height": {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 20000
                        }
                      },
                      "required": [
                        "offsetX",
                        "offsetY",
                        "width",
                        "height"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "id",
                    "target"
                  ],
                  "additionalProperties": false
                }
              },
              "drawerPolicy": {
                "default": "drawer-assembly@2",
                "type": "string",
                "const": "drawer-assembly@2"
              },
              "drawers": {
                "default": [],
                "maxItems": 25,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                    },
                    "floorY": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 20000
                    },
                    "height": {
                      "default": 150,
                      "type": "number",
                      "minimum": 60,
                      "maximum": 500
                    },
                    "frontHeight": {
                      "default": 150,
                      "type": "number",
                      "minimum": 60,
                      "maximum": 500
                    },
                    "wall": {
                      "default": 16,
                      "type": "number",
                      "minimum": 10,
                      "maximum": 25
                    },
                    "bottom": {
                      "default": 6,
                      "type": "number",
                      "minimum": 3,
                      "maximum": 18
                    },
                    "frontSetback": {
                      "default": 0,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100
                    },
                    "slide": {
                      "default": {
                        "mode": "auto"
                      },
                      "oneOf": [
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "auto"
                            }
                          },
                          "required": [
                            "mode"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "mode": {
                              "type": "string",
                              "const": "manual"
                            },
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "mode",
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      ]
                    },
                    "woodenProfile": {
                      "type": "string",
                      "const": "open-rear@1"
                    },
                    "autoLength": {
                      "type": "boolean"
                    },
                    "runnerFamily": {
                      "type": "string",
                      "const": "gtv-soft-move@1"
                    },
                    "construction": {
                      "default": "wooden-box@1",
                      "type": "string",
                      "enum": [
                        "wooden-box@1",
                        "gtv-modern-box@1",
                        "gtv-axis-pro@1",
                        "blum-legrabox@1",
                        "blum-tandembox@1"
                      ]
                    },
                    "modernBox": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string",
                          "enum": [
                            "A",
                            "B",
                            "C"
                          ]
                        },
                        "nominalLength": {
                          "anyOf": [
                            {
                              "type": "number",
                              "const": 250
                            },
                            {
                              "type": "number",
                              "const": 300
                            },
                            {
                              "type": "number",
                              "const": 350
                            },
                            {
                              "type": "number",
                              "const": 400
                            },
                            {
                              "type": "number",
                              "const": 450
                            },
                            {
                              "type": "number",
                              "const": 500
                            },
                            {
                              "type": "number",
                              "const": 550
                            }
                          ]
                        }
                      },
                      "required": [
                        "type",
                        "nominalLength"
                      ],
                      "additionalProperties": false
                    },
                    "axisPro": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string",
                          "enum": [
                            "A",
                            "B",
                            "C",
                            "D"
                          ]
                        },
                        "nominalLength": {
                          "anyOf": [
                            {
                              "type": "number",
                              "const": 250
                            },
                            {
                              "type": "number",
                              "const": 300
                            },
                            {
                              "type": "number",
                              "const": 350
                            },
                            {
                              "type": "number",
                              "const": 400
                            },
                            {
                              "type": "number",
                              "const": 450
                            },
                            {
                              "type": "number",
                              "const": 500
                            },
                            {
                              "type": "number",
                              "const": 550
                            },
                            {
                              "type": "number",
                              "const": 600
                            }
                          ]
                        }
                      },
                      "required": [
                        "type",
                        "nominalLength"
                      ],
                      "additionalProperties": false
                    },
                    "pushToOpen": {
                      "type": "boolean"
                    },
                    "loadedWeight": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 40
                    },
                    "tandembox": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string",
                          "enum": [
                            "N",
                            "M",
                            "K",
                            "C",
                            "D"
                          ]
                        },
                        "nominalLength": {
                          "anyOf": [
                            {
                              "type": "number",
                              "const": 270
                            },
                            {
                              "type": "number",
                              "const": 300
                            },
                            {
                              "type": "number",
                              "const": 350
                            },
                            {
                              "type": "number",
                              "const": 400
                            },
                            {
                              "type": "number",
                              "const": 450
                            },
                            {
                              "type": "number",
                              "const": 500
                            },
                            {
                              "type": "number",
                              "const": 550
                            },
                            {
                              "type": "number",
                              "const": 600
                            }
                          ]
                        }
                      },
                      "required": [
                        "type",
                        "nominalLength"
                      ],
                      "additionalProperties": false
                    },
                    "legrabox": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string",
                          "enum": [
                            "N",
                            "M",
                            "K",
                            "C",
                            "F"
                          ]
                        },
                        "nominalLength": {
                          "anyOf": [
                            {
                              "type": "number",
                              "const": 270
                            },
                            {
                              "type": "number",
                              "const": 300
                            },
                            {
                              "type": "number",
                              "const": 350
                            },
                            {
                              "type": "number",
                              "const": 400
                            },
                            {
                              "type": "number",
                              "const": 450
                            },
                            {
                              "type": "number",
                              "const": 500
                            },
                            {
                              "type": "number",
                              "const": 550
                            },
                            {
                              "type": "number",
                              "const": 600
                            }
                          ]
                        }
                      },
                      "required": [
                        "type",
                        "nominalLength"
                      ],
                      "additionalProperties": false
                    }
                  },
                  "required": [
                    "id",
                    "floorY"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "layoutVersion",
              "cabinetId",
              "modules"
            ],
            "additionalProperties": false
          }
        ]
      }
    }
  },
  "required": [
    "schemaVersion",
    "objects"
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
