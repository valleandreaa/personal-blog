import { useId } from "react";

export type PlotSeries = {
  label: string;
  values: number[];
  color?: string;
  dashed?: boolean;
};

export type PlotReferenceLine = {
  value: number;
  label: string;
  color?: string;
};

type ArticlePlotProps = {
  title: string;
  description?: string;
  xLabels: string[];
  series: PlotSeries[];
  type?: "line" | "bar";
  yLabel?: string;
  yMin?: number;
  yMax?: number;
  yTicks?: number;
  formatValue?: (value: number) => string;
  caption?: string;
  referenceLines?: PlotReferenceLine[];
  showValues?: boolean;
};

const palette = ["#234f3e", "#b45f3a", "#3e5f8a", "#8a6d3b", "#76507a"];

export default function ArticlePlot({
  title,
  description,
  xLabels,
  series,
  type = "line",
  yLabel,
  yMin = 0,
  yMax,
  yTicks = 4,
  formatValue = (value) => String(value),
  caption,
  referenceLines = [],
  showValues = false,
}: ArticlePlotProps) {
  const titleId = useId();
  const descriptionId = useId();
  const width = 760;
  const height = 420;
  const margin = { top: 34, right: 24, bottom: 76, left: 72 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const values = series.flatMap((item) => item.values);
  const computedMax = yMax ?? Math.max(...values, yMin + 1);
  const range = Math.max(computedMax - yMin, Number.EPSILON);
  const y = (value: number) => margin.top + ((computedMax - value) / range) * plotHeight;
  const x = (index: number) =>
    margin.left +
    (xLabels.length === 1 ? plotWidth / 2 : (index / (xLabels.length - 1)) * plotWidth);
  const ticks = Array.from({ length: yTicks + 1 }, (_, index) =>
    yMin + ((computedMax - yMin) * index) / yTicks,
  );
  const barGroupWidth = plotWidth / Math.max(xLabels.length, 1);
  const barWidth = Math.min(42, (barGroupWidth * 0.72) / Math.max(series.length, 1));

  return (
    <figure className="article-plot">
      <div className="plot-heading">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <div className="plot-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={`${titleId} ${description ? descriptionId : ""}`}
        >
          <title id={titleId}>{title}</title>
          {description && <desc id={descriptionId}>{description}</desc>}

          {ticks.map((tick) => (
            <g key={tick}>
              <line
                className="plot-gridline"
                x1={margin.left}
                x2={width - margin.right}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text className="plot-tick" x={margin.left - 13} y={y(tick) + 4} textAnchor="end">
                {formatValue(tick)}
              </text>
            </g>
          ))}

          <line
            className="plot-axis"
            x1={margin.left}
            x2={margin.left}
            y1={margin.top}
            y2={height - margin.bottom}
          />
          <line
            className="plot-axis"
            x1={margin.left}
            x2={width - margin.right}
            y1={height - margin.bottom}
            y2={height - margin.bottom}
          />

          {xLabels.map((label, index) => {
            const xPosition =
              type === "bar" ? margin.left + barGroupWidth * (index + 0.5) : x(index);
            return (
              <text
                className="plot-tick"
                key={label}
                x={xPosition}
                y={height - margin.bottom + 27}
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}

          {yLabel && (
            <text
              className="plot-axis-label"
              x={18}
              y={margin.top + plotHeight / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${margin.top + plotHeight / 2})`}
            >
              {yLabel}
            </text>
          )}

          {referenceLines.map((reference) => {
            const referenceY = y(reference.value);
            const color = reference.color ?? "#8a6d3b";
            return (
              <g key={`${reference.label}-${reference.value}`}>
                <line
                  className="plot-reference-line"
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={referenceY}
                  y2={referenceY}
                  stroke={color}
                />
                <text
                  className="plot-reference-label"
                  x={width - margin.right}
                  y={referenceY - 7}
                  textAnchor="end"
                  fill={color}
                >
                  {reference.label}
                </text>
              </g>
            );
          })}

          {type === "line" &&
            series.map((item, seriesIndex) => {
              const points = item.values.map((value, index) => `${x(index)},${y(value)}`).join(" ");
              const color = item.color ?? palette[seriesIndex % palette.length];
              return (
                <g key={item.label}>
                  <polyline
                    points={points}
                    fill="none"
                    stroke={color}
                    strokeWidth="3"
                    strokeDasharray={item.dashed ? "8 6" : undefined}
                  />
                  {item.values.map((value, index) => (
                    <circle
                      key={`${item.label}-${index}`}
                      cx={x(index)}
                      cy={y(value)}
                      r="4.5"
                      fill="var(--paper)"
                      stroke={color}
                      strokeWidth="2.5"
                    />
                  ))}
                </g>
              );
            })}

          {type === "bar" &&
            series.flatMap((item, seriesIndex) => {
              const color = item.color ?? palette[seriesIndex % palette.length];
              return item.values.map((value, valueIndex) => {
                const groupCenter = margin.left + barGroupWidth * (valueIndex + 0.5);
                const groupStart = groupCenter - (barWidth * series.length) / 2;
                const barX = groupStart + seriesIndex * barWidth + 1;
                const barY = y(value);
                return (
                  <g key={`${item.label}-${valueIndex}`}>
                    <rect
                      x={barX}
                      y={barY}
                      width={Math.max(barWidth - 2, 1)}
                      height={Math.max(height - margin.bottom - barY, 0)}
                      fill={color}
                    />
                    {showValues && (
                      <text
                        className="plot-value"
                        x={barX + Math.max(barWidth - 2, 1) / 2}
                        y={barY - 8}
                        textAnchor="middle"
                      >
                        {formatValue(value)}
                      </text>
                    )}
                  </g>
                );
              });
            })}
        </svg>
      </div>

      <div className="plot-legend" aria-label="Plot legend">
        {series.map((item, index) => (
          <span key={item.label}>
            <i style={{ backgroundColor: item.color ?? palette[index % palette.length] }} />
            {item.label}
          </span>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

