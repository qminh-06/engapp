export function splitIntoChunks(segments, minSec = 60, maxSec = 180) {
  const chunks = [];
  let current = [];
  let currentDuration = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const next = segments[i + 1];
    const segEnd = next ? next.start : seg.start + seg.duration;
    const segLen = segEnd - seg.start;

    current.push(seg);
    currentDuration += segLen;

    const isLongEnough = currentDuration >= minSec;
    const isTooLong = currentDuration >= maxSec;
    const isNaturalPause = next && (next.start - (seg.start + seg.duration)) > 1.2;
    const isLast = i === segments.length - 1;

    if (isLast || isTooLong || (isLongEnough && isNaturalPause)) {
      chunks.push({
        segments: current,
        start: current[0].start,
        duration: currentDuration,
        preview: current[0].text,
      });
      current = [];
      currentDuration = 0;

      if (chunks.length === 3) break;
    }
  }

  return chunks;
}