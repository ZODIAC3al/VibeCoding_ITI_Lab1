/**
 * Unit Testing Suite for QuickSort
 * 
 * Generated with assistance from GitHub Copilot.
 * This file contains automated tests for sorting correctness across various scenarios:
 * - Empty arrays
 * - Single-element arrays
 * - Already sorted arrays
 * - Reverse sorted arrays
 * - Arrays with duplicates
 * - Negative numbers
 * - Large random datasets
 */

// If running in Node.js, we import the sorting functions.
// Otherwise, they are assumed to be loaded globally in the browser.
let qs;
if (typeof require !== 'undefined') {
    qs = require('./quicksort');
} else {
    // In browser, we rely on the functions defined in quicksort.js and sortingAlgorithms.js
    qs = {
        quickSortBasic: (arr) => quickSortBasic([...arr]),
        quickSortInPlace: (arr) => {
            const temp = [...arr];
            quickSortInPlace(temp);
            return temp;
        },
        quickSortIterative: (arr) => {
            const temp = [...arr];
            quickSortIterative(temp);
            return temp;
        },
        quickSortMedianOfThree: (arr) => {
            const temp = [...arr];
            quickSortMedianOfThree(temp);
            return temp;
        },
        quickSortRandom: (arr) => {
            const temp = [...arr];
            quickSortRandom(temp);
            return temp;
        }
    };
}

const testCases = [
    {
        name: "Empty Array",
        input: [],
        expected: []
    },
    {
        name: "Single-Element Array",
        input: [42],
        expected: [42]
    },
    {
        name: "Already Sorted Array",
        input: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        expected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    },
    {
        name: "Reverse Sorted Array",
        input: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        expected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    },
    {
        name: "Array with Duplicates",
        input: [5, 1, 5, 3, 8, 1, 5, 2],
        expected: [1, 1, 2, 3, 5, 5, 5, 8]
    },
    {
        name: "Negative Numbers",
        input: [-3, 5, -8, 2, -1, 0, 7],
        expected: [-8, -3, -1, 0, 2, 5, 7]
    },
    {
        name: "Floating Point Numbers",
        input: [3.14, 1.59, 2.65, 3.58, 9.79],
        expected: [1.59, 2.65, 3.14, 3.58, 9.79]
    },
    {
        name: "Large Random Dataset",
        input: Array.from({ length: 500 }, () => Math.floor(Math.random() * 2000) - 1000),
        // Expected will be dynamically generated using native sort
        expected: null 
    }
];

// Execute the tests
function runAllTests() {
    const results = [];
    const algorithms = [
        { name: "Recursive Basic", fn: qs.quickSortBasic },
        { name: "Recursive In-Place", fn: qs.quickSortInPlace },
        { name: "Iterative Stack-based", fn: qs.quickSortIterative },
        { name: "Median-of-Three Pivot", fn: qs.quickSortMedianOfThree },
        { name: "Randomized Pivot", fn: qs.quickSortRandom }
    ];
    
    let totalTests = 0;
    let passedTests = 0;
    
    for (const testCase of testCases) {
        // Compute expected array for dynamic inputs
        const expected = testCase.expected !== null 
            ? testCase.expected 
            : [...testCase.input].sort((a, b) => a - b);
            
        const caseResults = {
            name: testCase.name,
            input: [...testCase.input],
            expected: expected,
            algorithms: {}
        };
        
        for (const algo of algorithms) {
            totalTests++;
            let sorted;
            let error = null;
            let success = false;
            
            try {
                sorted = algo.fn(testCase.input);
                success = JSON.stringify(sorted) === JSON.stringify(expected);
                if (success) passedTests++;
                else error = `Mismatch: Got ${JSON.stringify(sorted.slice(0, 10))}${sorted.length > 10 ? '...' : ''}`;
            } catch (e) {
                error = e.message;
                sorted = null;
            }
            
            caseResults.algorithms[algo.name] = {
                success,
                output: sorted,
                error
            };
        }
        results.push(caseResults);
    }
    
    return {
        total: totalTests,
        passed: passedTests,
        failed: totalTests - passedTests,
        results: results
    };
}

// Export for Node testing or UI usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runAllTests,
        testCases
    };
}
