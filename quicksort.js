/**
 * QuickSort Implementations
 * 
 * Generated with assistance from GitHub Copilot.
 * This file contains:
 * 1. Standard Recursive QuickSort
 * 2. Optimized Pivot QuickSort (Random / Median-of-Three)
 * 3. Iterative QuickSort (Stack-based to prevent Stack Overflow)
 * 4. Generator-based QuickSort (For UI sorting animation)
 */

// ==========================================
// 1. Standard Recursive QuickSort (Right Pivot)
// ==========================================

/**
 * Standard QuickSort using the last element as the pivot.
 * Copilot Explanation:
 * - Time Complexity: O(n log n) average, O(n^2) worst case (already sorted array).
 * - Space Complexity: O(log n) call stack.
 * @param {number[]} arr - The array to sort.
 * @returns {number[]} - The sorted array.
 */
function quickSortBasic(arr) {
    // Base case: arrays with 0 or 1 element are already sorted
    if (arr.length <= 1) {
        return arr;
    }
    
    // Choose the last element as the pivot
    const pivot = arr[arr.length - 1];
    const left = [];
    const right = [];
    
    // Partitioning
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) {
            left.push(arr[i]);
        } else {
            right.push(arr[i]);
        }
    }
    
    // Recursively sort partitions and combine
    return [...quickSortBasic(left), pivot, ...quickSortBasic(right)];
}

// In-place recursive QuickSort (more memory efficient)
function quickSortInPlace(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return arr;
    
    const pivotIndex = partitionInPlace(arr, left, right);
    quickSortInPlace(arr, left, pivotIndex - 1);
    quickSortInPlace(arr, pivotIndex + 1, right);
    return arr;
}

function partitionInPlace(arr, left, right) {
    const pivot = arr[right];
    let i = left - 1;
    
    for (let j = left; j < right; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr, i, j);
        }
    }
    swap(arr, i + 1, right);
    return i + 1;
}

function swap(arr, i, j) {
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}

// ==========================================
// 2. Optimized Pivot QuickSort (Median of Three / Random)
// ==========================================

/**
 * QuickSort using Median-of-Three pivot selection to avoid O(n^2) on sorted data.
 */
function quickSortMedianOfThree(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return arr;
    
    const size = right - left + 1;
    if (size === 2) {
        if (arr[left] > arr[right]) swap(arr, left, right);
        return arr;
    }
    
    const pivotIndex = partitionMedianOfThree(arr, left, right);
    quickSortMedianOfThree(arr, left, pivotIndex - 1);
    quickSortMedianOfThree(arr, pivotIndex + 1, right);
    return arr;
}

function partitionMedianOfThree(arr, left, right) {
    const mid = Math.floor((left + right) / 2);
    
    // Sort left, mid, right to find the median
    if (arr[left] > arr[mid]) swap(arr, left, mid);
    if (arr[left] > arr[right]) swap(arr, left, right);
    if (arr[mid] > arr[right]) swap(arr, mid, right);
    
    // Place pivot at right - 1 (since right is already >= mid)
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
    
    swap(arr, i, right - 1); // Restore pivot
    return i;
}

/**
 * QuickSort using Random pivot selection to prevent predictable worst-case scenarios.
 */
function quickSortRandom(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return arr;
    
    const pivotIndex = partitionRandom(arr, left, right);
    quickSortRandom(arr, left, pivotIndex - 1);
    quickSortRandom(arr, pivotIndex + 1, right);
    return arr;
}

function partitionRandom(arr, left, right) {
    const randomIndex = Math.floor(Math.random() * (right - left + 1)) + left;
    swap(arr, randomIndex, right); // Move pivot to end
    return partitionInPlace(arr, left, right);
}

// ==========================================
// 3. Iterative QuickSort (Stack-based)
// ==========================================

/**
 * Iterative QuickSort using an explicit stack.
 * Copilot Suggestion: Useful for very large arrays to avoid call-stack limitations (RangeError).
 */
function quickSortIterative(arr) {
    if (arr.length <= 1) return arr;
    
    // Create an auxiliary stack
    const stack = [];
    
    // push initial values of l and h to stack
    stack.push(0);
    stack.push(arr.length - 1);
    
    // Keep popping from stack while is not empty
    while (stack.length > 0) {
        // Pop h and l
        const h = stack.pop();
        const l = stack.pop();
        
        // Set pivot element at its correct position in sorted array
        const p = partitionInPlace(arr, l, h);
        
        // If there are elements on left side of pivot, then push left side to stack
        if (p - 1 > l) {
            stack.push(l);
            stack.push(p - 1);
        }
        
        // If there are elements on right side of pivot, then push right side to stack
        if (p + 1 < h) {
            stack.push(p + 1);
            stack.push(h);
        }
    }
    return arr;
}

// ==========================================
// 4. Generator-based QuickSort (For Animations)
// ==========================================

/**
 * Generator version of in-place QuickSort.
 * Yields current state { arr, compare: [i, j], swap: [i, j], pivot: index }
 * to allow stepping/pausing in the visualization UI.
 */
function* quickSortVisualizer(arr, left = 0, right = arr.length - 1) {
    if (left >= right) return;
    
    // We yield the initial range being sorted
    yield { arr: [...arr], range: [left, right], type: 'range' };
    
    const pivot = arr[right];
    let i = left - 1;
    
    yield { arr: [...arr], pivotIndex: right, type: 'pivot' };
    
    for (let j = left; j < right; j++) {
        yield { arr: [...arr], compare: [j, right], pivotIndex: right, type: 'compare' };
        if (arr[j] < pivot) {
            i++;
            swap(arr, i, j);
            yield { arr: [...arr], swap: [i, j], pivotIndex: right, type: 'swap' };
        }
    }
    
    swap(arr, i + 1, right);
    yield { arr: [...arr], swap: [i + 1, right], type: 'pivot-swap' };
    
    const pivotIndex = i + 1;
    
    yield* quickSortVisualizer(arr, left, pivotIndex - 1);
    yield* quickSortVisualizer(arr, pivotIndex + 1, right);
}

// Export functions if running in Node.js environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        quickSortBasic,
        quickSortInPlace,
        quickSortMedianOfThree,
        quickSortRandom,
        quickSortIterative,
        quickSortVisualizer
    };
}
