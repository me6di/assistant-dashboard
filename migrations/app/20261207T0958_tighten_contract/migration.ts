#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/79d91a00c4bcfdf2ea447ac548f7fac03fa20dff3f0c7a0a0ee5a0f29b52c8d1/contract';
import endContract from '../../snapshots/79d91a00c4bcfdf2ea447ac548f7fac03fa20dff3f0c7a0a0ee5a0f29b52c8d1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7a538abb36280325bc97e44543f5348b783fb3396f10a4778fb459ea1c04cb1c/contract';
import startContract from '../../snapshots/7a538abb36280325bc97e44543f5348b783fb3396f10a4778fb459ea1c04cb1c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, rawSql, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'MacroProfile',
        constraint: 'MacroProfile_companyId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'MesoProfile',
        constraint: 'MesoProfile_companyId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'MicroProfile',
        constraint: 'MicroProfile_companyId_fkey',
        kind: 'foreignKey',
      }),
      // PostgreSQL rejects a subquery inside ALTER COLUMN ... USING. The same
      // conversion runs in this helper, which the USING expression only calls.
      rawSql({
        id: 'function.survey_question_options_to_text.create',
        label: 'Create helper survey_question_options_to_text',
        operationClass: 'additive',
        target: {
          id: 'postgres',
          details: {
            schema: 'public',
            // Erased at runtime. "function" is not an OperationClass; the stored op stays "function".
            objectType: 'function' as 'dependency',
            name: 'survey_question_options_to_text',
          },
        },
        precheck: [],
        execute: [
          {
            description: 'create survey_question_options_to_text',
            sql: `CREATE OR REPLACE FUNCTION "public"."survey_question_options_to_text"(value jsonb)
RETURNS text[]
LANGUAGE sql
IMMUTABLE
AS $fn$
  SELECT CASE jsonb_typeof(value)
    WHEN 'array' THEN CASE
      WHEN EXISTS (
        SELECT 1
        FROM jsonb_array_elements(value) AS element
        WHERE jsonb_typeof(element) <> 'string'
      ) THEN '{}'::text[]
      ELSE ARRAY(SELECT jsonb_array_elements_text(value))
    END
    ELSE '{}'::text[]
  END
$fn$`,
          },
        ],
        postcheck: [
          {
            description: 'verify survey_question_options_to_text exists',
            sql: `SELECT EXISTS (
  SELECT 1
  FROM pg_proc AS p
  INNER JOIN pg_namespace AS n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'survey_question_options_to_text'
) AS "result"`,
            expectation: {
              expects: 'present',
              object: 'function "survey_question_options_to_text"',
            },
          },
        ],
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'SurveyQuestion',
        column: 'options',
        type: 'text[]',
        using: sql`"public"."survey_question_options_to_text"("options")`,
      }),
      rawSql({
        id: 'function.survey_question_options_to_text.drop',
        label: 'Drop helper survey_question_options_to_text',
        operationClass: 'widening',
        target: {
          id: 'postgres',
          details: {
            schema: 'public',
            // Erased at runtime. "function" is not an OperationClass; the stored op stays "function".
            objectType: 'function' as 'dependency',
            name: 'survey_question_options_to_text',
          },
        },
        precheck: [],
        execute: [
          {
            description: 'drop survey_question_options_to_text',
            sql: 'DROP FUNCTION "public"."survey_question_options_to_text"(jsonb)',
          },
        ],
        postcheck: [
          {
            description: 'verify survey_question_options_to_text is gone',
            sql: `SELECT NOT EXISTS (
  SELECT 1
  FROM pg_proc AS p
  INNER JOIN pg_namespace AS n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'survey_question_options_to_text'
) AS "result"`,
            expectation: {
              expects: 'absent',
              object: 'function "survey_question_options_to_text"',
            },
          },
        ],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'SurveyQuestion',
        constraint: 'SurveyQuestion_options_elem_not_null_cd282aaa',
        expression: sql`array_position("options", NULL) IS NULL`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'SurveyQuestion',
        constraint: 'SurveyQuestion_surveyId_order_key',
        columns: ['surveyId', 'order'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Campaign',
        index: 'Campaign_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Company',
        index: 'Company_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Company',
        index: 'Company_singleton_b1b018ae',
        expression: sql`(true)`,
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'Goal',
        index: 'Goal_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MarketingGoal',
        index: 'MarketingGoal_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Survey',
        index: 'Survey_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MacroProfile',
        foreignKey: {
          name: 'MacroProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MesoProfile',
        foreignKey: {
          name: 'MesoProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MicroProfile',
        foreignKey: {
          name: 'MicroProfile_companyId_fkey',
          columns: ['companyId'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
