#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/30efc376d8e2e2ab963ffa2b1155d0cb524a72cfaea8e286c188673b9c693e13/contract';
import endContract from '../../snapshots/30efc376d8e2e2ab963ffa2b1155d0cb524a72cfaea8e286c188673b9c693e13/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/fa3e509014d07508ebaedabdd3f1ec9387a18193dcc4e4212063404ad54cf943/contract';
import startContract from '../../snapshots/fa3e509014d07508ebaedabdd3f1ec9387a18193dcc4e4212063404ad54cf943/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'FeasibilityStudy',
        columns: [
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expectedMonthlyUnits', 'int4', {
            notNull: true,
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('fixedCosts', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('initialInvestment', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('sellingPricePerUnit', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('variableCostPerUnit', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Campaign',
        column: col('actualRevenue', 'numeric(14,2)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Campaign',
        column: col('actualSpend', 'numeric(14,2)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Campaign',
        column: col('conversionsCount', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Campaign',
        column: col('leadsCount', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'FeasibilityStudy',
        index: 'FeasibilityStudy_companyId_idx_33acc5ed',
        columns: ['companyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'FeasibilityStudy',
        index: 'FeasibilityStudy_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'FeasibilityStudy',
        foreignKey: {
          name: 'FeasibilityStudy_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
