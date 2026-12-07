export function contractEnum<T extends string>() {
  return <const U extends readonly [T, ...T[]]>(
    values: [T] extends [U[number]] ? ([U[number]] extends [T] ? U : never) : never,
  ): U => values;
}
