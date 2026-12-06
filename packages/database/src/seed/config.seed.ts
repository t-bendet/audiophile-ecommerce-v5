import { prisma, Prisma } from "../index.js";

export type ProductCreateWithoutCategoryInput =
  Prisma.ProductCreateWithoutCategoryInput;

export type ProductCreateResult = Prisma.Result<
  typeof prisma.product,
  ProductCreateWithoutCategoryInput,
  "create"
>;
export const CATALOGUE_CONFIG_NAME = "productsConfig";

const CONFIG_SLOTS = {
  featuredProductId: "xx99-mark-two-headphones",
  showCaseCoverId: "zx9-speaker",
  showCaseWideId: "zx7-speaker",
  showCaseGridId: "yx1-wireless-earphones",
} as const;

export const resolveConfigSlots = (productIds: ReadonlyMap<string, string>) =>
  Object.fromEntries(
    Object.entries(CONFIG_SLOTS).map(([slot, slug]) => {
      const id = productIds.get(slug);
      if (!id) throw new Error(`Config slot ${slot} wants a missing ${slug}`);
      return [slot, id];
    }),
  ) as Record<keyof typeof CONFIG_SLOTS, string>;

const seedConfigs = async (createdProducts: ProductCreateResult[]) => {
  console.log(`Start seeding configs...`);

  const productsBySlug = new Map(
    createdProducts.map(({ slug, id }) => [slug, id]),
  );

  const config = await prisma.config.create({
    data: {
      ...resolveConfigSlots(productsBySlug),
      name: CATALOGUE_CONFIG_NAME,
    },
  });

  console.log(`Created config with id: ${config.id}`);

  console.log(`Finished seeding configs.`);
  return config;
};

export default seedConfigs;
