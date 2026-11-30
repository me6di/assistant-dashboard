#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/13766b7b1478f4e09369e4ad396947e5a2b596b00ae69015c88f582fbed221c6/contract';
import endContract from '../../snapshots/13766b7b1478f4e09369e4ad396947e5a2b596b00ae69015c88f582fbed221c6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/27a483495e9e913f9b034d222961c61e70044dd290c9d1eceaba6d68a324cad9/contract';
import startContract from '../../snapshots/27a483495e9e913f9b034d222961c61e70044dd290c9d1eceaba6d68a324cad9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Campaign',
        columns: [
          col('budget', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('endDate', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('promotionalTools', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('startDate', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('targetAudience', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Campaign_promotionalTools_elem_not_null_36e154d3',
            sql`array_position("promotionalTools", NULL) IS NULL`,
          ),
          checkExpression(
            'Campaign_status_check_f4aa1f83',
            sql`"status" IN ('DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Campaign',
        index: 'Campaign_companyId_idx_33acc5ed',
        columns: ['companyId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Campaign',
        foreignKey: {
          name: 'Campaign_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
