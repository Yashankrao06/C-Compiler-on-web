import { CppTemplate } from '../types';

export const CPP_TEMPLATES: CppTemplate[] = [
  {
    id: 'cpp-continuous-loops',
    name: 'C++ Continuous & Large Loops',
    description: 'Demonstrates infinite while(true) loops and large iteration count loops running non-blockingly.',
    language: 'cpp',
    category: 'C++ Interactive',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>

using namespace std;

int main() {
    cout << "========================================" << endl;
    cout << "   CONTINUOUS & LARGE LOOPS DEMO" << endl;
    cout << "========================================" << endl << endl;

    cout << "1. Running a large 10,000 iteration loop:" << endl;
    int sum = 0;
    for (int i = 1; i <= 10000; i++) {
        sum += i;
        if (i % 2500 == 0) {
            cout << " - Reached iteration: " << i << " (Current sum: " << sum << ")" << endl;
        }
    }
    cout << "Final sum of 1..10000 = " << sum << endl << endl;

    cout << "2. Starting continuous loop (Counts up indefinitely)..." << endl;
    cout << "   [Click 'Stop Execution' button anytime to halt process]" << endl << endl;

    int counter = 1;
    while (true) {
        cout << " -> Loop step: " << counter << endl;
        counter++;
    }

    return 0;
}
`
      }
    ]
  },
  // --- C LANGUAGE TEMPLATES ---
  {
    id: 'c-interactive-stdio',
    name: 'C Interactive Input (stdio.h)',
    description: 'Standard I/O in C using printf and scanf for interactive console execution.',
    language: 'c',
    category: 'C Programs',
    files: [
      {
        name: 'main.c',
        isMain: true,
        content: `#include <stdio.h>

int main() {
    printf("========================================\\n");
    printf("   INTERACTIVE C CONSOLE PROGRAM\\n");
    printf("========================================\\n\\n");

    char name[50];
    printf("Enter your name: ");
    scanf("%s", name);

    int age;
    printf("Hello %s! Enter your age: ", name);
    scanf("%d", &age);

    printf("\\n----------------------------------------\\n");
    printf("C Program Summary:\\n");
    printf(" - User: %s\\n", name);
    printf(" - Age: %d years\\n", age);
    printf(" - Next year: %d years\\n", age + 1);
    printf(" - Category: %s\\n", age >= 18 ? "Adult" : "Minor");
    printf("----------------------------------------\\n");
    printf("C execution completed successfully!\\n");

    return 0;
}
`
      }
    ]
  },
  {
    id: 'c-pointers-memory',
    name: 'C Pointers & Dynamic Memory',
    description: 'Demonstrates C pointer arithmetic, malloc memory allocation, and array traversal.',
    language: 'c',
    category: 'C Programs',
    files: [
      {
        name: 'main.c',
        isMain: true,
        content: `#include <stdio.h>
#include <stdlib.h>

int main() {
    printf("--- C Pointers & Dynamic Memory Demo ---\\n\\n");

    int n = 5;
    printf("Allocating memory for %d integers using malloc()...\\n", n);

    int *arr = (int*)malloc(n * sizeof(int));
    if (arr == NULL) {
        printf("Memory allocation failed!\\n");
        return 1;
    }

    // Initialize array values
    for (int i = 0; i < n; i++) {
        *(arr + i) = (i + 1) * 10;
    }

    printf("Array elements stored in memory:\\n");
    for (int i = 0; i < n; i++) {
        printf(" - Element [%d] at index %d = %d\\n", i, i, arr[i]);
    }

    // Free memory
    free(arr);
    printf("\\nMemory freed successfully!\\n");

    return 0;
}
`
      }
    ]
  },
  {
    id: 'c-matrix-calc',
    name: 'C Matrix & 2D Arrays',
    description: 'Multi-dimensional array traversal, matrix display, and total sum calculation in C.',
    language: 'c',
    category: 'C Programs',
    files: [
      {
        name: 'main.c',
        isMain: true,
        content: `#include <stdio.h>

int main() {
    printf("=== C 2D Matrix Sum Calculator ===\\n\\n");

    int matrix[3][3] = {
        {12, 24, 36},
        {48, 60, 72},
        {84, 96, 108}
    };

    int sum = 0;
    printf("Matrix Grid:\\n");
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            printf("%4d ", matrix[i][j]);
            sum += matrix[i][j];
        }
        printf("\\n");
    }

    printf("\\nTotal sum of elements: %d\\n", sum);
    printf("Average element value: %.2f\\n", (float)sum / 9);

    return 0;
}
`
      }
    ]
  },

  // --- C++ LANGUAGE TEMPLATES ---
  {
    id: 'interactive-cin',
    name: 'C++ Interactive Input (std::cin)',
    description: 'Demonstrates real-time keyboard input via std::cin in the terminal console.',
    language: 'cpp',
    category: 'C++ Interactive',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>
#include <string>

using namespace std;

int main() {
    cout << "========================================" << endl;
    cout << "   INTERACTIVE C++ CONSOLE DEMO" << endl;
    cout << "========================================" << endl;
    
    string name;
    cout << "Enter your name: ";
    cin >> name;
    
    int age;
    cout << "Hello, " << name << "! Enter your age: ";
    cin >> age;
    
    cout << "\n----------------------------------------" << endl;
    cout << "Summary for " << name << ":" << endl;
    cout << " - Age: " << age << " years old" << endl;
    cout << " - Next year age: " << (age + 1) << endl;
    cout << " - Category: " << (age >= 18 ? "Adult" : "Youth") << endl;
    cout << "----------------------------------------" << endl;
    cout << "Compilation and interactive execution succeeded!" << endl;
    
    return 0;
}
`
      }
    ]
  },
  {
    id: 'guessing-game',
    name: 'C++ Number Guessing Game',
    description: 'Interactive loop with stdin feedback and score keeping.',
    language: 'cpp',
    category: 'C++ Interactive',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>
#include <cstdlib>

using namespace std;

int main() {
    cout << "Welcome to the C++ Number Guessing Game!" << endl;
    cout << "I am thinking of a number between 1 and 20." << endl;
    
    int secret = 14; // Target number
    int guess = 0;
    int attempts = 0;

    while (guess != secret) {
        cout << "\nEnter your guess (1-20): ";
        cin >> guess;
        attempts++;

        if (guess < secret) {
            cout << "Too low! Try again.";
        } else if (guess > secret) {
            cout << "Too high! Try again.";
        } else {
            cout << "\nCongratulations! You guessed " << secret << " correctly in " << attempts << " attempts!" << endl;
        }
    }

    return 0;
}
`
      }
    ]
  },
  {
    id: 'stl-vector-sort',
    name: 'C++ STL Vector & Algorithms',
    description: 'Sorting, filtering, and dynamic array manipulation using std::vector.',
    language: 'cpp',
    category: 'Data Structures',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>

using namespace std;

int main() {
    cout << "--- C++ STL Vector & Algorithm Showcase ---" << endl << endl;
    
    vector<int> numbers = { 42, 12, 88, 7, 25, 63, 1, 99, 34 };
    
    cout << "Original array: ";
    for (int n : numbers) {
        cout << n << " ";
    }
    cout << endl;

    // Calculate sum
    int total = accumulate(numbers.begin(), numbers.end(), 0);
    cout << "Sum of elements: " << total << endl;
    cout << "Average: " << (double)total / numbers.size() << endl;

    // Sorting
    sort(numbers.begin(), numbers.end());
    cout << "\nSorted Ascending: ";
    for (int n : numbers) cout << n << " ";
    cout << endl;

    // Filtering even numbers
    cout << "Even numbers: ";
    for (int n : numbers) {
        if (n % 2 == 0) cout << n << " ";
    }
    cout << endl;

    return 0;
}
`
      }
    ]
  },
  {
    id: 'oop-bank-account',
    name: 'C++ OOP Bank Account Class',
    description: 'Object-oriented C++ with encapsulation, constructor methods, and balance checks.',
    language: 'cpp',
    category: 'OOP',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>
#include <string>
#include <iomanip>

using namespace std;

class BankAccount {
private:
    string accountHolder;
    string accountNumber;
    double balance;

public:
    BankAccount(string holder, string accNum, double initialDeposit) {
        accountHolder = holder;
        accountNumber = accNum;
        balance = initialDeposit;
    }

    void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
            cout << "[+] Deposited: $" << fixed << setprecision(2) << amount << endl;
        }
    }

    bool withdraw(double amount) {
        if (amount > balance) {
            cout << "[!] Insufficient funds for withdrawal of $" << amount << endl;
            return false;
        }
        balance -= amount;
        cout << "[-] Withdrew: $" << fixed << setprecision(2) << amount << endl;
        return true;
    }

    void displayInfo() const {
        cout << "\n=== Account Statement ===" << endl;
        cout << " Holder:  " << accountHolder << endl;
        cout << " Account: " << accountNumber << endl;
        cout << " Balance: $" << fixed << setprecision(2) << balance << endl;
        cout << "=========================" << endl << endl;
    }
};

int main() {
    BankAccount myAccount("Alex Mercer", "ACC-99841", 500.00);
    
    myAccount.displayInfo();
    myAccount.deposit(250.50);
    myAccount.withdraw(120.00);
    myAccount.withdraw(1000.00); // Should fail
    myAccount.displayInfo();

    return 0;
}
`
      }
    ]
  },
  {
    id: 'multi-file-math',
    name: 'C++ Multi-File Project',
    description: 'Header inclusion (#include "MathUtils.h") and modular implementation.',
    language: 'cpp',
    category: 'Multi-File',
    files: [
      {
        name: 'main.cpp',
        isMain: true,
        content: `#include <iostream>
#include "MathUtils.h"

using namespace std;

int main() {
    cout << "========================================" << endl;
    cout << "    MULTI-FILE C++ COMPILATION DEMO" << endl;
    cout << "========================================" << endl;

    int a = 14, b = 6;
    cout << "a = " << a << ", b = " << b << endl;
    cout << "Add:      " << add(a, b) << endl;
    cout << "Multiply: " << multiply(a, b) << endl;
    cout << "Power:    " << power(a, 3) << " (a^3)" << endl;
    cout << "Factorial(" << b << "): " << factorial(b) << endl;

    return 0;
}
`
      },
      {
        name: 'MathUtils.h',
        isHeader: true,
        content: `#ifndef MATH_UTILS_H
#define MATH_UTILS_H

int add(int a, int b);
int multiply(int a, int b);
long long power(int base, int exp);
long long factorial(int n);

#endif
`
      },
      {
        name: 'MathUtils.cpp',
        content: `#include "MathUtils.h"

int add(int a, int b) {
    return a + b;
}

int multiply(int a, int b) {
    return a * b;
}

long long power(int base, int exp) {
    long long res = 1;
    for (int i = 0; i < exp; ++i) {
        res *= base;
    }
    return res;
}

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}
`
      }
    ]
  }
];
