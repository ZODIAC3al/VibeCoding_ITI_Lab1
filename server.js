/**
 * Express Server and REST API
 * 
 * Generated with assistance from GitHub Copilot.
 * This server hosts the static files for the lab's web application
 * and exposes a REST API endpoint: POST /api/sort.
 */

const express = require('express');
const path = require('path');
const { performance } = require('perf_hooks');

// Import sorting functions
const {
    quickSortBasic,
    quickSortIterative,
    quickSortMedianOfThree,
    quickSortRandom
} = require('./quicksort');
const {
    mergeSort,
    heapSort
} = require('./sortingAlgorithms');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '50mb' })); // support large arrays
app.use(express.static(__dirname));

/**
 * REST API Endpoint: POST /api/sort
 * Sorts a client-provided array using the requested algorithm.
 * Body Schema:
 * {
 *   "array": number[],
 *   "algorithm": "quicksort_basic" | "quicksort_iterative" | "quicksort_median" | "quicksort_random" | "mergesort" | "heapsort" | "native"
 * }
 */
app.post('/api/sort', (req, res) => {
    const { array, algorithm } = req.body;
    
    // Validation
    if (!array || !Array.isArray(array)) {
        return res.status(400).json({ error: "Missing or invalid 'array' parameter. Must be an array of numbers." });
    }
    
    // Ensure all elements are numbers
    const numbersOnly = array.every(item => typeof item === 'number' && !isNaN(item));
    if (!numbersOnly) {
        return res.status(400).json({ error: "All items in the array must be valid numbers." });
    }
    
    let sortFn;
    let name;
    
    switch (algorithm) {
        case 'quicksort_basic':
            sortFn = quickSortBasic;
            name = "Recursive QuickSort (Basic)";
            break;
        case 'quicksort_iterative':
            // Since it modifies the array in-place, we duplicate the array first
            sortFn = (arr) => {
                const temp = [...arr];
                quickSortIterative(temp);
                return temp;
            };
            name = "Iterative QuickSort";
            break;
        case 'quicksort_median':
            sortFn = (arr) => {
                const temp = [...arr];
                quickSortMedianOfThree(temp, 0, temp.length - 1);
                return temp;
            };
            name = "Median-of-Three QuickSort";
            break;
        case 'quicksort_random':
            sortFn = (arr) => {
                const temp = [...arr];
                quickSortRandom(temp, 0, temp.length - 1);
                return temp;
            };
            name = "Randomized Pivot QuickSort";
            break;
        case 'mergesort':
            sortFn = mergeSort;
            name = "MergeSort";
            break;
        case 'heapsort':
            sortFn = (arr) => {
                const temp = [...arr];
                heapSort(temp);
                return temp;
            };
            name = "HeapSort";
            break;
        case 'native':
        default:
            sortFn = (arr) => [...arr].sort((a, b) => a - b);
            name = "JavaScript Native Sort";
            break;
    }
    
    try {
        const start = performance.now();
        const sortedArray = sortFn(array);
        const end = performance.now();
        const timeMs = end - start;
        
        return res.json({
            success: true,
            algorithm: name,
            timeMs: parseFloat(timeMs.toFixed(4)),
            length: sortedArray.length,
            sortedArray: sortedArray
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: `Server-side sorting error: ${error.message}`
        });
    }
});

// Serve main page on all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`=============================================================`);
    console.log(`🚀 QuickSort Lab API Server started on http://localhost:${PORT}`);
    console.log(`👉 UI and API routes are live. Press Ctrl+C to stop.`);
    console.log(`=============================================================`);
});
