export type File = {
  type: 'file';
  name: string;
  content: string;
};

export type Directory = {
  type: 'directory';
  name: string;
  children: FileSystemNode[];
};

export type FileSystemNode = File | Directory;

export type FileSystem = Directory;

export type Process = {
  pid: number;
  name:string;
  user: 'root';
  cpu: number;
  memory: number; // in KB
  startTime: number;
};

export type CommandHistory = {
  command: string;
  output: React.ReactNode;
  path: string;
};

export type EditingFile = {
  path: string;
  content: string;
} | null;
