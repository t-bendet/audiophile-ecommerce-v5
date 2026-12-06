import {
  CONFIG_SLOTS,
  SLOT_IMAGE,
  type ConfigDTO,
  type ConfigSlot,
  type ProductDTO,
} from "@repo/domain";

const SLOT_PRESENTATION = {
  featuredProductId: {
    label: "Featured",
    hint: "The hero at the top of the home page.",
  },
  showCaseCoverId: {
    label: "Showcase cover",
    hint: "The large orange showcase card.",
  },
  showCaseWideId: {
    label: "Showcase wide",
    hint: "The full-width showcase band.",
  },
  showCaseGridId: {
    label: "Showcase grid",
    hint: "The half-width showcase card.",
  },
} satisfies Record<ConfigSlot, { label: string; hint: string }>;

export const HOMEPAGE_SLOTS = CONFIG_SLOTS.map((key) => ({
  key,
  ...SLOT_PRESENTATION[key],
}));

export type HomepageSlot = (typeof HOMEPAGE_SLOTS)[number];
export type SlotKey = ConfigSlot;
export type SlotIds = Pick<ConfigDTO, SlotKey>;

export const toSlotIds = (config: ConfigDTO): SlotIds =>
  Object.fromEntries(CONFIG_SLOTS.map((key) => [key, config[key]])) as SlotIds;

export type SlotOption = {
  id: string;
  name: string;
  /** Chosen in another slot: shown, but not selectable here. */
  disabled: boolean;
};

/**
 * What a slot's select offers: only the products carrying the image the slot
 * renders, with a product already chosen in another slot disabled, so the
 * server never has to refuse a choice the page offered.
 */
export const slotOptions = (
  products: readonly ProductDTO[],
  slot: SlotKey,
  chosen: SlotIds,
): SlotOption[] => {
  const image = SLOT_IMAGE[slot];
  const elsewhere = new Set(
    HOMEPAGE_SLOTS.filter((entry) => entry.key !== slot).map(
      (entry) => chosen[entry.key],
    ),
  );
  return products
    .filter((product) => product.images[image] !== null)
    .map((product) => ({
      id: product.id,
      name: product.name,
      disabled: elsewhere.has(product.id),
    }));
};

export const isSlotsChanged = (current: SlotIds, saved: SlotIds) =>
  HOMEPAGE_SLOTS.some(({ key }) => current[key] !== saved[key]);
