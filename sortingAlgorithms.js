/**
 * Additional Sorting Algorithms (MergeSort & HeapSort)
 * 
 * Generated with assistance from GitHub Copilot.
 * This file contains:
 * 1. MergeSort (Standard & Generator-based Visualizer)
 * 2. HeapSort (Standard & Generator-based Visualizer)
 */

// ==========================================
// 1. MergeSort Implementation
// ==========================================

/**
 * Standard recursive MergeSort
 * @param {number[]} arr - The array to sort.
 * @returns {number[]} - The sorted array.
 */
function mergeSort(arr) {
    if (arr.length <= 1) return arr;
    
    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid));
    const right = mergeSort(arr.slice(mid));
    
    return merge(left, right);
}

function merge(left, right) {
    const result = [];
    let i = 0, j = 0;
    
    while (i < left.length && j < right.length) {
        if (left[i] < right[j]) {
            result.push(left[i++]);
        } else {
            result.push(right[j++]);
        }
    }
    return result.concat(left.slice(i)).concat(right.slice(j));
}

/**
 * Generator-based MergeSort for UI visualization.
 * Yields state updates during sorting.
 */
function* mergeSortVisualizer(arr, start = 0, end = arr.length - 1) {
    if (start >= end) return;
    
    const mid = Math.floor((start + end) / 2);
    yield* mergeSortVisualizer(arr, start, mid);
    yield* mergeSortVisualizer(arr, mid + 1, end);
    
    yield* mergeVisualizer(arr, start, mid, end);
}

function* mergeVisualizer(arr, start, mid, end) {
    const left = arr.slice(start, mid + 1);
    const right = arr.slice(mid + 1, end + 1);
    
    let i = 0, j = 0, k = start;
    
    while (i < left.length && j < right.length) {
        yield { arr: [...arr], compare: [start + i, mid + 1 + j], type: 'compare' };
        if (left[i] <= right[j]) {
            arr[k] = left[i];
            i++;
        } else {
            arr[k] = right[j];
            j++;
        }
        yield { arr: [...arr], swap: [k], type: 'swap' };
        k++;
    }
    
    while (i < left.length) {
        arr[k] = left[i];
        yield { arr: [...arr], swap: [k], type: 'swap' };
        i++;
        k++;
    }
    
    while (j < right.length) {
        arr[k] = right[j];
        yield { arr: [...arr], swap: [k], type: 'swap' };
        j++;
        k++;
    }
}

// ==========================================
// 2. HeapSort Implementation
// ==========================================

/**
 * Standard in-place HeapSort
 * @param {number[]} arr - The array to sort.
 * @returns {number[]} - The sorted array.
 */
function heapSort(arr) {
    const n = arr.length;
    
    // Build heap (rearrange array)
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        heapify(arr, n, i);
    }
    
    // One by one extract an element from heap
    for (let i = n - 1; i > 0; i--) {
        // Move current root to end
        const temp = arr[0];
        arr[0] = arr[i];
        arr[i] = temp;
        
        // call max heapify on the reduced heap
        heapify(arr, i, 0);
    }
    return arr;
}

function heapify(arr, n, i) {
    let largest = i; // Initialize largest as root
    const l = 2 * i + 1; // left = 2*i + 1
    const r = 2 * i + 2; // right = 2*i + 2
    
    // If left child is larger than root
    if (l < n && arr[l] > arr[largest]) {
        largest = l;
    }
    
    // If right child is larger than largest so far
    if (r < n && arr[r] > arr[largest]) {
        largest = r;
    }
    
    // If largest is not root
    if (largest !== i) {
        const swap = arr[i];
        arr[i] = arr[largest];
        arr[largest] = swap;
        
        // Recursively heapify the affected sub-tree
        heapify(arr, n, largest);
    }
}

/**
 * Generator-based HeapSort for UI visualization.
 */
function* heapSortVisualizer(arr) {
    const n = arr.length;
    
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        yield* heapifyVisualizer(arr, n, i);
    }
    
    for (let i = n - 1; i > 0; i--) {
        // Swap root (max) to end
        const temp = arr[0];
        arr[0] = arr[i];
        arr[i] = temp;
        yield { arr: [...arr], swap: [0, i], type: 'swap' };
        
        yield* heapifyVisualizer(arr, i, 0);
    }
}

function* heapifyVisualizer(arr, n, i) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    
    if (l < n) {
        yield { arr: [...arr], compare: [l, largest], type: 'compare' };
        if (arr[l] > arr[largest]) largest = l;
    }
    
    if (r < n) {
        yield { arr: [...arr], compare: [r, largest], type: 'compare' };
        if (arr[r] > arr[largest]) largest = r;
    }
    
    if (largest !== i) {
        const temp = arr[i];
        arr[i] = arr[largest];
        arr[largest] = temp;
        yield { arr: [...arr], swap: [i, largest], type: 'swap' };
        
        yield* heapifyVisualizer(arr, n, largest);
    }
}

// Export functions if running in Node.js environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        mergeSort,
        mergeSortVisualizer,
        heapSort,
        heapSortVisualizer
    };
}
