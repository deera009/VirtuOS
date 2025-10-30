import type { Directory, FileSystem, FileSystemNode } from '@/types/virtuos';

export function findNode(fs: FileSystem, path: string): FileSystemNode | null {
  if (path === '/') return fs;
  const parts = path.split('/').filter(Boolean);
  let currentNode: FileSystemNode = fs;
  for (const part of parts) {
    if (currentNode.type === 'directory') {
      const found = currentNode.children.find(child => child.name === part);
      if (found) {
        currentNode = found;
      } else {
        return null;
      }
    } else {
      return null;
    }
  }
  return currentNode;
}

export function getParent(fs: FileSystem, path: string): Directory | null {
    if (path === '/') return null;
    const parentPath = path.substring(0, path.lastIndexOf('/')) || '/';
    const parentNode = findNode(fs, parentPath);
    return parentNode?.type === 'directory' ? parentNode : null;
}

export function insertNode(fs: FileSystem, path: string, node: FileSystemNode): FileSystem {
  const newFs = JSON.parse(JSON.stringify(fs));
  const parentPath = path.substring(0, path.lastIndexOf('/')) || '/';
  const parent = findNode(newFs, parentPath);

  if (parent && parent.type === 'directory') {
    // Check if a node with the same name already exists
    const existingIndex = parent.children.findIndex(child => child.name === node.name);
    if (existingIndex !== -1) {
      // Overwrite if it's a file, but don't overwrite a directory with a file or vice-versa
      if (parent.children[existingIndex].type === 'file' && node.type === 'file') {
        parent.children[existingIndex] = node;
      } // else: handle error or decide on behavior
    } else {
      parent.children.push(node);
      parent.children.sort((a, b) => a.name.localeCompare(b.name));
    }
  }
  return newFs;
}

export function deleteNode(fs: FileSystem, path: string): FileSystem {
  const newFs = JSON.parse(JSON.stringify(fs));
  const parentPath = path.substring(0, path.lastIndexOf('/')) || '/';
  const nodeName = path.substring(path.lastIndexOf('/') + 1);
  const parent = findNode(newFs, parentPath);

  if (parent && parent.type === 'directory') {
    parent.children = parent.children.filter(child => child.name !== nodeName);
  }
  return newFs;
}

export function updateFileContent(fs: FileSystem, path: string, content: string): FileSystem {
  const newFs = JSON.parse(JSON.stringify(fs));
  const node = findNode(newFs, path);

  if (node && node.type === 'file') {
    node.content = content;
  }
  
  return newFs;
}
