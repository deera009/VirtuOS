"use client";

import type { ReactNode } from "react";
import React, { createContext, useReducer, useEffect } from "react";
import type { FileSystem, Process, CommandHistory, EditingFile, FileSystemNode } from "@/types/virtuos";
import { findNode, insertNode, deleteNode, updateFileContent } from "@/lib/virtuos/file-system-utils";
import { getCommandSuggestions } from "@/ai/flows/assisted-command-completion";

const initialFileSystem: FileSystem = {
  type: "directory",
  name: "root",
  children: [
    {
      type: "directory",
      name: "home",
      children: [
        { type: "directory", name: "user", children: [
          { type: 'file', name: 'welcome.txt', content: 'Welcome to VirtuOS!' },
        ] },
      ],
    },
    {
      type: "directory",
      name: "bin",
      children: [
          { type: 'file', name: 'tweak', content: 'alert("You are tweaking the system!");' },
          { type: 'file', name: 'party', content: 'console.log("🎉🎉 Party time! 🎉🎉");' },
      ],
    },
  ],
};

interface OSState {
  fs: FileSystem;
  processes: Process[];
  history: CommandHistory[];
  currentPath: string;
  editingFile: EditingFile;
}

type OSAction =
  | { type: "EXECUTE_COMMAND"; command: string }
  | { type: "SET_PROCESSES"; processes: Process[] }
  | { type: "START_EDITING"; path: string; content: string }
  | { type: "STOP_EDITING" }
  | { type: "SAVE_FILE"; path: string; content: string };


const initialState: OSState = {
  fs: initialFileSystem,
  processes: [],
  history: [{ command: "", path: "/home/user", output: "Welcome to VirtuOS! Type 'help' for a list of commands." }],
  currentPath: "/home/user",
  editingFile: null,
};

const osReducer = (state: OSState, action: OSAction): OSState => {
  switch (action.type) {
    case "EXECUTE_COMMAND": {
      const { command } = action;
      const [cmd, ...args] = command.trim().split(" ");
      let output: React.ReactNode = "";
      let newPath = state.currentPath;
      let newFs = state.fs;
      let newProcesses = state.processes;

      const resolvePath = (path: string): string => {
        if (path.startsWith('/')) return path;
        const newPath = new URL(path, `file://${state.currentPath}/`).pathname;
        return newPath.endsWith('/') && newPath.length > 1 ? newPath.slice(0, -1) : newPath;
      }
      
      switch (cmd) {
        case "help":
            output = (
                <div className="font-code text-sm">
                    <p className="font-bold mb-2">Available commands:</p>
                    <ul className="list-disc list-inside">
                        <li><span className="font-bold">ls</span> - list directory contents</li>
                        <li><span className="font-bold">cd [dir]</span> - change directory</li>
                        <li><span className="font-bold">mkdir [name]</span> - create directory</li>
                        <li><span className="font-bold">rm [name]</span> - remove file or directory</li>
                        <li><span className="font-bold">edit [file]</span> - create or edit a file</li>
                        <li><span className="font-bold">run [file]</span> - execute a program</li>
                        <li><span className="font-bold">cat [file]</span> - display file content</li>
                        <li><span className="font-bold">clear</span> - clear the terminal</li>
                        <li><span className="font-bold">help</span> - show this help message</li>
                    </ul>
                </div>
            );
            break;
        case "ls": {
          const node = findNode(state.fs, state.currentPath);
          if (node && node.type === "directory") {
            output = node.children.map(c => c.name).join("  ");
          } else {
            output = "ls: cannot access '.': No such file or directory";
          }
          break;
        }
        case "cd": {
            if (!args[0]) {
              newPath = '/home/user';
            } else {
              const targetPath = args[0] === '..' 
                ? state.currentPath.substring(0, state.currentPath.lastIndexOf('/')) || '/'
                : resolvePath(args[0]);

              const node = findNode(state.fs, targetPath);
              if (node && node.type === 'directory') {
                newPath = targetPath;
              } else {
                output = `cd: no such file or directory: ${args[0]}`;
              }
            }
            break;
        }
        case "mkdir": {
            if (!args[0]) {
                output = "mkdir: missing operand";
            } else {
                const newDirPath = resolvePath(args[0]);
                const parentPath = newDirPath.substring(0, newDirPath.lastIndexOf('/')) || '/';
                const parentNode = findNode(newFs, parentPath);
                if (parentNode && parentNode.type === 'directory') {
                    const dirName = newDirPath.substring(newDirPath.lastIndexOf('/') + 1);
                    if(findNode(newFs, newDirPath)) {
                        output = `mkdir: cannot create directory ‘${args[0]}’: File exists`;
                    } else {
                       newFs = insertNode(newFs, newDirPath, { type: 'directory', name: dirName, children: [] });
                    }
                } else {
                    output = `mkdir: cannot create directory ‘${args[0]}’: No such file or directory`;
                }
            }
            break;
        }
        case "rm": {
            if (!args[0]) {
                output = "rm: missing operand";
            } else {
                const targetPath = resolvePath(args[0]);
                const node = findNode(newFs, targetPath);
                if (!node) {
                    output = `rm: cannot remove '${args[0]}': No such file or directory`;
                } else if (node.type === 'directory' && node.children.length > 0) {
                    output = `rm: cannot remove '${args[0]}': Directory not empty`;
                } else {
                    newFs = deleteNode(newFs, targetPath);
                }
            }
            break;
        }
        case "cat": {
            if (!args[0]) {
                output = "cat: missing operand";
            } else {
                const filePath = resolvePath(args[0]);
                const node = findNode(state.fs, filePath);
                if (node && node.type === 'file') {
                    output = <pre className="font-code whitespace-pre-wrap">{node.content}</pre>;
                } else {
                    output = `cat: ${args[0]}: No such file or directory`;
                }
            }
            break;
        }
        case "run": {
            if (!args[0]) {
                output = "run: missing operand";
            } else {
                const filePath = resolvePath(args[0]);
                const node = findNode(state.fs, filePath);
                if (node && node.type === 'file') {
                    const newProcess: Process = {
                        pid: Math.floor(1000 + Math.random() * 9000),
                        name: node.name,
                        user: 'root',
                        cpu: Math.floor(Math.random() * 20 + 5),
                        memory: Math.floor(Math.random() * 500 + 50),
                        startTime: Date.now(),
                    };
                    newProcesses = [...state.processes, newProcess];
                    output = `Started process ${newProcess.pid}: ${newProcess.name}`;
                    try {
                        // This is a security risk in a real app, but fine for a simulation
                        new Function(node.content)();
                    } catch (e: any) {
                        output = `Error executing ${node.name}: ${e.message}`;
                    }
                } else {
                    output = `run: ${args[0]}: No such file or directory`;
                }
            }
            break;
        }
        case "edit":
            if (!args[0]) {
                output = "edit: missing operand";
            } else {
                const filePath = resolvePath(args[0]);
                const node = findNode(state.fs, filePath);
                if (node && node.type === 'directory') {
                    output = `edit: cannot edit '${args[0]}': It is a directory`;
                } else {
                    return { ...state, editingFile: { path: filePath, content: node?.type === 'file' ? node.content : '' } };
                }
            }
            break;
        case "clear":
            return { ...state, history: [] };
        case "":
          break;
        default:
          output = `command not found: ${cmd}`;
          break;
      }

      return {
        ...state,
        fs: newFs,
        processes: newProcesses,
        currentPath: newPath,
        history: [...state.history, { command, output, path: state.currentPath }],
      };
    }
    case "SET_PROCESSES":
      return { ...state, processes: action.processes };
    case "START_EDITING":
      return { ...state, editingFile: { path: action.path, content: action.content } };
    case "STOP_EDITING":
      return { ...state, editingFile: null };
    case "SAVE_FILE": {
      let newFs = state.fs;
      const existingNode = findNode(newFs, action.path);
      if (existingNode && existingNode.type === 'file') {
        newFs = updateFileContent(newFs, action.path, action.content);
      } else if (!existingNode) {
        const fileName = action.path.substring(action.path.lastIndexOf('/') + 1);
        const newNode: FileSystemNode = { type: 'file', name: fileName, content: action.content };
        newFs = insertNode(newFs, action.path, newNode);
      }
      return { ...state, fs: newFs, editingFile: null };
    }
    default:
      return state;
  }
};

export const OSContext = createContext<{
  state: OSState;
  dispatch: React.Dispatch<OSAction>;
  getSuggestions: (partialCommand: string) => Promise<string[]>;
} | null>(null);

export const OSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(osReducer, initialState);

  useEffect(() => {
    const interval = setInterval(() => {
        let changed = false;
        const updatedProcesses = state.processes.map(p => {
            if (Date.now() - p.startTime > 30000) { // process lives for 30s
                changed = true;
                return null;
            }
            const cpuChange = Math.random() * 10 - 5;
            const newCpu = Math.max(0, Math.min(100, p.cpu + cpuChange));
            if(Math.abs(newCpu - p.cpu) > 0.1) changed = true;

            return { ...p, cpu: newCpu };
        }).filter((p): p is Process => p !== null);

        if(changed) {
            dispatch({ type: "SET_PROCESSES", processes: updatedProcesses });
        }
    }, 2000);

    return () => clearInterval(interval);
  }, [state.processes]);

  const getSuggestions = async (partialCommand: string): Promise<string[]> => {
    try {
        const node = findNode(state.fs, state.currentPath);
        const context = node && node.type === 'directory' 
            ? `Current directory: ${state.currentPath}. Contains: ${node.children.map(c => c.name).join(', ')}`
            : `Current directory: ${state.currentPath}`;

      const result = await getCommandSuggestions({ partialCommand, context });
      return result.suggestions;
    } catch (error) {
      console.error("Error getting command suggestions:", error);
      return [];
    }
  };

  return (
    <OSContext.Provider value={{ state, dispatch, getSuggestions }}>
      {children}
    </OSContext.Provider>
  );
};
