import { assertEquals, assertThrows } from '@std/assert'
import Snowflake from '@neabyte/snowflake'

const epoch = Snowflake.getDecadeEpoch()

Deno.test('constructor validates machineId range', () => {
  assertThrows(() => new Snowflake({ machineId: -1, epochOffset: epoch }), RangeError)
  assertThrows(() => new Snowflake({ machineId: 1024, epochOffset: epoch }), RangeError)
})

Deno.test('constructor validates epochOffset finite', () => {
  assertThrows(() => new Snowflake({ machineId: 1, epochOffset: NaN }), RangeError)
  assertThrows(() => new Snowflake({ machineId: 1, epochOffset: Infinity }), RangeError)
})

Deno.test('constructor validates epochOffset non-negative', () => {
  assertThrows(() => new Snowflake({ machineId: 1, epochOffset: -1 }), RangeError)
})

Deno.test('constructor validates epochOffset not in future', () => {
  assertThrows(
    () => new Snowflake({ machineId: 1, epochOffset: Date.now() + 10000 }),
    RangeError
  )
})

Deno.test('generate returns unique IDs', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: epoch })
  const ids = new Set<string>()
  for (let i = 0; i < 10000; i++) {
    ids.add(sf.generate())
  }
  assertEquals(ids.size, 10000)
})

Deno.test('generate returns string decimal ID', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: epoch })
  const id = sf.generate()
  assertEquals(typeof id, 'string')
  assertEquals(/^\d+$/.test(id), true)
})

Deno.test('decompose extracts components correctly', () => {
  const sf = new Snowflake({ machineId: 99, epochOffset: epoch })
  const id = sf.generate()
  const components = Snowflake.decompose(id, epoch)
  assertEquals(components.id, id)
  assertEquals(components.machineId, 99)
  assertEquals(components.sequence, 0)
  assertEquals(typeof components.timestamp, 'number')
  assertEquals(typeof components.absoluteTime, 'number')
})

Deno.test('decompose round-trip with bigint input', () => {
  const sf = new Snowflake({ machineId: 77, epochOffset: epoch })
  const idString = sf.generate()
  const idBigInt = BigInt(idString)
  const fromString = Snowflake.decompose(idString, epoch)
  const fromBigInt = Snowflake.decompose(idBigInt, epoch)
  assertEquals(fromString.timestamp, fromBigInt.timestamp)
  assertEquals(fromString.machineId, fromBigInt.machineId)
  assertEquals(fromString.sequence, fromBigInt.sequence)
})

Deno.test('getDecadeEpoch returns start of decade', () => {
  const result = Snowflake.getDecadeEpoch(new Date('2026-06-06'))
  assertEquals(result, new Date('2020-01-01T00:00:00.000Z').getTime())
})

Deno.test('multiple instances with same machineId collide in same ms', () => {
  const sfA = new Snowflake({ machineId: 5, epochOffset: epoch })
  const sfB = new Snowflake({ machineId: 5, epochOffset: epoch })
  const idsA: string[] = []
  const idsB: string[] = []
  for (let i = 0; i < 500; i++) {
    idsA.push(sfA.generate())
    idsB.push(sfB.generate())
  }
  const overlap = idsA.filter((id) => idsB.includes(id))
  assertEquals(overlap.length > 0, true)
})

Deno.test('different machineIds produce different IDs', () => {
  const sf1 = new Snowflake({ machineId: 1, epochOffset: epoch })
  const sf2 = new Snowflake({ machineId: 2, epochOffset: epoch })
  const id1 = sf1.generate()
  const id2 = sf2.generate()
  assertEquals(id1 === id2, false)
})

Deno.test('getCenturyEpoch returns start of century', () => {
  const result = Snowflake.getCenturyEpoch(new Date('2026-06-06'))
  assertEquals(result, new Date('2000-01-01T00:00:00.000Z').getTime())
})

Deno.test('decompose uses default epochOffset of 0', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: 0 })
  const id = sf.generate()
  const components = Snowflake.decompose(id)
  assertEquals(components.absoluteTime, components.timestamp)
})

Deno.test('boundary machineId 0 is valid', () => {
  const sf = new Snowflake({ machineId: 0, epochOffset: epoch })
  assertEquals(typeof sf.generate(), 'string')
})

Deno.test('boundary machineId 1023 is valid', () => {
  const sf = new Snowflake({ machineId: 1023, epochOffset: epoch })
  assertEquals(typeof sf.generate(), 'string')
})

Deno.test('boundary epochOffset 0 is valid', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: 0 })
  assertEquals(typeof sf.generate(), 'string')
})

Deno.test('boundary epochOffset equals Date.now is valid', () => {
  const now = Date.now()
  const sf = new Snowflake({ machineId: 1, epochOffset: now })
  assertEquals(typeof sf.generate(), 'string')
})

Deno.test('sequence increments within same millisecond', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: epoch })
  const id1 = sf.generate()
  const id2 = sf.generate()
  const comp1 = Snowflake.decompose(id1, epoch)
  const comp2 = Snowflake.decompose(id2, epoch)
  if (comp1.timestamp === comp2.timestamp) {
    assertEquals(comp2.sequence, comp1.sequence + 1)
  }
})

Deno.test('absoluteTime equals timestamp plus epochOffset', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: epoch })
  const id = sf.generate()
  const components = Snowflake.decompose(id, epoch)
  assertEquals(components.absoluteTime, components.timestamp + epoch)
})

Deno.test('ID length is consistent', () => {
  const sf = new Snowflake({ machineId: 1, epochOffset: epoch })
  const lengths = new Set<number>()
  for (let i = 0; i < 1000; i++) {
    lengths.add(sf.generate().length)
  }
  assertEquals(lengths.size, 1)
})
