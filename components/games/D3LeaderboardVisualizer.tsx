import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { BarChart3 } from 'lucide-react';
import { LeaderboardMember } from '../../types';

export type LeaderboardTimeRange = '7d' | '30d' | 'all-time';

interface D3LeaderboardVisualizerProps {
  items: LeaderboardMember[];
  activeMode: string;
  timeFilter?: LeaderboardTimeRange;
  onTimeFilterChange?: (range: LeaderboardTimeRange) => void;
  onSelectMember?: (member: LeaderboardMember) => void;
}

const TIME_RANGE_OPTIONS: Array<{ id: LeaderboardTimeRange; label: string; multiplier: number }> = [
  { id: '7d', label: '7d', multiplier: 0.34 },
  { id: '30d', label: '30d', multiplier: 1 },
  { id: 'all-time', label: 'All-time', multiplier: 4.2 },
];

export const D3LeaderboardVisualizer: React.FC<D3LeaderboardVisualizerProps> = ({
  items,
  activeMode,
  timeFilter,
  onTimeFilterChange,
  onSelectMember,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [internalTimeFilter, setInternalTimeFilter] = useState<LeaderboardTimeRange>('30d');

  const activeTimeRange = timeFilter ?? internalTimeFilter;

  const handleSelectTimeRange = (range: LeaderboardTimeRange) => {
    setInternalTimeFilter(range);
    onTimeFilterChange?.(range);
  };

  // If parent didn't pass an externally scaled list, apply local period scaling smoothly
  const chartItems = useMemo(() => {
    if (timeFilter !== undefined && onTimeFilterChange) {
      return items.slice(0, 8);
    }
    const mult = TIME_RANGE_OPTIONS.find((o) => o.id === activeTimeRange)?.multiplier ?? 1;
    return items.slice(0, 8).map((item, idx) => {
      const jitter = activeTimeRange === '7d' ? (idx % 3) * 140 : activeTimeRange === 'all-time' ? (idx % 2) * 900 : 0;
      return {
        ...item,
        score: Math.max(100, Math.round(item.score * mult + jitter)),
      };
    });
  }, [items, activeTimeRange, timeFilter, onTimeFilterChange]);

  useEffect(() => {
    if (!svgRef.current || !chartItems || chartItems.length === 0) return;

    const topData = chartItems.slice(0, 8);
    const width = containerRef.current?.clientWidth || 720;
    const height = 285;
    const margin = { top: 18, right: 64, bottom: 36, left: 132 };
    const innerWidth = Math.max(220, width - margin.left - margin.right);
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .style('width', '100%')
      .style('height', 'auto');

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const maxScore = d3.max(topData, (d) => d.score) || 1000;
    const x = d3.scaleLinear().domain([0, maxScore]).nice().range([0, innerWidth]);

    const y = d3
      .scaleBand()
      .domain(topData.map((d) => d.name))
      .range([0, innerHeight])
      .padding(0.28);

    // Gradient definitions
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'd3-bar-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#fb8a55');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#ffd60a');

    // Axes
    const xAxis = g
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-innerHeight))
      .attr('color', 'rgba(255,255,255,0.08)');

    xAxis
      .selectAll('text')
      .attr('fill', '#9ca3af')
      .attr('font-size', '10px')
      .style('font-variant-numeric', 'tabular-nums');
    xAxis.select('.domain').remove();

    const yAxis = g
      .append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .attr('color', '#ffffff');

    yAxis
      .selectAll('text')
      .attr('fill', '#f3f4f6')
      .attr('font-size', '11px')
      .attr('font-weight', '700')
      .text((label: any) => {
        const s = String(label);
        return s.length > 16 ? `${s.slice(0, 15)}…` : s;
      });
    yAxis.select('.domain').remove();

    // Bars with smooth animated transitions across time ranges
    const bars = g.selectAll('.bar-group').data(topData, (d: any) => d.id || d.name);

    const barEnter = bars
      .enter()
      .append('g')
      .attr('class', 'bar-group')
      .attr('transform', (d) => `translate(0, ${y(d.name) || 0})`)
      .style('cursor', 'pointer')
      .on('click', (_e, d) => onSelectMember && onSelectMember(d));

    barEnter
      .append('rect')
      .attr('height', y.bandwidth())
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 0)
      .attr('rx', 4)
      .attr('fill', 'url(#d3-bar-gradient)')
      .transition()
      .duration(650)
      .ease(d3.easeCubicOut)
      .attr('width', (d) => x(d.score));

    barEnter
      .append('text')
      .attr('class', 'score-label')
      .attr('y', y.bandwidth() / 2 + 4)
      .attr('x', (d) => x(d.score) + 8)
      .attr('fill', '#ffffff')
      .attr('font-size', '11px')
      .attr('font-weight', '800')
      .style('font-variant-numeric', 'tabular-nums')
      .text((d) => d.score.toLocaleString())
      .style('opacity', 0)
      .transition()
      .delay(250)
      .duration(350)
      .style('opacity', 1);

    // Hover interactivity
    barEnter
      .on('mouseenter', function () {
        d3.select(this).select('rect').attr('fill', '#f5a642');
      })
      .on('mouseleave', function () {
        d3.select(this).select('rect').attr('fill', 'url(#d3-bar-gradient)');
      });
  }, [chartItems, activeMode, activeTimeRange, onSelectMember]);

  return (
    <div
      ref={containerRef}
      className="w-full bg-[#17191d]/95 border border-white/10 rounded-[10px] p-5 shadow-2xl relative overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-[6px] bg-[#fb8a55]/15 border border-[#fb8a55]/40 text-[#fb8a55] flex items-center justify-center shrink-0">
            <BarChart3 size={14} />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs font-black uppercase tracking-widest text-white truncate">
              Performance Visualization · {activeMode}
            </h3>
            <span className="text-[10px] text-gray-400 font-semibold block">
              {activeTimeRange === '7d'
                ? 'Last 7 days activity window'
                : activeTimeRange === '30d'
                  ? '30-day rolling ranking window'
                  : 'All-time cumulative ranking scores'}
            </span>
          </div>
        </div>

        {/* Time-Range Segmented Toggle (7d | 30d | All-time) */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-[6px] bg-[#21232a] border border-white/10 shrink-0"
          role="group"
          aria-label="Leaderboard time range filter"
        >
          {TIME_RANGE_OPTIONS.map((opt) => {
            const isActive = activeTimeRange === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectTimeRange(opt.id)}
                className={`px-3 py-1.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#fb8a55] text-black shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg ref={svgRef} className="overflow-visible" />
      </div>
    </div>
  );
};
