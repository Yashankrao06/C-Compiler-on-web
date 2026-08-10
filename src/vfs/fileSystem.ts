import { VFile } from '../types';

const STORAGE_KEY = 'cpp_ide_vfs_files';
const ACTIVE_FILE_KEY = 'cpp_ide_active_file_id';

export function createDefaultFiles(): VFile[] {
  return [
    {
      id: 'file-main',
      name: 'main.cpp',
      isMain: true,
      content: `#include <iostream>
#include <string>

using namespace std;

int main() {
    cout << "========================================" << endl;
    cout << "   WELCOME TO INTERACTIVE C++ COMPILER   " << endl;
    cout << "========================================" << endl << endl;

    string name;
    cout << "Enter your name: ";
    cin >> name;

    cout << "Hello, " << name << "! Your C++ code is running smoothly." << endl;
    cout << "Feel free to edit the code or run interactive programs using cin." << endl;

    return 0;
}
`
    }
  ];
}

export function sanitizeFileName(name: string): string {
  let clean = name.trim().replace(/[^a-zA-Z0-9_\-\.]/g, '');
  if (!clean) clean = 'file.cpp';
  return clean;
}

export function loadWorkspaceFromLocalStorage(): { files: VFile[]; activeFileId: string } | null {
  try {
    const savedFilesJson = localStorage.getItem(STORAGE_KEY);
    const savedActiveId = localStorage.getItem(ACTIVE_FILE_KEY);

    if (savedFilesJson) {
      const parsedFiles = JSON.parse(savedFilesJson) as VFile[];
      if (Array.isArray(parsedFiles) && parsedFiles.length > 0) {
        return {
          files: parsedFiles,
          activeFileId: savedActiveId && parsedFiles.some(f => f.id === savedActiveId) ? savedActiveId : parsedFiles[0].id
        };
      }
    }
  } catch (e) {
    console.error('Failed to load workspace from local storage:', e);
  }
  return null;
}

export function saveWorkspaceToLocalStorage(files: VFile[], activeFileId: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    localStorage.setItem(ACTIVE_FILE_KEY, activeFileId);
  } catch (e) {
    console.error('Failed to save workspace to local storage:', e);
  }
}

export function clearWorkspaceLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_FILE_KEY);
  } catch (e) {
    console.error('Failed to clear workspace local storage:', e);
  }
}
