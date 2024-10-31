<script lang="ts">
    import { onMount } from "svelte";
    import { scaleLinear, axisBottom, select } from "d3";
    import { currentTime, writeBack } from "$lib/audioStore";
    import { writable } from "svelte/store";
    import { getColor, loadWordData, filteredWords } from "$lib/dataStore";
    import type { WordData } from "$lib/dataStore";

    export let projectName: string;
    export let sessionName: string;

    const currentMarkerX = writable(0); // Store to hold the current marker position

    let heatmapContainer: HTMLDivElement;
    let svgElement: SVGSVGElement;

    /**
     * Initializes the heatmap component and handles subscriptions.
     */
    onMount(async () => {
        // Load word data and initialize heatmap visualization
        await loadWordData(projectName, sessionName);
        drawHeatmap($filteredWords);

        // Subscribe to currentTime changes to update marker position
        currentTime.subscribe((time) => {
            const xScale = scaleLinear()
                .domain([0, Math.max(...$filteredWords.map((d) => d.end ?? 0))])
                .range([0, heatmapContainer.clientWidth]);
            currentMarkerX.set(xScale(time));
        });

        // Update heatmap on resize
        window.addEventListener("resize", redraw);
    });

    /**
     * Draws a heatmap visualization based on the provided data.
     * @param {WordData[]} data - The array of WordData objects to visualize.
     */
    function drawHeatmap(data: WordData[]) {
        const containerWidth = heatmapContainer.clientWidth;
        const totalWidth = containerWidth;
        const height = 90;
        const barHeight = 20;

        const xScale = scaleLinear()
            .domain([0, Math.max(...data.map((d) => d.end ?? 0))])
            .range([0, totalWidth]);

        const svg = select(svgElement).attr("width", totalWidth).attr("height", height);
        svg.selectAll("*").remove(); // Clear existing content

        // Draw rectangles representing time intervals (bars)
        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 60)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"))
            .on("click", (event, d: WordData) => {
                if (d.start !== undefined) {
                    writeBack.set(true);
                    currentTime.set(d.start);
                }
            });

        // Add a line to indicate current time
        const currentTimeMarker = svg
            .append("line")
            .attr("class", "current-time-marker")
            .attr("y1", 30)
            .attr("y2", height)
            .attr("stroke", "blue")
            .attr("stroke-width", 2)
            .attr("pointer-events", "none"); // Ensure the line doesn't interfere with mouse events

        // Subscribe to currentMarkerX changes and update marker position
        currentMarkerX.subscribe((xPos) => {
            currentTimeMarker.attr("x1", xPos).attr("x2", xPos);
            autoCenterMarker(xPos); // Auto-center the marker
        });

        const xAxis = axisBottom(xScale).ticks(10);
        svg.append("g").attr("transform", `translate(0, 30)`).call(xAxis);
    }

    /**
     * Auto-centers the heatmap based on the marker position.
     * @param {number} xPos - The x position of the marker.
     */
    function autoCenterMarker(xPos: number) {
        if (heatmapContainer) {
            const containerWidth = heatmapContainer.clientWidth;
            const newScrollLeft = xPos - containerWidth / 2;
            heatmapContainer.scrollLeft = newScrollLeft;
        }
    }

    /**
     * Redraws the heatmap on container resize.
     */
    function redraw() {
        if (heatmapContainer && svgElement) {
            drawHeatmap($filteredWords);
        }
    }
</script>

<div bind:this={heatmapContainer} style="overflow-x: auto;">
    <svg bind:this={svgElement} id="heatmap"></svg>
</div>

<style>
    svg {
        display: block;
    }
</style>
