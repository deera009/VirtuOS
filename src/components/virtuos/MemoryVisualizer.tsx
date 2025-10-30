"use client";

import { useVirtuOS } from '@/hooks/useVirtuOS';
import { Progress } from '../ui/progress';
import { useMemo } from 'react';
import { Card, CardContent } from '../ui/card';

const TOTAL_MEMORY = 8192; // 8MB in KB

export default function MemoryVisualizer() {
  const { state } = useVirtuOS();

  const { totalUsed, memorySegments } = useMemo(() => {
    let totalUsed = 0;
    const colors = [
      'hsl(var(--chart-1))',
      'hsl(var(--chart-2))',
      'hsl(var(--chart-3))',
      'hsl(var(--chart-4))',
      'hsl(var(--chart-5))'
    ];
    const segments = state.processes.map((p, index) => {
      totalUsed += p.memory;
      return {
        value: p.memory,
        label: `${p.pid}: ${p.name}`,
        color: colors[index % colors.length],
      };
    });
    return { totalUsed, memorySegments: segments };
  }, [state.processes]);

  const usagePercentage = (totalUsed / TOTAL_MEMORY) * 100;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-baseline">
        <div className="text-sm font-medium">Total Usage</div>
        <div className="text-sm text-muted-foreground">{totalUsed} KB / {TOTAL_MEMORY} KB</div>
      </div>
      <Progress value={usagePercentage} />
      <div className="space-y-2 pt-2">
        {memorySegments.map((segment, index) => (
            <div key={index} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: segment.color }} />
                <span>{segment.label}</span>
              </div>
              <span className="font-mono">{segment.value} KB</span>
            </div>
          ))}
      </div>
    </div>
  );
}
