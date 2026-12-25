export type TempoPoint = {
  tick: number
  microsecondsPerBeat: number
}

export type TempoMap = {
  toSeconds(tick: number): number
  tickAtSeconds(seconds: number): number
}

const DEFAULT_MICROSECONDS_PER_BEAT = 500000 // 120 BPM

type Segment = {
  startTick: number
  startSeconds: number
  microsecondsPerBeat: number
}

/**
 * Converts ticks to seconds (and back) through the song tempo map.
 *
 * The arithmetic order matters: tick / timebase * (microsecondsPerBeat / 1e6)
 * is the expression the official converter uses, and it decides the last digit
 * of the printed music_long (174.59654435 for the reference file).
 */
export function createTempoMap(
  points: readonly TempoPoint[],
  timebase: number,
): TempoMap {
  const sorted = [...points]
    .filter(
      (point) => Number.isFinite(point.tick) && point.microsecondsPerBeat > 0,
    )
    .sort((a, b) => a.tick - b.tick)

  const segments: Segment[] = []
  let prevTick = 0
  let prevSeconds = 0
  let microsecondsPerBeat = DEFAULT_MICROSECONDS_PER_BEAT

  const secondsOf = (ticks: number, usPerBeat: number) =>
    (ticks / timebase) * (usPerBeat / 1e6)

  for (const point of sorted) {
    if (point.tick > prevTick) {
      segments.push({
        startTick: prevTick,
        startSeconds: prevSeconds,
        microsecondsPerBeat,
      })
      prevSeconds += secondsOf(point.tick - prevTick, microsecondsPerBeat)
      prevTick = point.tick
    }
    microsecondsPerBeat = point.microsecondsPerBeat
  }

  segments.push({
    startTick: prevTick,
    startSeconds: prevSeconds,
    microsecondsPerBeat,
  })

  const segmentAtTick = (tick: number) => {
    let found = segments[0]
    for (const segment of segments) {
      if (segment.startTick <= tick) {
        found = segment
      } else {
        break
      }
    }
    return found
  }

  const segmentAtSeconds = (seconds: number) => {
    let found = segments[0]
    for (const segment of segments) {
      if (segment.startSeconds <= seconds) {
        found = segment
      } else {
        break
      }
    }
    return found
  }

  return {
    toSeconds(tick: number) {
      const segment = segmentAtTick(tick)
      return (
        segment.startSeconds +
        secondsOf(tick - segment.startTick, segment.microsecondsPerBeat)
      )
    },
    tickAtSeconds(seconds: number) {
      const segment = segmentAtSeconds(seconds)
      return (
        segment.startTick +
        ((seconds - segment.startSeconds) /
          (segment.microsecondsPerBeat / 1e6)) *
          timebase
      )
    },
  }
}
