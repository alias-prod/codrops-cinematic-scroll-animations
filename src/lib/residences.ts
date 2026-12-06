import catalog from "virtual:residence-catalog";

export const { project, layouts, finishes } = catalog;
export const views = [
  {
    title: "Waterfront exterior",
    src: project.exterior,
    alt: "Sunlit limestone and glass residential tower beside the creek, with curved balconies and palms.",
  },
  {
    title: "Residence interior",
    src: project.interior,
    alt: "A sunlit waterfront living room with oak joinery and full-height windows.",
  },
  {
    title: "Pool terrace",
    src: project.terrace,
    alt: "Landscaped infinity pool terrace overlooking the Dubai skyline.",
  },
];
export type Selection = { layout: string; floor: number; finish: string };
export function readSelection(): Selection {
  const p = new URLSearchParams(window.location.search);
  const floor = Number(p.get("floor"));
  return {
    layout:
      layouts.find((x) => x.slug === p.get("layout"))?.slug ?? layouts[0].slug,
    finish:
      finishes.find((x) => x.slug === p.get("finish"))?.slug ??
      finishes[0].slug,
    floor:
      Number.isInteger(floor) && floor >= 1 && floor <= project.levels
        ? floor
        : 1,
  };
}
export function details(s: Selection) {
  const layout = layouts.find((x) => x.slug === s.layout) ?? layouts[0];
  const finish = finishes.find((x) => x.slug === s.finish) ?? finishes[0];
  const floorCost = (s.floor - 1) * project.floorPremium;
  return {
    layout,
    finish,
    floorCost,
    total: layout.price + floorCost + finish.premium,
  };
}
export const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;
export function selectionUrl(s: Selection) {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams({
    layout: s.layout,
    floor: String(s.floor),
    finish: s.finish,
  }).toString();
  url.hash = "studio";
  return url.toString();
}
export function downloadBrief(s: Selection) {
  const { layout, finish, total, floorCost } = details(s);
  const text = `${project.title.toUpperCase()} RESIDENCES\n${project.district}, Dubai\n\nBUYER SELECTION BRIEF\n${layout.title} | ${layout.bedrooms} bedroom | ${layout.area.toLocaleString("en-US")} sq ft\nLevel ${s.floor} of ${project.levels}\nFinish: ${finish.title} — ${finish.materials}\n\nBase residence: ${aed(layout.price)}\nFloor premium: ${aed(floorCost)}\nFinish premium: ${aed(finish.premium)}\nIndicative total: ${aed(total)}\n\nReopen this selection: ${selectionUrl(s)}\n\nIllustrative off-plan concept only. This is not a reservation or an offer for sale. Prices exclude fees. All plans, specifications and dates require developer confirmation.`;
  const href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = href;
  a.download = `${project.title.toLowerCase()}-residence-brief.txt`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1500);
}
