import { useState, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Copy,
  Download,
  Ruler,
} from "lucide-react";
import {
  aed,
  details,
  downloadBrief,
  finishes,
  layouts,
  project,
  selectionUrl,
  type Selection,
} from "../lib/residences";

function Plan({ beds, tint }: { beds: number; tint: string }) {
  return (
    <div
      className="plan"
      style={{ "--material": tint } as CSSProperties}
      role="img"
      aria-label={`Indicative ${beds}-bedroom layout with living room, kitchen, bath and terrace. Not to scale.`}
    >
      <div className="terrace-room">Private terrace</div>
      <div className="plan-middle">
        <div className="living room">
          <i className="sofa" />
          <span>Living / dining</span>
          <i className="table" />
        </div>
        <div className="bedrooms">
          {Array.from({ length: beds }, (_, i) => (
            <div key={i} className="bed room">
              <i />
              <span>Bedroom {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="plan-bottom">
        <span>Kitchen</span>
        <span>Entry</span>
        <span>Bath</span>
      </div>
    </div>
  );
}
export function ResidenceStudio({
  selection,
  change,
  onModel,
  onBrief,
}: {
  selection: Selection;
  change: (s: Selection) => void;
  onModel: () => void;
  onBrief: () => void;
}) {
  const { layout, finish, total } = details(selection);
  const [tab, setTab] = useState<"plan" | "interior">("plan");
  return (
    <div className="studio-grid">
      <div className="drawing">
        <div className="drawing-top">
          <span className="eyebrow">
            {layout.bedrooms} bedroom · level{" "}
            {selection.floor.toString().padStart(2, "0")}
          </span>
          <div className="mini-tabs">
            {(["plan", "interior"] as const).map((x) => (
              <button
                key={x}
                aria-pressed={tab === x}
                onClick={() => setTab(x)}
              >
                {x === "plan" ? "Plan" : "Interior"}
              </button>
            ))}
          </div>
        </div>
        {tab === "plan" ? (
          <Plan beds={layout.bedrooms} tint={finish.swatch} />
        ) : (
          <img
            className="interior-preview"
            src={project.interior}
            alt="Illustrative living room; finishes may differ from the selected package."
          />
        )}
        <div className="drawing-foot">
          <div>
            <h3>{layout.title}</h3>
            <span>
              <Ruler size={16} />
              {layout.area.toLocaleString("en-US")} sq ft <i />{" "}
              {tab === "plan"
                ? "Concept plan · not to scale"
                : "Illustrative interior"}
            </span>
          </div>
        </div>
      </div>
      <div className="studio-controls">
        <fieldset>
          <legend>Apartment layout</legend>
          <div className="options">
            {layouts.map((x) => (
              <button
                key={x.slug}
                aria-pressed={selection.layout === x.slug}
                onClick={() => change({ ...selection, layout: x.slug })}
              >
                {x.bedrooms} bedroom
              </button>
            ))}
          </div>
        </fieldset>
        <div className="floor-row">
          <label htmlFor="level">Residential level</label>
          <button className="inline-link" onClick={onModel}>
            <Box size={14} /> View building
          </button>
        </div>
        <select
          id="level"
          value={selection.floor}
          onChange={(e) =>
            change({ ...selection, floor: Number(e.target.value) })
          }
        >
          {Array.from({ length: project.levels }, (_, i) => (
            <option key={i} value={i + 1}>
              Level {String(i + 1).padStart(2, "0")} of {project.levels}
            </option>
          ))}
        </select>
        <fieldset>
          <legend>Interior finish</legend>
          <div className="swatches">
            {finishes.map((f) => (
              <button
                key={f.slug}
                aria-pressed={f.slug === selection.finish}
                onClick={() => change({ ...selection, finish: f.slug })}
              >
                <i style={{ backgroundColor: f.swatch }} />
                {f.title}
              </button>
            ))}
          </div>
          <p className="hint" aria-live="polite">
            {finish.materials}
          </p>
        </fieldset>
        <div className="total">
          <span className="eyebrow">Indicative total</span>
          <strong aria-live="polite">{aed(total)}</strong>
        </div>
        <button className="primary-button full" onClick={onBrief}>
          Review my selection <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
export function SelectionBrief({
  selection,
  onEdit,
}: {
  selection: Selection;
  onEdit: () => void;
}) {
  const { layout, finish, total, floorCost } = details(selection);
  const [link, setLink] = useState<"" | "copied" | "manual">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(selectionUrl(selection));
      setLink("copied");
    } catch {
      setLink("manual");
    }
  }
  return (
    <div className="brief">
      <div className="eyebrow section-label">
        <span /> Residence brief
      </div>
      <h3>{layout.title}</h3>
      <p>{layout.description}</p>
      <dl>
        {[
          ["Floor area", `${layout.area.toLocaleString("en-US")} sq ft`],
          ["Base apartment", aed(layout.price)],
          [`Level ${selection.floor} premium`, aed(floorCost)],
          [
            `${finish.title} finish`,
            finish.premium ? aed(finish.premium) : "Included",
          ],
        ].map(([a, b]) => (
          <div key={a}>
            <dt>{a}</dt>
            <dd>{b}</dd>
          </div>
        ))}
      </dl>
      <div className="total">
        <span>Indicative total</span>
        <strong>{aed(total)}</strong>
      </div>
      <p className="hint">
        Excludes fees. This concept brief is not a reservation or binding offer.
      </p>
      <div className="brief-actions">
        <button
          className="primary-button"
          onClick={() => downloadBrief(selection)}
        >
          <Download size={16} /> Download brief
        </button>
        <button className="outline-button" onClick={copy}>
          {link === "copied" ? <Check size={16} /> : <Copy size={16} />}{" "}
          {link === "copied" ? "Link copied" : "Copy selection link"}
        </button>
      </div>
      {link === "manual" && (
        <label>
          Copy this selection URL
          <input
            readOnly
            value={selectionUrl(selection)}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      <button className="inline-link" onClick={onEdit}>
        Edit my residence <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
