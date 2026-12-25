# OS Visualizer

Open index.html in a modern browser. No installation or internet connection is required.
Choose a topic, edit the sample data and use Step or Play. Drag the slider to revisit a decision.
Final results compare all algorithms on the same input.

## Try it
Open Page replacement and run FIFO with the default three frames. Count the faults.
Switch to Optimal to see how looking ahead reduces the count from 10 to 7.

## Files
- algorithms.js computes the steps and results.
- script.js connects inputs, playback and charts.
- style.css controls the layout and themes.
- test.js runs example checks with the optional command `node test.js`.

## Assumptions
All CPU arrivals are zero. Priority and SJF are non-preemptive. Gantt blocks show exact start and end labels, with minimum widths for readability.
Memory allocation splits holes without deallocation. SCAN starts upward on tracks 0–199.
Banker's safety check assumes all allocated resources are released on completion. An unsafe state alone does not establish deadlock.

## Hosting
Upload the extracted files together at the repository root. Keep index.html beside the CSS and JavaScript files. Enable GitHub Pages for that branch and root directory.
