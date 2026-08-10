import React, { useState } from 'react';
import { X, Code, Copy, Check, Plus, Search } from 'lucide-react';

interface CodeSnippetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertSnippet: (codeSnippet: string) => void;
}

interface SnippetItem {
  id: string;
  title: string;
  category: 'C++ STL' | 'Data Structures' | 'Algorithms' | 'Boilerplates' | 'C Standard';
  description: string;
  code: string;
}

const SNIPPETS: SnippetItem[] = [
  {
    id: 'cpp-main',
    title: 'C++ Standard Main Boilerplate',
    category: 'Boilerplates',
    description: 'Basic C++ program structure with iostream and std namespace',
    code: `#include <iostream>
#include <vector>
#include <string>

using namespace std;

int main() {
    cout << "Program Started" << endl;
    return 0;
}
`
  },
  {
    id: 'c-main',
    title: 'C Standard Main Boilerplate',
    category: 'C Standard',
    description: 'Basic C program with stdio.h, stdlib.h, and string.h',
    code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    printf("C Program Running\\n");
    return 0;
}
`
  },
  {
    id: 'cpp-vector',
    title: 'Vector Operations & Range Loop',
    category: 'C++ STL',
    description: 'std::vector push_back, iteration, and range-based for loop',
    code: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

void demoVector() {
    vector<int> nums = {5, 2, 8, 1, 9};
    nums.push_back(4);

    sort(nums.begin(), nums.end());

    cout << "Sorted numbers: ";
    for (int n : nums) {
        cout << n << " ";
    }
    cout << endl;
}
`
  },
  {
    id: 'cpp-map',
    title: 'Unordered Map Key-Value Pairs',
    category: 'C++ STL',
    description: 'std::unordered_map lookup and key iteration',
    code: `#include <iostream>
#include <unordered_map>
#include <string>

using namespace std;

void demoMap() {
    unordered_map<string, int> ages;
    ages["Alice"] = 25;
    ages["Bob"] = 30;
    ages["Charlie"] = 22;

    for (const auto& [name, age] : ages) {
        cout << name << " is " << age << " years old" << endl;
    }
}
`
  },
  {
    id: 'binary-search-tree',
    title: 'Binary Tree Node Struct',
    category: 'Data Structures',
    description: 'Tree Node structure with left/right pointers and constructor',
    code: `#include <iostream>

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;

    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

void inorder(TreeNode* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}
`
  },
  {
    id: 'quick-sort',
    title: 'Quicksort Algorithm Template',
    category: 'Algorithms',
    description: 'Standard quicksort divide-and-conquer array sorting function',
    code: `#include <iostream>
#include <vector>

using namespace std;

int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = (low - 1);
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr[i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[high]);
    return (i + 1);
}

void quickSort(vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}
`
  },
  {
    id: 'c-dynamic-memory',
    title: 'C Dynamic Memory Allocation (malloc/free)',
    category: 'C Standard',
    description: 'Safe dynamic array allocation and cleanup in C',
    code: `#include <stdio.h>
#include <stdlib.h>

void demoAllocation() {
    int n = 5;
    int* arr = (int*)malloc(n * sizeof(int));
    if (!arr) {
        printf("Memory allocation failed!\\n");
        return;
    }

    for (int i = 0; i < n; i++) {
        arr[i] = (i + 1) * 10;
        printf("arr[%d] = %d\\n", i, arr[i]);
    }

    free(arr);
}
`
  }
];

export const CodeSnippetsModal: React.FC<CodeSnippetsModalProps> = ({
  isOpen,
  onClose,
  onInsertSnippet,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories = ['All', 'Boilerplates', 'C++ STL', 'Data Structures', 'Algorithms', 'C Standard'];

  const filtered = SNIPPETS.filter((s) => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-zinc-200">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/90">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/50 text-emerald-400">
              <Code className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-zinc-100">C / C++ Code Snippets Library</h3>
              <p className="text-[11px] text-zinc-400">Quickly insert algorithms, data structures & boilerplates into active editor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="px-4 sm:px-5 py-3 border-b border-zinc-800/80 bg-zinc-950/50 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search snippets, algorithms, STL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-zinc-950 font-bold'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Snippets Grid / List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 text-xs font-mono">
              No code snippets found matching "{searchTerm}"
            </div>
          ) : (
            filtered.map((snip) => (
              <div
                key={snip.id}
                className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3.5 hover:border-zinc-700 transition-colors space-y-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-xs text-emerald-400">{snip.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700/60 text-zinc-400">
                      {snip.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleCopy(snip.id, snip.code)}
                      className="flex items-center space-x-1 px-2 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded text-[11px] transition-colors"
                      title="Copy code snippet to clipboard"
                    >
                      {copiedId === snip.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-400" />}
                      <span>{copiedId === snip.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={() => {
                        onInsertSnippet(snip.code);
                        onClose();
                      }}
                      className="flex items-center space-x-1 px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded text-[11px] transition-colors cursor-pointer"
                      title="Insert directly into active file"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Insert Code</span>
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-400">{snip.description}</p>

                <pre className="p-2.5 bg-zinc-900/90 border border-zinc-800/70 rounded font-mono text-[11px] text-zinc-300 overflow-x-auto max-h-36 scrollbar-thin">
                  <code>{snip.code.trim()}</code>
                </pre>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between text-xs text-zinc-400">
          <span>Showing {filtered.length} snippets</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
