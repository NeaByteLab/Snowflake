/**
 * Decomposed parts of a snowflake.
 * @description Holds extracted fields from a snowflake ID.
 */
export interface SnowflakeComponents {
  /** Original snowflake ID string */
  id: string
  /** Millisecond timestamp relative to epoch */
  timestamp: number
  /** Absolute epoch-adjusted timestamp in milliseconds */
  absoluteTime: number
  /** Machine identifier from ID bits */
  machineId: number
  /** Sequence counter within same millisecond */
  sequence: number
}

/**
 * Configuration for snowflake generator.
 * @description Defines machine ID and epoch offset.
 */
export interface SnowflakeOptions {
  /** Unique machine identifier 0-1023 */
  machineId: number
  /** Custom epoch start in milliseconds */
  epochOffset: number
}
