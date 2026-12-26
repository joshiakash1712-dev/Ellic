import * as React from "react";
import { Legend, ResponsiveContainer, Tooltip } from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = {
  [key: string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
    theme?: {
      light: string;
      dark: string;
    };
  };
};

type ChartContextValue = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextValue | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }
  return context;
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    config: ChartConfig;
    children: React.ReactElement;
  }
>(({ id, className, children, config, style, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;

  const cssVars = React.useMemo(() => {
    const vars: Record<string, string> = {};
    const entries = Object.entries(config) as Array<[string, ChartConfig[string]]>;
    for (const [key, entry] of entries) {
      if (entry.color) {
        vars[`--color-${key}`] = entry.color;
      } else if (entry.theme?.light) {
        vars[`--color-${key}`] = entry.theme.light;
      }
    }
    return vars;
  }, [config]);

  const darkStyles = React.useMemo(() => {
    const entries = (
      Object.entries(config) as Array<[string, ChartConfig[string]]>
    ).filter(([, entry]) => entry.theme?.dark);
    if (entries.length === 0) return null;
    const declarations = entries
      .map(([key, entry]) => `  --color-${key}: ${entry.theme!.dark};`)
      .join("\n");
    return `.dark [data-chart="${chartId}"] {\n${declarations}\n}`;
  }, [chartId, config]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        data-chart={chartId}
        style={{ ...(cssVars as React.CSSProperties), ...style }}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/60 [&_.recharts-surface]:outline-none",
          className
        )}
        {...props}
      >
        {darkStyles ? <style>{darkStyles}</style> : null}
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "ChartContainer";

const ChartTooltip = Tooltip;

interface TooltipPayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number | Array<string | number>;
  color?: string;
}

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  {
    active?: boolean;
    payload?: TooltipPayloadItem[];
    label?: React.ReactNode;
    className?: string;
    hideLabel?: boolean;
  }
>(({ active, payload, label, className, hideLabel = false }, ref) => {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn(
        "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2 text-xs text-card-foreground shadow-md",
        className
      )}
    >
      {!hideLabel && label ? (
        <div className="font-medium text-foreground">{label}</div>
      ) : null}
      <div className="grid gap-1">
        {payload.map((item, idx) => {
          const key = String(item.dataKey ?? item.name ?? idx);
          const itemConfig = config[key];
          const swatchColor = item.color || `var(--color-${key})`;
          return (
            <div
              key={`${key}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: swatchColor }}
                />
                <span>{itemConfig?.label ?? item.name ?? key}</span>
              </div>
              <span className="font-mono font-medium tabular-nums text-foreground">
                {Array.isArray(item.value) ? item.value.join(" - ") : item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
ChartTooltipContent.displayName = "ChartTooltipContent";

const ChartLegend = Legend;

interface LegendPayloadItem {
  value?: string;
  dataKey?: string | number;
  color?: string;
}

const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  {
    payload?: LegendPayloadItem[];
    className?: string;
  }
>(({ payload, className }, ref) => {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-wrap items-center justify-center gap-4 pt-3 text-xs text-muted-foreground",
        className
      )}
    >
      {payload.map((item, idx) => {
        const key = String(item.dataKey ?? item.value ?? idx);
        const itemConfig = config[key];
        const swatchColor = item.color || `var(--color-${key})`;
        return (
          <div key={`${key}-${idx}`} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: swatchColor }}
            />
            <span>{itemConfig?.label ?? item.value ?? key}</span>
          </div>
        );
      })}
    </div>
  );
});
ChartLegendContent.displayName = "ChartLegendContent";

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
};
