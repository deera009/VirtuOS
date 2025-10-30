"use client";

import { useVirtuOS } from '@/hooks/useVirtuOS';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from '../ui/progress';

export default function ProcessManager() {
  const { state } = useVirtuOS();

  return (
    <div className="h-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">PID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-[100px]">CPU (%)</TableHead>
            <TableHead className="w-[100px]">Memory</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {state.processes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                No running processes.
              </TableCell>
            </TableRow>
          ) : (
            state.processes.map((process) => (
              <TableRow key={process.pid}>
                <TableCell className="font-medium">{process.pid}</TableCell>
                <TableCell>{process.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span>{process.cpu.toFixed(1)}</span>
                    <Progress value={process.cpu} className="h-2" />
                  </div>
                </TableCell>
                <TableCell>{process.memory} KB</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
