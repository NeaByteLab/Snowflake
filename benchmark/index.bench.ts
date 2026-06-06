import Snowflake from '@neabyte/snowflake'

const epoch = Snowflake.getDecadeEpoch()
const snow = new Snowflake({ machineId: 1, epochOffset: epoch })
const idString = snow.generate()
const idBigInt = BigInt(idString)

Deno.bench('generate single ID', { group: 'generate', baseline: true }, () => {
  snow.generate()
})

Deno.bench('generate 100 IDs', { group: 'generate' }, () => {
  for (let i = 0; i < 100; i++) {
    snow.generate()
  }
})

Deno.bench('generate 1000 IDs', { group: 'generate' }, () => {
  for (let i = 0; i < 1000; i++) {
    snow.generate()
  }
})

Deno.bench('generate 10000 IDs', { group: 'generate' }, () => {
  for (let i = 0; i < 10000; i++) {
    snow.generate()
  }
})

Deno.bench('decompose string ID', { group: 'decompose', baseline: true }, () => {
  Snowflake.decompose(idString, epoch)
})

Deno.bench('decompose bigint ID', { group: 'decompose' }, () => {
  Snowflake.decompose(idBigInt, epoch)
})

Deno.bench('decompose default epochOffset', { group: 'decompose' }, () => {
  Snowflake.decompose(idString)
})
