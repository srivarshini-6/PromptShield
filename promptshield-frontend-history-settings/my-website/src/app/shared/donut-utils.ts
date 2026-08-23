export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export interface DonutArc extends DonutSegment {
  dashArray: string;
  dashOffset: number;
  percent: number;
}

/**
 * Converts raw segment values into stroke-dasharray/offset pairs so a set of
 * concentric <circle> elements can be layered to form a donut chart.
 */
export function buildDonutArcs(segments: DonutSegment[], radius: number): DonutArc[] {
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  let offsetAccumulator = 0;
  return segments.map((segment) => {
    const percent = (segment.value / total) * 100;
    const arcLength = (segment.value / total) * circumference;
    const arc: DonutArc = {
      ...segment,
      percent: Math.round(percent),
      dashArray: `${arcLength} ${circumference - arcLength}`,
      dashOffset: -offsetAccumulator
    };
    offsetAccumulator += arcLength;
    return arc;
  });
}
