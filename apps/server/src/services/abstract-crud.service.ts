import { AppError, ErrorCode, type baseQueryParams } from "@repo/domain";
import { isRecordNotFoundError } from "../utils/prisma-errors.js";
import { buildMeta, parsePagination, type Pagination } from "../utils/query.js";

export abstract class AbstractCrudService<
  Entity,
  CreateInput,
  UpdateInput,
  DTO,
  Query extends baseQueryParams = baseQueryParams,
> {
  protected abstract toDTO(entity: Entity): DTO;

  protected abstract persistFindMany(
    params: Pagination & Query,
  ): Promise<{ data: Entity[]; total: number }>;

  protected abstract persistFindById(id: string): Promise<Entity | null>;
  protected abstract persistCreate(data: CreateInput): Promise<Entity>;
  protected abstract persistUpdate(
    id: string,
    data: UpdateInput,
  ): Promise<Entity | null>;
  protected abstract persistDelete(id: string): Promise<boolean>;

  // ***** Public CRUD Methods *****

  async getAll(query: Query) {
    const pagination = parsePagination(query);

    const { data, total } = await this.persistFindMany({
      ...query,
      ...pagination,
    });

    return {
      data: data.map((e) => this.toDTO(e)),
      meta: buildMeta({ ...pagination, total }),
    };
  }

  async get(id: string) {
    const entity = await this.persistFindById(id);
    if (!entity)
      throw new AppError("No document found with that ID", ErrorCode.NOT_FOUND);
    return this.toDTO(entity);
  }

  async create(input: CreateInput) {
    const entity = await this.persistCreate(input);
    return this.toDTO(entity);
  }

  async update(id: string, input: UpdateInput) {
    const validatedInput = this.filterUpdateInput
      ? this.filterUpdateInput(input)
      : input;

    const entity = await this.persistUpdate(id, validatedInput);
    if (!entity)
      throw new AppError("No document found with that ID", ErrorCode.NOT_FOUND);
    return this.toDTO(entity);
  }

  async delete(id: string) {
    const existed = await this.persistDelete(id);
    if (!existed)
      throw new AppError("No document found with that ID", ErrorCode.NOT_FOUND);
  }

  // ** Optional Hooks **

  protected filterUpdateInput?(input: UpdateInput): UpdateInput;

  // ** Helper Methods **

  protected async nullOnMissingRecord<T>(
    write: () => Promise<T>,
  ): Promise<T | null> {
    try {
      return await write();
    } catch (e) {
      if (isRecordNotFoundError(e)) return null;
      throw e;
    }
  }

  protected async falseOnMissingRecord(
    write: () => Promise<unknown>,
  ): Promise<boolean> {
    try {
      await write();
      return true;
    } catch (e) {
      if (isRecordNotFoundError(e)) return false;
      throw e;
    }
  }

  protected pickFieldsByAllowed<T extends Record<string, unknown>>(
    obj: T,
    fields: (keyof T)[],
  ): Partial<T> {
    return fields.reduce((acc, field) => {
      if (field in obj) {
        acc[field] = obj[field];
      }
      return acc;
    }, {} as Partial<T>);
  }
}
