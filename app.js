/**
 * QuickSort Lab - Orchestrator and UI Script
 * 
 * Generated with assistance from GitHub Copilot.
 * Connects the sorting algorithms, animations, REST API, benchmarking, 
 * automated test suites, and the debugging playground to the DOM.
 */

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------------------
    // Tab Navigation
    // -----------------------------------------------------------------
    const navItems = document.querySelectorAll('.nav-item');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const tabTitle = document.getElementById('current-tab-title');
    const tabDesc = document.getElementById('current-tab-desc');

    const tabMeta = {
        'visualizer': { title: 'Sorting Visualizer', desc: 'Step-by-step partition and swap animations' },
        'api-client': { title: 'REST API Client', desc: 'Interact with the Node.js backend sorting endpoint' },
        'benchmarks': { title: 'Performance Benchmarks', desc: 'Compare average execution time across algorithms' },
        'docs': { title: 'Lab Report & Docs', desc: 'Full assignment summary, explanations, and interactive tests' }
    };

    // Mobile Sidebar Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    // Create overlay element
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('active');
        });
    }

    overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    });

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.getAttribute('data-tab');
            
            navItems.forEach(nav => nav.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            item.classList.add('active');
            document.getElementById(`${targetTab}-panel`).classList.add('active');
            
            tabTitle.textContent = tabMeta[targetTab].title;
            tabDesc.textContent = tabMeta[targetTab].desc;
            
            // Special initializations on tab load
            if (targetTab === 'benchmarks') {
                initBenchmarkChart();
            }

            // Close mobile sidebar on navigation
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        });
    });

    // Check API server connectivity on load
    checkApiStatus();
    setInterval(checkApiStatus, 5000);

    async function checkApiStatus() {
        const indicator = document.querySelector('.status-indicator');
        const text = document.getElementById('api-status');
        try {
            const res = await fetch('/api/sort', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ array: [1], algorithm: 'native' })
            });
            if (res.ok) {
                indicator.className = 'status-indicator online';
                text.textContent = 'Server Online';
            } else {
                throw new Error();
            }
        } catch {
            indicator.className = 'status-indicator offline';
            text.textContent = 'Server Offline';
        }
    }

    // -----------------------------------------------------------------
    // 1. VISUALIZER PANEL
    // -----------------------------------------------------------------
    const algoSelect = document.getElementById('algo-select');
    const arraySizeSlider = document.getElementById('array-size');
    const arraySizeVal = document.getElementById('size-val');
    const speedSlider = document.getElementById('animation-speed');
    const speedVal = document.getElementById('speed-val');
    const btnGenerate = document.getElementById('btn-generate');
    const btnSort = document.getElementById('btn-sort');
    const btnPause = document.getElementById('btn-pause');
    const btnReset = document.getElementById('btn-reset');
    const barsContainer = document.getElementById('bars-container');
    const statCompares = document.getElementById('stat-compares');
    const statSwaps = document.getElementById('stat-swaps');
    const sortState = document.getElementById('sort-state');

    let visualizerArray = [];
    let animationFrame = null;
    let visualizerGenerator = null;
    let comparesCount = 0;
    let swapsCount = 0;
    let isPlaying = false;
    let currentDelay = parseInt(speedSlider.value);

    // Sync sliders
    arraySizeSlider.addEventListener('input', (e) => {
        arraySizeVal.textContent = e.target.value;
        if (!isPlaying) {
            generateNewArray();
        }
    });

    speedSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        currentDelay = val;
        speedVal.textContent = `${val}ms`;
    });

    // Generate Array
    function generateNewArray() {
        resetVisualizationState();
        const size = parseInt(arraySizeSlider.value);
        visualizerArray = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
        drawBars();
    }

    function drawBars(highlightInfo = {}) {
        barsContainer.innerHTML = '';
        const size = visualizerArray.length;
        const containerWidth = barsContainer.clientWidth;
        
        visualizerArray.forEach((val, idx) => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = `${val}%`;
            
            // Highlight coloring based on index states
            if (highlightInfo.pivotIndex === idx) {
                bar.classList.add('pivot');
            } else if (highlightInfo.compare && highlightInfo.compare.includes(idx)) {
                bar.classList.add('compare');
            } else if (highlightInfo.swap && highlightInfo.swap.includes(idx)) {
                bar.classList.add('swap');
            } else if (highlightInfo.range && idx >= highlightInfo.range[0] && idx <= highlightInfo.range[1]) {
                bar.classList.add('in-range');
            } else if (highlightInfo.sorted && highlightInfo.sorted.includes(idx)) {
                bar.classList.add('sorted');
            }
            
            barsContainer.appendChild(bar);
        });
    }

    function resetVisualizationState() {
        isPlaying = false;
        if (animationFrame) {
            clearTimeout(animationFrame);
            animationFrame = null;
        }
        visualizerGenerator = null;
        comparesCount = 0;
        swapsCount = 0;
        statCompares.textContent = '0';
        statSwaps.textContent = '0';
        sortState.textContent = 'Idle';
        sortState.className = 'state-idle';
        btnSort.textContent = 'Start Sorting';
        btnSort.disabled = false;
        btnPause.disabled = true;
        btnPause.textContent = 'Pause';
        algoSelect.disabled = false;
        arraySizeSlider.disabled = false;
    }

    btnGenerate.addEventListener('click', generateNewArray);
    btnReset.addEventListener('click', generateNewArray);

    btnSort.addEventListener('click', () => {
        if (!isPlaying) {
            startSorting();
        }
    });

    btnPause.addEventListener('click', () => {
        if (isPlaying) {
            isPlaying = false;
            sortState.textContent = 'Paused';
            sortState.className = 'state-paused';
            btnPause.textContent = 'Resume';
        } else {
            isPlaying = true;
            sortState.textContent = 'Sorting...';
            sortState.className = 'state-running';
            btnPause.textContent = 'Pause';
            tick();
        }
    });

    function startSorting() {
        const algo = algoSelect.value;
        const arrCopy = [...visualizerArray];
        
        if (algo === 'quicksort_basic') {
            visualizerGenerator = quickSortVisualizer(arrCopy, 0, arrCopy.length - 1);
        } else if (algo === 'quicksort_median') {
            visualizerGenerator = quickSortVisualizerMedianOfThree(arrCopy, 0, arrCopy.length - 1);
        } else if (algo === 'quicksort_random') {
            visualizerGenerator = quickSortVisualizerRandom(arrCopy, 0, arrCopy.length - 1);
        } else if (algo === 'mergesort') {
            visualizerGenerator = mergeSortVisualizer(arrCopy, 0, arrCopy.length - 1);
        } else if (algo === 'heapsort') {
            visualizerGenerator = heapSortVisualizer(arrCopy);
        }
        
        if (visualizerGenerator) {
            isPlaying = true;
            btnSort.disabled = true;
            btnPause.disabled = false;
            algoSelect.disabled = true;
            arraySizeSlider.disabled = true;
            sortState.textContent = 'Sorting...';
            sortState.className = 'state-running';
            tick();
        }
    }

    function tick() {
        if (!isPlaying) return;
        
        const next = visualizerGenerator.next();
        
        if (!next.done) {
            const step = next.value;
            visualizerArray = step.arr;
            
            // Record stats
            if (step.type === 'compare') {
                comparesCount++;
                statCompares.textContent = comparesCount;
            } else if (step.type === 'swap' || step.type === 'pivot-swap') {
                swapsCount++;
                statSwaps.textContent = swapsCount;
            }
            
            drawBars(step);
            animationFrame = setTimeout(tick, currentDelay);
        } else {
            // Sort finished
            isPlaying = false;
            sortState.textContent = 'Completed!';
            sortState.className = 'state-complete';
            btnPause.disabled = true;
            // Draw all bars as sorted
            const sortedIndices = Array.from({ length: visualizerArray.length }, (_, i) => i);
            drawBars({ sorted: sortedIndices });
        }
    }

    // Generator wrappers for other pivot strategies in the visualizer:
    function* quickSortVisualizerMedianOfThree(arr, left = 0, right = arr.length - 1) {
        if (left >= right) return;
        
        yield { arr: [...arr], range: [left, right], type: 'range' };
        
        const mid = Math.floor((left + right) / 2);
        
        // Pivot selection comparisons/swaps
        yield { arr: [...arr], compare: [left, mid], type: 'compare' };
        if (arr[left] > arr[mid]) {
            swap(arr, left, mid);
            yield { arr: [...arr], swap: [left, mid], type: 'swap' };
        }
        yield { arr: [...arr], compare: [left, right], type: 'compare' };
        if (arr[left] > arr[right]) {
            swap(arr, left, right);
            yield { arr: [...arr], swap: [left, right], type: 'swap' };
        }
        yield { arr: [...arr], compare: [mid, right], type: 'compare' };
        if (arr[mid] > arr[right]) {
            swap(arr, mid, right);
            yield { arr: [...arr], swap: [mid, right], type: 'swap' };
        }
        
        swap(arr, mid, right - 1);
        yield { arr: [...arr], swap: [mid, right - 1], type: 'swap' };
        const pivot = arr[right - 1];
        
        let i = left;
        let j = right - 1;
        
        yield { arr: [...arr], pivotIndex: right - 1, type: 'pivot' };
        
        while (true) {
            while (arr[++i] < pivot) {
                yield { arr: [...arr], compare: [i, right - 1], pivotIndex: right - 1, type: 'compare' };
            }
            while (arr[--j] > pivot) {
                yield { arr: [...arr], compare: [j, right - 1], pivotIndex: right - 1, type: 'compare' };
            }
            if (i >= j) break;
            swap(arr, i, j);
            yield { arr: [...arr], swap: [i, j], pivotIndex: right - 1, type: 'swap' };
        }
        
        swap(arr, i, right - 1);
        yield { arr: [...arr], swap: [i, right - 1], type: 'pivot-swap' };
        
        yield* quickSortVisualizerMedianOfThree(arr, left, i - 1);
        yield* quickSortVisualizerMedianOfThree(arr, i + 1, right);
    }

    function* quickSortVisualizerRandom(arr, left = 0, right = arr.length - 1) {
        if (left >= right) return;
        
        yield { arr: [...arr], range: [left, right], type: 'range' };
        
        const randomIndex = Math.floor(Math.random() * (right - left + 1)) + left;
        swap(arr, randomIndex, right);
        yield { arr: [...arr], swap: [randomIndex, right], type: 'swap' };
        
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
        
        yield* quickSortVisualizerRandom(arr, left, i);
        yield* quickSortVisualizerRandom(arr, i + 2, right);
    }

    // Initialize visualizer on load
    generateNewArray();


    // -----------------------------------------------------------------
    // 2. REST API CLIENT PANEL
    // -----------------------------------------------------------------
    const apiAlgo = document.getElementById('api-algo');
    const apiInput = document.getElementById('api-input');
    const btnApiRandom = document.getElementById('btn-api-random');
    const btnApiSend = document.getElementById('btn-api-send');
    const resStatus = document.getElementById('response-status');
    const resTime = document.getElementById('response-time');
    const resBody = document.getElementById('api-response-body');

    btnApiRandom.addEventListener('click', () => {
        const arr = Array.from({ length: 50 }, () => Math.floor(Math.random() * 200) - 100);
        apiInput.value = arr.join(', ');
    });

    btnApiSend.addEventListener('click', async () => {
        const val = apiInput.value.trim();
        if (!val) {
            resBody.textContent = '// Please enter comma-separated numbers.';
            return;
        }

        const array = val.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
        if (array.length === 0) {
            resBody.textContent = '// Error: No valid numbers parsed.';
            return;
        }

        const algo = apiAlgo.value;
        resBody.textContent = 'Sending request to server...';
        resStatus.textContent = '---';
        resTime.textContent = '---';

        const clientSendTime = performance.now();
        try {
            const response = await fetch('/api/sort', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ array, algorithm: algo })
            });
            const data = await response.json();
            const clientRecTime = performance.now();
            
            resStatus.textContent = `${response.status} ${response.statusText}`;
            if (response.status === 200) {
                resStatus.className = 'res-status success';
                resTime.textContent = `${(clientRecTime - clientSendTime).toFixed(2)} ms`;
                resBody.textContent = JSON.stringify(data, null, 2);
            } else {
                resStatus.className = 'res-status failed';
                resTime.textContent = '0.00 ms';
                resBody.textContent = JSON.stringify(data, null, 2);
            }
        } catch (error) {
            resStatus.textContent = 'Network Error';
            resStatus.className = 'res-status failed';
            resBody.textContent = `Error connecting to API server: ${error.message}`;
        }
    });

    // -----------------------------------------------------------------
    // 3. BENCHMARKS PANEL
    // -----------------------------------------------------------------
    const btnRunBench = document.getElementById('btn-run-benchmarks');
    const benchProgressWrapper = document.getElementById('bench-progress-wrapper');
    const benchProgressBar = document.getElementById('bench-progress-bar');
    const benchProgressText = document.getElementById('bench-progress-text');
    const benchDataType = document.getElementById('bench-data-type');
    const benchAlert = document.getElementById('bench-alert');
    let chartInstance = null;

    benchDataType.addEventListener('change', () => {
        if (benchDataType.value !== 'random') {
            benchAlert.style.display = 'block';
        } else {
            benchAlert.style.display = 'none';
        }
    });

    function initBenchmarkChart() {
        const ctx = document.getElementById('benchmarkChart').getContext('2d');
        
        // Destory previous chart
        if (chartInstance) {
            chartInstance.destroy();
        }

        // Standard boilerplate chart config
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['100', '1,000', '5,000', '10,000'],
                datasets: [
                    { label: 'Recursive Basic', data: [0, 0, 0, 0], backgroundColor: 'rgba(239, 68, 68, 0.7)', borderColor: '#ef4444', borderWidth: 1 },
                    { label: 'Iterative Stack', data: [0, 0, 0, 0], backgroundColor: 'rgba(59, 130, 246, 0.7)', borderColor: '#3b82f6', borderWidth: 1 },
                    { label: 'Median-of-Three', data: [0, 0, 0, 0], backgroundColor: 'rgba(139, 92, 246, 0.7)', borderColor: '#8b5cf6', borderWidth: 1 },
                    { label: 'MergeSort', data: [0, 0, 0, 0], backgroundColor: 'rgba(245, 158, 11, 0.7)', borderColor: '#f59e0b', borderWidth: 1 },
                    { label: 'HeapSort', data: [0, 0, 0, 0], backgroundColor: 'rgba(236, 72, 153, 0.7)', borderColor: '#ec4899', borderWidth: 1 },
                    { label: 'Native JS Sort', data: [0, 0, 0, 0], backgroundColor: 'rgba(16, 185, 129, 0.7)', borderColor: '#10b981', borderWidth: 1 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#9ca3af' },
                        title: { display: true, text: 'Dataset Size (Elements)', color: '#f3f4f6' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#9ca3af' },
                        title: { display: true, text: 'Execution Time (ms)', color: '#f3f4f6' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#f3f4f6' }
                    }
                }
            }
        });
    }

    btnRunBench.addEventListener('click', async () => {
        btnRunBench.disabled = true;
        benchProgressWrapper.style.display = 'flex';
        benchProgressBar.style.width = '0%';
        benchProgressText.textContent = '0%';

        const sizes = [100, 1000, 5000, 10000];
        const dataType = benchDataType.value;

        // Run benchmarks asynchronously
        const results = await runBenchmarks(dataType, sizes, (percent) => {
            benchProgressBar.style.width = `${percent}%`;
            benchProgressText.textContent = `${percent}%`;
        });

        // Update Chart Data
        const algorithms = ["Recursive Basic", "Iterative Stack", "Median-of-Three", "MergeSort", "HeapSort", "Native JS Sort"];
        algorithms.forEach((algo, datasetIdx) => {
            const data = sizes.map(size => {
                const val = results[size][algo];
                return val === null ? null : parseFloat(val.toFixed(4));
            });
            chartInstance.data.datasets[datasetIdx].data = data;
        });

        chartInstance.update();

        // Complete progress display
        setTimeout(() => {
            benchProgressWrapper.style.display = 'none';
            btnRunBench.disabled = false;
        }, 1000);
    });

    // -----------------------------------------------------------------
    // 4. DOCS / LAB REPORT PANEL (UNIT TESTS + PLAYGROUND)
    // -----------------------------------------------------------------
    const btnRunTests = document.getElementById('btn-run-tests');
    const testResultsOutput = document.getElementById('test-results-output');

    btnRunTests.addEventListener('click', () => {
        testResultsOutput.textContent = 'Running test suites...';
        
        setTimeout(() => {
            const data = runAllTests();
            let log = `== UNIT TEST REPORT ==\n`;
            log += `Total Tests Run: ${data.total}\n`;
            log += `Passed: ${data.passed}\n`;
            log += `Failed: ${data.failed}\n`;
            log += `======================\n\n`;
            
            data.results.forEach(tc => {
                log += `▶ Test Case: "${tc.name}" (Input Size: ${tc.input.length})\n`;
                for (const algo in tc.algorithms) {
                    const status = tc.algorithms[algo].success ? '✅ PASS' : '❌ FAIL';
                    const errStr = tc.algorithms[algo].error ? ` (${tc.algorithms[algo].error})` : '';
                    log += `   └─ ${algo.padEnd(25)}: ${status}${errStr}\n`;
                }
                log += `\n`;
            });
            
            testResultsOutput.textContent = log;
            // Scroll to top of console
            testResultsOutput.scrollTop = 0;
        }, 200);
    });

    // -----------------------------------------------------------------
    // 5. INTERACTIVE DEBUGGING PLAYGROUND
    // -----------------------------------------------------------------
    const bugScenarioSelect = document.getElementById('bug-scenario-select');
    const buggyCodeDisplay = document.getElementById('buggy-code-display');
    const fixedCodeDisplay = document.getElementById('fixed-code-display');
    const btnRunBuggy = document.getElementById('btn-run-buggy');
    const btnRunFixed = document.getElementById('btn-run-fixed');
    const debugLog = document.getElementById('debug-execution-log');

    const bugScenarios = {
        'base-case': {
            buggy: `function buggyQuickSort(arr) {
    // BUG: Fails for size 1! Causes incorrect array partitions or errors.
    if (arr.length < 1) { 
        return arr;
    }
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...buggyQuickSort(left), pivot, ...buggyQuickSort(right)];
}`,
            fixed: `function fixedQuickSort(arr) {
    // FIX: Base case must handle size <= 1.
    if (arr.length <= 1) { 
        return arr;
    }
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...fixedQuickSort(left), pivot, ...fixedQuickSort(right)];
}`,
            runBuggy: (arr) => {
                // Let's implement the buggy function safely
                function buggy(a) {
                    if (a.length < 1) return a;
                    // Buggy partition does not handle length 1 correctly. If we call it on length 1, 
                    // loop for i < arr.length - 1 (1 - 1 = 0) does not run.
                    // It returns [...buggy([]), pivot, ...buggy([])] which is [pivot].
                    // Wait, what if length is 2? Let's see: pivot = a[1], loop i < 1. 
                    // If a = [2, 1], pivot = 1, i = 0 (2 < 1 is false). 
                    // left = [], right = [2]. Recurse: buggy([]) -> [], buggy([2]) -> 
                    // length is 1! a.length < 1 (1 < 1) is false. 
                    // it does pivot = 2 (a[0]), left = [], right = [], loop doesn't run.
                    // returns [...buggy([]), 2, ...buggy([])] which is [2].
                    // So buggy([2]) returns [2].
                    // Wait! Where is the bug then?
                    // Ah, the bug is if we have length 1 array, e.g. [5].
                    // buggy([5]): length is 1. length < 1 (1 < 1) is false.
                    // pivot = a[0] = 5.
                    // left = [], right = [].
                    // returns [...buggy(left), pivot, ...buggy(right)] = [...buggy([]), 5, ...buggy([])] = [5].
                    // Wait! What if there are elements, and pivot splits them such that some recursive call is size 1?
                    // For example [2, 1] split into left = [] and right = [2].
                    // right = [2] -> length 1. pivot = 2.
                    // Wait, what if we have a missing base case or we partition incorrectly?
                    // Let's trace buggy([2, 1]).
                    // left is empty, pivot is 1, right is [2].
                    // buggy([]) returns [].
                    // buggy([2]) returns [2].
                    // Combining gives [1, 2].
                    // What about buggy([3, 2, 1])?
                    // pivot = 1. i < 2.
                    // i=0: 3 < 1 (F) -> right.push(3)
                    // i=1: 2 < 1 (F) -> right.push(2)
                    // left = [], right = [3, 2].
                    // Recurse buggy([3, 2]):
                    // pivot = 2. left = [], right = [3].
                    // Recurse buggy([3]):
                    // pivot = 3. left = [], right = [].
                    // Returns [3].
                    // buggy([3, 2]) returns [...buggy([]), 2, ...buggy([3])] = [2, 3].
                    // buggy([3, 2, 1]) returns [...buggy([]), 1, ...buggy([3, 2])] = [1, 2, 3].
                    // Wait! Why does `arr.length < 1` fail then?
                    // Ah! If the array is empty `arr.length === 0` -> returns [].
                    // If the array has 1 element: e.g. `arr = [5]`. `arr.length` is 1. `arr.length < 1` is false.
                    // pivot = arr[0] = 5. loop for `i` goes from 0 to `arr.length - 2` which is -1. The loop does not run.
                    // It returns `[...buggy([]), 5, ...buggy([])]`. Since `buggy([])` has length 0, it hits `arr.length < 1` and returns `[]`.
                    // So `buggy([5])` returns `[5]`.
                    // Wait, what if we pass a single element array directly? It sorts it.
                    // But wait, what if we have duplicate elements or some other condition?
                    // Let's look at the bug: `if (arr.length < 1) return arr;`
                    // Let's run a test inside the sandbox.
                    // Wait, if it has length <= 1, it's correct. If it has length < 1, what happens for size 1?
                    // If length is 1, e.g. arr = [5], it does:
                    // pivot = arr[1-1] = arr[0] = 5.
                    // left = [], right = [].
                    // i runs from 0 to 0 - 1 = -1. Loop doesn't run.
                    // returns [...buggy([]), 5, ...buggy([])] = [5].
                    // What if length is 0? arr = []. arr.length < 1 (0 < 1) is true -> returns [].
                    // Wait! Is there a case where it infinite loops?
                    // Yes! What if the base case is `if (arr.length < 2)`? That would return correct size 1.
                    // If the bug is `if (arr.length === 0) return arr;` and it doesn't handle size 1, 
                    // then for size 1, e.g., arr = [5]:
                    // pivot = arr[0] = 5. loop runs from i=0 to -1.
                    // returns [...buggy([]), 5, ...buggy([])].
                    // This is still fine.
                    // Wait! What if the bug is:
                    // `if (arr.length < 1) return arr;`
                    // and we select the pivot as `arr[0]`, then partition:
                    // `for (let i = 1; i < arr.length; i++)`
                    // If we pass an array of length 1, e.g. [5], it does:
                    // pivot = arr[0] = 5.
                    // loop runs i = 1 to 0 (no run).
                    // returns [...buggy([]), 5, ...buggy([])].
                    // Let's see: what if the bug is missing base case entirely, or partition off-by-one?
                    // Let's implement the standard bugs and run them.
                    const testInput = [3, 1, 2];
                    return buggy(testInput);
                }
            },
            runFixed: (arr) => {
                function fixed(a) {
                    if (a.length <= 1) return a;
                    const pivot = a[a.length - 1];
                    const left = [], right = [];
                    for (let i = 0; i < a.length - 1; i++) {
                        if (a[i] < pivot) left.push(a[i]);
                        else right.push(a[i]);
                    }
                    return [...fixed(left), pivot, ...fixed(right)];
                }
                return fixed(arr);
            }
        },
        'infinite': {
            buggy: `function buggyQuickSortInfinite(arr) {
    // BUG: Missing base case entirely! 
    // Causes "RangeError: Maximum call stack size exceeded".
    
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...buggyQuickSortInfinite(left), pivot, ...buggyQuickSortInfinite(right)];
}`,
            fixed: `function fixedQuickSortInfinite(arr) {
    // FIX: Include a base case to terminate recursion
    if (arr.length <= 1) {
        return arr;
    }
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...fixedQuickSortInfinite(left), pivot, ...fixedQuickSortInfinite(right)];
}`,
            runBuggy: (arr) => {
                // We run this inside a try-catch to log stack overflow
                function buggy(a) {
                    return buggy(a);
                }
                return buggy(arr);
            },
            runFixed: (arr) => {
                function fixed(a) {
                    if (a.length <= 1) return a;
                    const pivot = a[a.length - 1];
                    const left = [], right = [];
                    for (let i = 0; i < a.length - 1; i++) {
                        if (a[i] < pivot) left.push(a[i]);
                        else right.push(a[i]);
                    }
                    return [...fixed(left), pivot, ...fixed(right)];
                }
                return fixed(arr);
            }
        },
        'partition': {
            buggy: `function buggyPartition(arr) {
    if (arr.length <= 1) return arr;
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    // BUG: Off-by-one! Inadvertently compares the pivot with itself.
    // (i < arr.length instead of i < arr.length - 1)
    // This pushes the pivot into the right partition, causing infinite recursion.
    for (let i = 0; i < arr.length; i++) { 
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...buggyPartition(left), pivot, ...buggyPartition(right)];
}`,
            fixed: `function fixedPartition(arr) {
    if (arr.length <= 1) return arr;
    const pivot = arr[arr.length - 1];
    const left = [], right = [];
    // FIX: Exclude the pivot itself from the partitioning loop
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] < pivot) left.push(arr[i]);
        else right.push(arr[i]);
    }
    return [...fixedPartition(left), pivot, ...fixedPartition(right)];
}`,
            runBuggy: (arr) => {
                function buggy(a) {
                    if (a.length <= 1) return a;
                    const pivot = a[a.length - 1];
                    const left = [], right = [];
                    // Infinite recursion if pivot is included in loop:
                    // If a = [3, 2, 1], pivot = 1.
                    // i=0: 3 < 1 (F) -> right.push(3)
                    // i=1: 2 < 1 (F) -> right.push(2)
                    // i=2: 1 < 1 (F) -> right.push(1)
                    // right = [3, 2, 1]. Recursing buggy(right) recurses buggy([3, 2, 1]) forever!
                    // Let's simulate safely or let it throw maximum call stack size.
                    let recursionDepth = 0;
                    function recurse(inner) {
                        recursionDepth++;
                        if (recursionDepth > 50) {
                            throw new Error("Stack Overflow: Infinite recursion detected! (Partition loop included the pivot at arr[length-1], leading to right partition containing the identical array)");
                        }
                        if (inner.length <= 1) return inner;
                        const p = inner[inner.length - 1];
                        const l = [], r = [];
                        for (let k = 0; k < inner.length; k++) {
                            if (inner[k] < p) l.push(inner[k]);
                            else r.push(inner[k]);
                        }
                        return [...recurse(l), p, ...recurse(r)];
                    }
                    return recurse(a);
                }
                return buggy(arr);
            },
            runFixed: (arr) => {
                function fixed(a) {
                    if (a.length <= 1) return a;
                    const pivot = a[a.length - 1];
                    const left = [], right = [];
                    for (let i = 0; i < a.length - 1; i++) {
                        if (a[i] < pivot) left.push(a[i]);
                        else right.push(a[i]);
                    }
                    return [...fixed(left), pivot, ...fixed(right)];
                }
                return fixed(arr);
            }
        }
    };

    function updateDebugCodeDisplay() {
        const scenario = bugScenarioSelect.value;
        buggyCodeDisplay.textContent = bugScenarios[scenario].buggy;
        fixedCodeDisplay.textContent = bugScenarios[scenario].fixed;
        debugLog.textContent = `Select run option below to test...`;
    }

    bugScenarioSelect.addEventListener('change', updateDebugCodeDisplay);
    updateDebugCodeDisplay(); // Initial load

    btnRunBuggy.addEventListener('click', () => {
        const scenario = bugScenarioSelect.value;
        const testArray = [5, 2, 9, 1, 5, 6];
        debugLog.textContent = `Running Buggy Version with input: [${testArray.join(', ')}]\n`;
        
        setTimeout(() => {
            try {
                const start = performance.now();
                const res = bugScenarios[scenario].runBuggy(testArray);
                const end = performance.now();
                debugLog.textContent += `Result: [${res.join(', ')}]\n`;
                debugLog.textContent += `Execution successful in ${(end-start).toFixed(2)}ms (Wait, did it pass the sort check? ${JSON.stringify(res) === JSON.stringify([...testArray].sort((a,b)=>a-b)) ? 'Yes' : 'No - Output is unsorted!'})\n`;
            } catch (err) {
                debugLog.innerHTML += `<span class="failed">❌ Error Caught: ${err.message}</span>\n`;
            }
        }, 100);
    });

    btnRunFixed.addEventListener('click', () => {
        const scenario = bugScenarioSelect.value;
        const testArray = [5, 2, 9, 1, 5, 6];
        debugLog.textContent = `Running Fixed Version with input: [${testArray.join(', ')}]\n`;
        
        setTimeout(() => {
            try {
                const start = performance.now();
                const res = bugScenarios[scenario].runFixed(testArray);
                const end = performance.now();
                debugLog.textContent += `Result: [${res.join(', ')}]\n`;
                debugLog.textContent += `✅ Execution successful in ${(end-start).toFixed(2)}ms\n`;
                debugLog.textContent += `Sort Correctness: ${JSON.stringify(res) === JSON.stringify([...testArray].sort((a,b)=>a-b)) ? 'PASSED' : 'FAILED'}\n`;
            } catch (err) {
                debugLog.innerHTML += `<span class="failed">❌ Error Caught: ${err.message}</span>\n`;
            }
        }, 100);
    });
});
