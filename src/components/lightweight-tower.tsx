import { useRef, useState, type CSSProperties } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import { project } from "../lib/residences";

export function LightweightTower({
  floor,
  choose,
}: {
  floor: number;
  choose: (n: number) => void;
}) {
  const [angle, rotate] = useState(-26);
  const drag = useRef<{ x: number; angle: number; didDrag: boolean } | null>(
    null,
  );
  return (
    <div className="elevation">
      <div
        className="elevation-stage"
        aria-label="Rotatable architectural floor study"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, angle, didDrag: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.buttons) return;
          if (Math.abs(e.clientX - d.x) > 4) d.didDrag = true;
          if (d.didDrag) {
            e.currentTarget.setPointerCapture(e.pointerId);
            rotate(d.angle + (e.clientX - d.x) * 0.55);
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
      >
        <div
          className="elevation-tower"
          style={
            {
              transform: `rotateX(-12deg) rotateY(${angle}deg)`,
              "--levels": project.levels,
            } as CSSProperties
          }
        >
          {Array.from(
            { length: project.levels },
            (_, i) => project.levels - i,
          ).map((n) => (
            <button
              key={n}
              className={
                "elevation-floor" + (n > project.levels - 2 ? " penthouse" : "")
              }
              aria-label={`Select level ${n}`}
              aria-pressed={floor === n}
              tabIndex={-1}
              onClick={() => {
                if (!drag.current?.didDrag) choose(n);
              }}
            >
              <i className="front" />
              <i className="back" />
              <i className="east" />
              <i className="west" />
              <i className="roof" />
            </button>
          ))}
          <div className="model-ground" />
        </div>
      </div>
      <div className="orbit-actions">
        <button
          className="icon-button"
          onClick={() => rotate((a) => a - 30)}
          aria-label="Rotate building left"
        >
          <RotateCcw size={16} />
        </button>
        <span>Floor study</span>
        <button
          className="icon-button"
          onClick={() => rotate((a) => a + 30)}
          aria-label="Rotate building right"
        >
          <RotateCw size={16} />
        </button>
      </div>
    </div>
  );
}
