import { translate as ui, formatNumber } from "../i18n";
export const studioPl = {
  get title() {
    return ui("copy.85d5f5d1afdf");
  },
  get library() {
    return ui("copy.52274c4cd3f3");
  },
  get add() {
    return ui("copy.74f8240606af");
  },
  get objects() {
    return ui("copy.af6e9ce07478");
  },
  get front() {
    return ui("copy.ed717ca926ac");
  },
  get canvas() {
    return ui("copy.20d65d75254f");
  },
  get properties() {
    return ui("copy.051e69374dce");
  },
  get width() {
    return ui("copy.8e15e9e06eb7");
  },
  get height() {
    return ui("copy.a90645be2af3");
  },
  get depth() {
    return ui("copy.4d9842656264");
  },
  get thickness() {
    return ui("copy.6c2c0af259a5");
  },
  get material() {
    return ui("copy.fcfdf524ec63");
  },
  get select() {
    return ui("copy.20996015fac2");
  },
  get pan() {
    return ui("copy.efaa87f2a0f4");
  },
  get fit() {
    return ui("copy.1793c4561ae7");
  },
  get zoomIn() {
    return ui("copy.d5c73a3be6fd");
  },
  get zoomOut() {
    return ui("copy.a261bd01e2fa");
  },
  get snap() {
    return ui("copy.4b9a5cc2afb1");
  },
  get snapHint() {
    return ui("copy.af1e89b40422");
  },
  get hint() {
    return ui("copy.a3faa017b43b");
  },
  get undo() {
    return ui("copy.9234a0683653");
  },
  get redo() {
    return ui("copy.be39b2ec63f9");
  },
  get save() {
    return ui("copy.544a54fdd069");
  },
  get open() {
    return ui("copy.a643bb4c5728");
  },
  get new() {
    return ui("copy.66db28fb1814");
  },
  get close() {
    return ui("copy.00b8d851752c");
  },
  get cancel() {
    return ui("copy.49285f002972");
  },
  get empty() {
    return ui("copy.6fb5ef58e18f");
  },
  get emptyHint() {
    return ui("copy.756c345582ca");
  },
  get noSelection() {
    return ui("copy.5d288cebe737");
  },
  get preview() {
    return ui("copy.0d441d462a1c");
  },
  get live() {
    return ui("copy.414140635e3a");
  },
  get saved() {
    return ui("copy.30c7fcacae92");
  },
  get saving() {
    return ui("copy.177003e98398");
  },
  get initial() {
    return ui("copy.bf0161e9b635");
  },
  get legacy() {
    return ui("copy.932dc1545bdb");
  },
  get step() {
    return ui("copy.3354764b6d5d");
  },
  get stage() {
    return ui("copy.e9f49736ccd3");
  },
  get previewHint() {
    return ui("copy.d0474e67b2ed");
  },
  get remove() {
    return ui("copy.487dd5f6c1c8");
  },
  get position() {
    return ui("copy.25f9d38e58f9");
  },
  get left() {
    return ui("copy.993ae000c10f");
  },
  get bottom() {
    return ui("copy.81fd2701b1db");
  },
  get invalid() {
    return ui("copy.f6297df034b7");
  },
  get stale() {
    return ui("copy.c345f703df38");
  },
  get handles() {
    return {
      get n() {
        return ui("copy.33c3e912c1c6");
      },
      get ne() {
        return ui("copy.aa98b65f66cf");
      },
      get e() {
        return ui("copy.3d1d85de817f");
      },
      get se() {
        return ui("copy.726091ffb250");
      },
      get s() {
        return ui("copy.effdbec8bf6e");
      },
      get sw() {
        return ui("copy.23a4b1f5f727");
      },
      get w() {
        return ui("copy.d55a969aba4c");
      },
      get nw() {
        return ui("copy.478f0566447f");
      },
    };
  },
};
export const formatMm = (value: number) => formatNumber(value);
export const isTextEntry = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.matches("input, textarea, select") || target.isContentEditable);
