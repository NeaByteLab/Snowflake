import type * as Types from '@app/types.ts'

/**
 * Distributed unique ID generator.
 * @description Generates 64-bit snowflake IDs from timestamp bits.
 */
export default class Snowflake {
  /** Custom epoch start in milliseconds */
  private epochOffset: number
  /** Last generation timestamp for sequencing */
  private lastTimestamp: number
  /** Unique machine identifier 0-1023 */
  private machineId: number
  /** Incrementing counter within same millisecond */
  private sequence: number

  /**
   * Create a snowflake generator.
   * @description Validates options and initializes generator state.
   * @param options - Generator configuration
   * @throws RangeError if machineId or epochOffset invalid
   */
  constructor(options: Types.SnowflakeOptions) {
    if (options.machineId < 0 || options.machineId > 1023) {
      throw new RangeError('machineId must be between 0 and 1023')
    }
    if (!Number.isFinite(options.epochOffset)) {
      throw new RangeError('epochOffset must be a finite number')
    }
    if (options.epochOffset < 0) {
      throw new RangeError('epochOffset must not be negative')
    }
    if (options.epochOffset > Date.now()) {
      throw new RangeError('epochOffset must not be in the future')
    }
    this.epochOffset = options.epochOffset
    this.machineId = options.machineId
    this.lastTimestamp = 0
    this.sequence = 0
  }

  /**
   * Extract components from snowflake ID.
   * @description Parses 64-bit binary into timestamp, machine, sequence.
   * @param snowflakeId - Snowflake ID as string or bigint
   * @param epochOffset - Epoch offset for absolute time calculation
   * @returns Decomposed snowflake component fields
   */
  static decompose(
    snowflakeId: string | bigint,
    epochOffset: number = 0
  ): Types.SnowflakeComponents {
    const idString = typeof snowflakeId === 'bigint' ? snowflakeId.toString() : snowflakeId
    const binary = BigInt(idString).toString(2).padStart(64, '0')
    const timestamp = parseInt(binary.slice(0, 42), 2)
    const machineId = parseInt(binary.slice(42, 52), 2)
    const sequence = parseInt(binary.slice(52, 64), 2)
    return {
      id: idString,
      timestamp,
      absoluteTime: timestamp + epochOffset,
      machineId,
      sequence
    }
  }

  /** Generate a unique snowflake ID */
  generate(): string {
    const time = Date.now()
    const timestampValue = time - this.epochOffset
    if (this.lastTimestamp === time) {
      this.sequence++
      if (this.sequence > 4095) {
        this.sequence = 0
        while (Date.now() === time) {
          /* wait */
        }
      }
    } else {
      this.sequence = 0
    }
    this.lastTimestamp = time
    const timestampBits = timestampValue.toString(2)
    const machineIdBits = this.machineId.toString(2).padStart(10, '0')
    const sequenceBits = this.sequence.toString(2).padStart(12, '0')
    return BigInt(`0b${timestampBits + machineIdBits + sequenceBits}`).toString(10)
  }

  /**
   * Get century start epoch timestamp.
   * @description Returns UTC millisecond timestamp for century start.
   * @param date - Reference date for century calculation
   * @returns Millisecond timestamp of century start
   */
  static getCenturyEpoch(date: Date = new Date()): number {
    const century = Math.floor(date.getUTCFullYear() / 100) * 100
    return new Date(`${century}-01-01T00:00:00.000Z`).getTime()
  }

  /**
   * Get decade start epoch timestamp.
   * @description Returns UTC millisecond timestamp for decade start.
   * @param date - Reference date for decade calculation
   * @returns Millisecond timestamp of decade start
   */
  static getDecadeEpoch(date: Date = new Date()): number {
    const decade = Math.floor(date.getUTCFullYear() / 10) * 10
    return new Date(`${decade}-01-01T00:00:00.000Z`).getTime()
  }
}

export type * from '@app/types.ts'
