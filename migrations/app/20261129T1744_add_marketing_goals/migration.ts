#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/27a483495e9e913f9b034d222961c61e70044dd290c9d1eceaba6d68a324cad9/contract';
import endContract from '../../snapshots/27a483495e9e913f9b034d222961c61e70044dd290c9d1eceaba6d68a324cad9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d69bc05e294c5425a8292e70221e0c028bcf40f20e70fd455bb45f4dc675dac3/contract';
import startContract from '../../snapshots/d69bc05e294c5425a8292e70221e0c028bcf40f20e70fd455bb45f4dc675dac3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'MarketingGoal',
        columns: [
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('deadline', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('metric', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('target', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MarketingGoal',
        index: 'MarketingGoal_companyId_idx_33acc5ed',
        columns: ['companyId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MarketingGoal',
        foreignKey: {
          name: 'MarketingGoal_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
