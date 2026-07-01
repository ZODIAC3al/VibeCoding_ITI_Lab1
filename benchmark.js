/**
 * Performance Benchmarking Runner for Sorting Algorithms
 * 
 * Generated with assistance from GitHub Copilot.
 * This runner compares execution speeds across multiple array sizes:
 * - 100 elements
 * - 1,000 elements
 * - 5,000 elements
 * - 10,000 elements
 * 
 * Algorithms compared:
 * 1. Recursive QuickSort (Basic)
 * 2. Iterative QuickSort (Stack-based)
 * 3. Median-of-Three QuickSort
 * 4. MergeSort
 * 5. HeapSort
 * 6. Native JS Array.prototype.sort()
 */

let qsAlgo, otherAlgo;
if (typeof require !== 'undefined') {
    qsAlgo = require('./quicksort');
    otherAlgo = require('./sortingAlgorithms');
} else {
    // Browser global references
    qsAlgo = {
        quickSortBasic: (arr) => quickSortBasic([...arr]),
        quickSortIterative: (arr) => {
            const temp = [...arr];
            quickSortIterative(temp);
            return temp;
        },
        quickSortMedianOfThree: (arr) => {
            const temp = [...arr];
            quickSortMedianOfThree(temp);
            return temp;
        }
    };
    otherAlgo = {
        mergeSort: (arr) => mergeSort([...arr]),
        heapSort: (arr) => {
            const temp = [...arr];
            heapSort(temp);
            return temp;
        }
    };
}

// Generates an array of random integers
function generateRandomArray(size) {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 100000));
}

// Generates a sorted array
function generateSortedArray(size) {
    return Array.from({ length: size }, (_, i) => i);
}

// Generates a reverse sorted array
function generateReverseSortedArray(size) {
    return Array.from({ length: size }, (_, i) => size - i);
}

/**
 * Runs a specific sorting function on a dataset and measures execution time.
 * We run multiple iterations to get a stable average.
 */
function measureExecutionTime(sortFn, arrayGenerator, size, trials = 5) {
    let totalTime = 0;
    
    for (let i = 0; i < trials; i++) {
        const arr = arrayGenerator(size);
        const start = performance.now();
        sortFn(arr);
        const end = performance.now();
        totalTime += (end - start);
    }
    
    return totalTime / trials; // Average time in milliseconds
}

/**
 * Run the benchmarking suite on all algorithms.
 * @param {string} datasetType - 'random' | 'sorted' | 'reverse'
 * @param {number[]} customSizes - Array of dataset sizes to benchmark
 * @param {function} progressCallback - Optional callback for tracking progress
 */
async function runBenchmarks(datasetType = 'random', customSizes = [100, 1000, 5000, 10000], progressCallback = null) {
    let generator;
    switch(datasetType) {
        case 'sorted':
            generator = generateSortedArray;
            break;
        case 'reverse':
            generator = generateReverseSortedArray;
            break;
        case 'random':
        default:
            generator = generateRandomArray;
            break;
    }

    const algorithms = [
        { name: "Recursive Basic", fn: qsAlgo.quickSortBasic },
        { name: "Iterative Stack", fn: qsAlgo.quickSortIterative },
        { name: "Median-of-Three", fn: qsAlgo.quickSortMedianOfThree },
        { name: "MergeSort", fn: otherAlgo.mergeSort },
        { name: "HeapSort", fn: otherAlgo.heapSort },
        { name: "Native JS Sort", fn: (arr) => [...arr].sort((a, b) => a - b) }
    ];

    const results = {};
    for (const size of customSizes) {
        results[size] = {};
    }

    let currentStep = 0;
    const totalSteps = customSizes.length * algorithms.length;

    for (const size of customSizes) {
        for (const algo of algorithms) {
            // Yield control back briefly if in browser to keep UI responsive
            if (typeof window !== 'undefined') {
                await new Promise(resolve => setTimeout(resolve, 0));
            }
            
            // Measure execution time
            let time;
            try {
                // If the array is already sorted/reverse-sorted and we run recursive basic,
                // large sizes (e.g. 5,000+) might crash the browser with Stack Overflow.
                // We handle this case by catching errors or bypassing standard recursive if size is too large
                if (algo.name === "Recursive Basic" && size >= 5000 && datasetType !== 'random') {
                    time = null; // Stack Overflow risk
                } else {
                    time = measureExecutionTime(algo.fn, generator, size, size > 5000 ? 3 : 5);
                }
            } catch (err) {
                console.warn(`Error running ${algo.name} with size ${size}:`, err);
                time = null;
            }
            
            results[size][algo.name] = time;
            currentStep++;
            if (progressCallback) {
                progressCallback(Math.round((currentStep / totalSteps) * 100));
            }
        }
    }

    return results;
}

// Export for Node testing or UI usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runBenchmarks,
        generateRandomArray,
        generateSortedArray,
        generateReverseSortedArray
    };
}
