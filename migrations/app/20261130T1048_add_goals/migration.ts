#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/13766b7b1478f4e09369e4ad396947e5a2b596b00ae69015c88f582fbed221c6/contract';
import startContract from '../../snapshots/13766b7b1478f4e09369e4ad396947e5a2b596b00ae69015c88f582fbed221c6/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e7f58943c8df5ef0a75280bbc9a52c184d62cf2a442fa086535804de5ce42297/contract';
import endContract from '../../snapshots/e7f58943c8df5ef0a75280bbc9a52c184d62cf2a442fa086535804de5ce42297/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Goal',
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
          col('smartGoal', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('targetValue', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Goal',
        index: 'Goal_companyId_idx_33acc5ed',
        columns: ['companyId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Goal',
        foreignKey: {
          name: 'Goal_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
