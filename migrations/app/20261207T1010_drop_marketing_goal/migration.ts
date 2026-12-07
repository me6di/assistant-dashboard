#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/79d91a00c4bcfdf2ea447ac548f7fac03fa20dff3f0c7a0a0ee5a0f29b52c8d1/contract';
import startContract from '../../snapshots/79d91a00c4bcfdf2ea447ac548f7fac03fa20dff3f0c7a0a0ee5a0f29b52c8d1/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fa3e509014d07508ebaedabdd3f1ec9387a18193dcc4e4212063404ad54cf943/contract';
import endContract from '../../snapshots/fa3e509014d07508ebaedabdd3f1ec9387a18193dcc4e4212063404ad54cf943/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropTable({ schema: 'public', table: 'MarketingGoal' })];
  }
}

MigrationCLI.run(import.meta.url, M);
