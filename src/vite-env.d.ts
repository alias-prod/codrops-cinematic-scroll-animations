/// <reference types="vite/client" />

declare module "virtual:residence-catalog" {
  const catalog: {
    project: {
      title: string;
      district: string;
      introduction: string;
      levels: number;
      floorPremium: number;
      handover: string;
      exterior: string;
      interior: string;
      terrace: string;
    };
    layouts: {
      slug: string;
      title: string;
      bedrooms: number;
      area: number;
      price: number;
      description: string;
    }[];
    finishes: {
      slug: string;
      title: string;
      materials: string;
      premium: number;
      swatch: string;
    }[];
  };
  export default catalog;
}
