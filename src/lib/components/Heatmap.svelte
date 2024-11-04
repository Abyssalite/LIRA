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
                .range([2, heatmapContainer.clientWidth]);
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
        const height = 100;
        const barHeight = 100;
        const maxTime = Math.max(...data.map((d) => d.end ?? 0));

        const xScale = scaleLinear().domain([0, maxTime]).range([2, containerWidth]);

        const svg = select(svgElement).attr("width", containerWidth).attr("height", height);
        svg.selectAll("*").remove();

        const xAxis = axisBottom(xScale)
            .ticks(Math.ceil(maxTime / 10))
            .tickFormat((d) => {
                const tickValue = d as number; 
                return tickValue % 60 === 0 ? `${d}` : `${d}`;
            });

        const axisGroup = svg.append("g")
            .attr("transform", `translate(0, 30)`)
            .call(xAxis);

        // After rendering, select and style minute marks in red
        axisGroup.selectAll(".tick text")
            .attr("fill", (d) => {
            const tickValue = d as number;
            return tickValue % 60 === 0 ? "red" : "black";
        });

        svg.append("line")
            .attr("x1", xScale(maxTime))
            .attr("x2", xScale(maxTime))
            .attr("y1", 30)
            .attr("y2", 40)
            .attr("stroke", "black")
            .attr("stroke-width", 2);

        // Draw rectangles representing word data
        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 60)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)) - 1)
            .attr("height", barHeight)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));

        // Transparent click area
        svg.selectAll("rect.transparent")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 29)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)) - 1)
            .attr("height", barHeight)
            .attr("fill", "rgba(0, 0, 0, 0)")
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
            .attr("stroke-width", 2);

        // Subscribe to currentMarkerX changes and update marker position
        currentMarkerX.subscribe((xPos) => {
            currentTimeMarker.attr("x1", xPos).attr("x2", xPos);
        });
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

<div class="heatmap" bind:this={heatmapContainer}>
    <svg bind:this={svgElement}></svg>
</div>

<style>
    svg {
        display: block;
    }
    .heatmap {
        overflow-x: visible;
    }
</style>
