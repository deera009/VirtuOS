"use client";

import React, { useState } from 'react';
import { useVirtuOS } from '@/hooks/useVirtuOS';
import type { Directory, FileSystemNode } from '@/types/virtuos';
import { Folder, File as FileIcon, ChevronRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const DirectoryView: React.FC<{ directory: Directory; depth: number }> = ({ directory, depth }) => {
  const [isOpen, setIsOpen] = useState(depth < 2);

  return (
    <div>
      <div
        className="flex items-center space-x-2 py-1 px-2 rounded-md hover:bg-muted cursor-pointer"
        style={{ paddingLeft: `${depth * 1}rem` }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <Folder className={cn("h-4 w-4", isOpen ? "text-accent" : "text-primary")} />
        <span>{directory.name}</span>
      </div>
      {isOpen && (
        <div className="pl-4">
          {directory.children.map((node, index) => (
            <NodeView key={index} node={node} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const FileView: React.FC<{ file: FileSystemNode; depth: number }> = ({ file, depth }) => {
  const { dispatch } = useVirtuOS();
  const handleDoubleClick = () => {
    if (file.type === 'file') {
      const parentPath = file.path.substring(0, file.path.lastIndexOf('/')) || '/';
      const fullPath = `${parentPath === '/' ? '' : parentPath}/${file.name}`;
      dispatch({ type: 'START_EDITING', path: fullPath, content: file.content });
    }
  };

  return (
    <div
      className="flex items-center space-x-2 py-1 px-2 rounded-md hover:bg-muted cursor-pointer"
      style={{ paddingLeft: `${depth * 1}rem` }}
      onDoubleClick={handleDoubleClick}
    >
      <FileIcon className="h-4 w-4 text-foreground/70" />
      <span>{file.name}</span>
    </div>
  );
};

const NodeView: React.FC<{ node: FileSystemNode; depth: number, path?: string }> = ({ node, depth, path = '' }) => {
  const currentPath = `${path}/${node.name}`;
  const nodeWithPath = {...node, path: currentPath}
  if (node.type === 'directory') {
    return <DirectoryView directory={nodeWithPath} depth={depth} />;
  }
  return <FileView file={nodeWithPath} depth={depth} />;
};


export default function FileExplorer() {
  const { state } = useVirtuOS();
  const { fs } = state;
  // We don't want to show the root directory itself, just its contents
  return (
    <div className="font-code text-sm">
      {fs.children.map((node, index) => (
        <NodeView key={index} node={node} depth={0} path="" />
      ))}
    </div>
  );
}
