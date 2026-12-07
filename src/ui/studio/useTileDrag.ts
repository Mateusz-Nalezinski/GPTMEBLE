import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ProjectApi } from "../../api";
import type { Project } from "../../domain/schema";
import type { InteriorSpace } from "../../domain/layout";
import { workspaceForCabinet } from "../../interaction/interior";
import { makeContextAddition, type ContextAction } from "./context-registry";
import type { InteriorSelection } from "./InteriorOverlay";
import { translate as t } from "../i18n";

export function useTileDrag({
  api,
  cabinetId,
  onPreview,
  onAdded,
  onMessage,
}: {
  api: ProjectApi;
  cabinetId: string | null;
  onPreview: (p: Project | null) => void;
  onAdded: (s: InteriorSelection) => void;
  onMessage: (s: string) => void;
}) {
  const callbacks = useRef({ onPreview, onAdded, onMessage });
  useEffect(() => {
    callbacks.current = { onPreview, onAdded, onMessage };
  });
  const [dropRegion, setDropRegion] = useState<InteriorSpace>();
  const [announcement, setAnnouncement] = useState("");
  const suppress = useRef(false);
  const gesture = useRef<{
    pointer: number;
    x: number;
    y: number;
    project: Project;
    revision: number;
    cabinetId: string;
    kind: "shelf" | "partition" | "door";
    moved: boolean;
    candidate?: ReturnType<typeof makeContextAddition>;
    target?: string;
  }>(null);
  useEffect(() => {
    const clear = () => {
      gesture.current = null;
      callbacks.current.onPreview(null);
      setDropRegion(undefined);
      setAnnouncement("");
    };
    const cancel = () => {
      // Suppress the eventual pointer-up click even when Escape preceded any movement.
      if (gesture.current) suppress.current = true;
      clear();
    };
    const move = (e: globalThis.PointerEvent) => {
      const g = gesture.current;
      if (!g || g.pointer !== e.pointerId) return;
      if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
      g.moved = true;
      suppress.current = true;
      if (api.getSnapshot().revision !== g.revision) {
        cancel();
        return;
      }
      const svg = document.querySelector<SVGSVGElement>(".studio-canvas > svg");
      const rect = svg?.getBoundingClientRect();
      const object = g.project.objects.find((o) => o.id === g.cabinetId)!;
      const spaces = workspaceForCabinet(g.project, g.cabinetId).spaces;
      const scale = Number(svg?.dataset.viewScale);
      const x = rect
        ? (e.clientX - rect.left - Number(svg?.dataset.viewX)) / scale -
          object.position[0]
        : NaN;
      const y = rect
        ? (Number(svg?.dataset.viewY) - e.clientY + rect.top) / scale -
          object.position[1]
        : NaN;
      const target =
        rect &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
          ? spaces.find(
              (s) =>
                x >= s.x &&
                x <= s.x + s.width &&
                y >= s.y &&
                y <= s.y + s.height,
            )
          : undefined;
      if (target?.id === g.target) return;
      g.target = target?.id;
      g.candidate = undefined;
      setDropRegion(target);
      if (target)
        try {
          const candidate = makeContextAddition(
            g.project,
            g.cabinetId,
            target.id,
            g.kind,
          );
          const preview = api.preview(candidate.command);
          if (preview.ok) {
            g.candidate = candidate;
            callbacks.current.onPreview(preview.data);
            setAnnouncement(t("drag.valid"));
            return;
          }
        } catch {
          /* Invalid geometry is an invalid drop, never a partial command. */
        }
      callbacks.current.onPreview(null);
      setAnnouncement(t("drag.invalid"));
    };
    const finish = (e: globalThis.PointerEvent) => {
      const g = gesture.current;
      if (!g) return;
      if (g.pointer !== e.pointerId) return;
      move(e);
      if (gesture.current === g && g.moved && g.candidate) {
        const result = api.execute(g.candidate.command, {
          expectedRevision: g.revision,
        });
        if (result.ok) callbacks.current.onAdded(g.candidate.selection);
        else callbacks.current.onMessage(t("error.generic"));
      }
      clear();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && gesture.current) {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", key);
    };
  }, [api]);
  return {
    dropRegion,
    announcement,
    clickAllowed: () => !suppress.current,
    begin: (e: PointerEvent<HTMLButtonElement>, action: ContextAction) => {
      // A new explicit action clears an earlier cancelled gesture, including non-draggable tiles.
      suppress.current = false;
      if (
        !action.draggable ||
        !cabinetId ||
        e.button !== 0 ||
        e.pointerType === "touch"
      )
        return;
      const snapshot = api.getSnapshot();
      e.currentTarget.setPointerCapture(e.pointerId);
      suppress.current = false;
      gesture.current = {
        pointer: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        project: snapshot.project,
        revision: snapshot.revision,
        cabinetId,
        kind: action.draggable,
        moved: false,
      };
    },
  };
}
