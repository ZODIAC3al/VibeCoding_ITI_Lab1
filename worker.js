/**
 * Web Worker for Parallelized QuickSort
 * 
 * Generated with assistance from GitHub Copilot.
 * This worker sorts a sub-array sent to it and returns the result.
 * By spawning multiple workers, we can sort different partitions of
 * the array in parallel.
 */

// Import the quicksort functions (since workers don't share window context)
// We use a fallback in case importScripts is called or self is used.
self.onmessage = function(e) {
    const { array, algorithm } = e.data;
    
    if (!array || !Array.isArray(array)) {
        self.postMessage({ error: "Invalid array sent to worker" });
        return;
    }
    
    // In workers, we can implement the quicksort directly or use basic quicksort.
    // Since we don't have direct ES6 module imports in all workers easily, 
    // we define a fast in-place QuickSort here.
    
    const sorted = [...array];
    const startTime = performance.now();
    
    quickSortInWorker(sorted, 0, sorted.length - 1);
    
    const endTime = performance.now();
    
    self.postMessage({
        sortedArray: sorted,
        timeMs: endTime - startTime
    });
};

function quickSortInWorker(arr, left, right) {
    if (left >= right) return;
    
    // Median of three pivot selection for robustness
    const pivotIndex = partition(arr, left, right);
    quickSortInWorker(arr, left, pivotIndex - 1);
    quickSortInWorker(arr, pivotIndex + 1, right);
}

function partition(arr, left, right) {
    const mid = Math.floor((left + right) / 2);
    
    // Sort left, mid, right
    if (arr[left] > arr[mid]) swap(arr, left, mid);
    if (arr[left] > arr[right]) swap(arr, left, right);
    if (arr[mid] > arr[right]) swap(arr, mid, right);
    
    swap(arr, mid, right - 1);
    const pivot = arr[right - 1];
    
    let i = left;
    let j = right - 1;
    
    while (true) {
        while (arr[++i] < pivot);
        while (arr[--j] > pivot);
        if (i >= j) break;
        swap(arr, i, j);
    }
    
    swap(arr, i, right - 1);
    return i;
}

function swap(arr, i, j) {
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}
