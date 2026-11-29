#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d69bc05e294c5425a8292e70221e0c028bcf40f20e70fd455bb45f4dc675dac3/contract';
import endContract from '../../snapshots/d69bc05e294c5425a8292e70221e0c028bcf40f20e70fd455bb45f4dc675dac3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Company',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('industry', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MacroProfile',
        columns: [
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('economic', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('environmental', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('legal', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('political', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('social', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('technological', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MesoProfile',
        columns: [
          col('buyerPower', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('newEntrantsThreat', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('rivalry', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('substitutesThreat', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('supplierPower', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MicroProfile',
        columns: [
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('people', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('physicalEvidence', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('place', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('price', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('process', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('product', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('promotion', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MacroProfile',
        constraint: 'MacroProfile_companyId_key',
        columns: ['companyId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MesoProfile',
        constraint: 'MesoProfile_companyId_key',
        columns: ['companyId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MicroProfile',
        constraint: 'MicroProfile_companyId_key',
        columns: ['companyId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MacroProfile',
        foreignKey: {
          name: 'MacroProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MesoProfile',
        foreignKey: {
          name: 'MesoProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MicroProfile',
        foreignKey: {
          name: 'MicroProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
