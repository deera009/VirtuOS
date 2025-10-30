"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, HardDrive, MemoryStick, Terminal } from "lucide-react";
import CommandLineInterface from "./CommandLineInterface";
import Editor from "./Editor";
import FileExplorer from "./FileExplorer";
import MemoryVisualizer from "./MemoryVisualizer";
import ProcessManager from "./ProcessManager";
import { useVirtuOS } from "@/hooks/useVirtuOS";

export default function Dashboard() {
  const { state } = useVirtuOS();
  
  return (
    <div className="h-screen w-screen bg-background p-4 flex flex-col gap-4">
      <header className="flex items-center gap-2 text-2xl font-headline font-bold text-primary">
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8 text-accent"
        >
            <path d="M4 11a9 9 0 0 1 9 9" />
            <path d="M4 4a16 16 0 0 1 16 16" />
            <circle cx="5" cy="19" r="1" />
        </svg>
        <h1>VirtuOS</h1>
      </header>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 min-h-0">
        
        <Card className="md:col-span-1 lg:col-span-1 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">File System</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <FileExplorer />
          </CardContent>
        </Card>
        
        <div className="md:col-span-2 lg:col-span-3 grid grid-rows-2 gap-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Process Manager</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                <ProcessManager />
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                <MemoryStick className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <MemoryVisualizer />
              </CardContent>
            </Card>
          </div>

          <Card className="flex flex-col min-h-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Command Line</CardTitle>
              <Terminal className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex-1 p-2 flex flex-col min-h-0">
              <CommandLineInterface />
            </CardContent>
          </Card>
        </div>
      </div>
      {state.editingFile && <Editor />}
    </div>
  );
}
