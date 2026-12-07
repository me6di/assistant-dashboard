#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7a538abb36280325bc97e44543f5348b783fb3396f10a4778fb459ea1c04cb1c/contract';
import endContract from '../../snapshots/7a538abb36280325bc97e44543f5348b783fb3396f10a4778fb459ea1c04cb1c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e7f58943c8df5ef0a75280bbc9a52c184d62cf2a442fa086535804de5ce42297/contract';
import startContract from '../../snapshots/e7f58943c8df5ef0a75280bbc9a52c184d62cf2a442fa086535804de5ce42297/contract.json' with { type: 'json' };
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
        table: 'Survey',
        columns: [
          col('companyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Survey_status_check_ee520df2', sql`"status" IN ('ACTIVE', 'INACTIVE')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'SurveyQuestion',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('options', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('order', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('prompt', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('surveyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'SurveyQuestion_type_check_d6af7c3b',
            sql`"type" IN ('TEXT', 'MULTIPLE_CHOICE', 'LIKERT', 'SEMANTIC_DIFFERENTIAL')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'SurveyResponse',
        columns: [
          col('answers', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('surveyId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Survey',
        index: 'Survey_companyId_idx_33acc5ed',
        columns: ['companyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SurveyQuestion',
        index: 'SurveyQuestion_surveyId_idx_8e7b71d5',
        columns: ['surveyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SurveyResponse',
        index: 'SurveyResponse_surveyId_idx_8e7b71d5',
        columns: ['surveyId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Survey',
        foreignKey: {
          name: 'Survey_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SurveyQuestion',
        foreignKey: {
          name: 'SurveyQuestion_surveyId_fkey',
          columns: ['surveyId'],
          references: { schema: 'public', table: 'Survey', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SurveyResponse',
        foreignKey: {
          name: 'SurveyResponse_surveyId_fkey',
          columns: ['surveyId'],
          references: { schema: 'public', table: 'Survey', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
