# Domain guide

Read this guide when changing shared schemas or types, naming domain concepts, or making design decisions. This repo has one domain context: [GLOSSARY.md](../../GLOSSARY.md) and [docs/adr](../adr/).

## Vocabulary and decisions

Read the glossary entries relevant to your task and use their terms in code, tests, issues, and proposals. Before changing behavior governed by a decision, read its ADR:

| Change                                                                                | Decision                                                                                                                                                |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ownership checks and their HTTP response                                              | [0001: ownership failures return 403](../adr/0001-ownership-failures-return-403.md)                                                                     |
| List sorting and field selection validation                                           | [0002: reject unknown sort and fields values](../adr/0002-unknown-sort-and-fields-values-are-rejected.md)                                               |
| List field selection and the DTO it returns                                           | [0009: field selection never drops a required member](../adr/0009-field-selection-never-drops-a-required-member.md)                                     |
| List pagination defaults                                                              | [0003: one default page size](../adr/0003-one-default-page-size-for-every-list.md)                                                                      |
| MongoDB topology or version                                                           | [0004: local replica set](../adr/0004-local-mongodb-is-a-docker-replica-set-on-8-2.md)                                                                  |
| Hosting boundaries                                                                    | [0005: Cloudflare deployment](../adr/0005-audiophile-runs-on-cloudflare-under-t-bendet-com.md)                                                          |
| Client feedback for server validation                                                 | [0006: errors belong to the form](../adr/0006-server-validation-errors-belong-to-the-form.md)                                                           |
| Catalogue sync or runtime catalogue edits                                             | [0007: the database owns the catalogue](../adr/0007-the-database-owns-the-catalogue-after-first-publish.md)                                             |
| Client route guards and a role mismatch                                               | [0008: a route the role cannot reach is not found](../adr/0008-a-route-the-role-cannot-reach-is-not-found.md)                                           |
| Deleting a user or a product                                                          | [0010: nothing an order references is hard-deleted](../adr/0010-nothing-an-order-references-is-hard-deleted.md)                                         |
| Sending email or testing what was sent                                                | [0011: email leaves through one transport that NODE_ENV selects](../adr/0011-email-leaves-through-one-transport-that-node-env-selects.md)               |
| Password reset tokens, the reset link, or the sessions a password write ends          | [0012: a password reset link works once and is stored only as its hash](../adr/0012-a-password-reset-link-works-once-and-is-stored-only-as-its-hash.md) |
| Storefront loaders, the navigation pending state, or the account menu's loading state | [0013: a storefront navigation keeps the old page under a progress bar](../adr/0013-a-storefront-navigation-keeps-the-old-page-under-a-progress-bar.md) |
| A dialog, its placement, or the nav offset                                            | [0014: every dialog is one Radix primitive with a placement](../adr/0014-every-dialog-is-one-radix-primitive-with-a-placement.md)                       |
| Order status history, event actors, or shipment tracking                              | [0015: order status events are embedded in orders](../adr/0015-order-status-events-are-embedded-in-orders.md)                                           |

Surface a conflict with an existing decision explicitly. For a new settled term or decision, use the `mattpocock-skills:domain-modeling` skill; it owns glossary and ADR formats. Proposals remain proposals until a decision is made.

## Shared package conventions

`packages/domain` is the source of shared Zod schemas, DTOs, types, and error codes. Expose public additions through [src/index.ts](../../packages/domain/src/index.ts); consumers import from `@repo/domain`. Use `.strict()` on input object schemas to reject unknown fields. Several schemas are pinned to generated Prisma types (`satisfies z.ZodType<ImageVariant>` in [src/image.ts](../../packages/domain/src/image.ts), the `Prisma.ProductSelect` aliases), so a schema change may need `pnpm db:generate` first. Server request wiring is defined in the [server guide](../../apps/server/README.md).

| Name                           | Purpose                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `*CreateInput`, `*UpdateInput` | Write operations                                                               |
| `*DTO`                         | Read responses                                                                 |
| `*WhereInput`                  | Filter parameters                                                              |
| `*Select`                      | Field selection                                                                |
| `ExtendedQueryParams`          | Pagination and sorting                                                         |
| `*QueryParams`                 | One entity's list query: `ExtendedQueryParams<{ filters }>`                    |
| `*Schema`                      | Zod schema paired with its inferred type: `ProductDTOSchema` / `ProductDTO`    |
| `*Response`, `*ResponseSchema` | Response envelopes the client validates against: `ProductGetAllResponseSchema` |
| `*Params`, `*ParamsSchema`     | Route params: `RemoveFromCartParamsSchema`                                     |

Every `*DTO` member is required and the schema is `.strict()`, so a list answers `fields=` with the full DTO: the value is validated against the entity's `*_QUERY_FIELDS` whitelist and treated as a lower bound ([ADR 0009](../adr/0009-field-selection-never-drops-a-required-member.md)). A member that may be left out of a response needs its own decision before it can be optional here.

Use the package's existing schema/type pairs as examples rather than introducing parallel definitions in client and server. Run the domain tests and type-check affected consumers when a shared contract changes; see [verification](verification.md).

Homepage slot keys and required product images are shared through `CONFIG_SLOTS` and `SLOT_IMAGE` in the config domain. The admin client and server use that contract.

The self-user response adds `soleActiveAdmin` to the shared user DTO; self-deactivation accepts a password body.
