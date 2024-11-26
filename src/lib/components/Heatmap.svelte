<script lang="ts">
    import { onMount } from "svelte";
    import { scaleLinear, axisBottom, select } from "d3";
    import { currentTime, writeBack } from "$lib/audioStore";
    import { writable } from "svelte/store";
    import { getColor, loadWordData, filteredWords } from "$lib/dataStore";
    import type { WordData } from "$lib/dataStore";
    import { audio_wrong, audio_extra, audio_missing } from "$lib/dataStore";

    export let projectName: string;
    export let sessionName: string;

    const currentMarkerX = writable(0); // Store to hold the current marker position

    let heatmapContainer: HTMLDivElement;
    let svgElement: SVGSVGElement;

    /**
     * Initializes the heatmap component and handles subscriptions.
     */
    onMount(async () => {
        // Load colors
        audio_wrong.set(localStorage.getItem("audio_wrong") ?? "#CB0700");
        audio_extra.set(localStorage.getItem("audio_extra") ?? "#0094c6");
        audio_missing.set(localStorage.getItem("audio_missing") ?? "#E312AB");

        // Load word data and initialize heatmap visualization
        await loadWordData(projectName, sessionName);
        drawHeatmap($filteredWords);

        // Subscribe to currentTime changes to update marker position
        currentTime.subscribe((time) => {
            const xScale = scaleLinear()
                .domain([0, Math.max(...$filteredWords.map((d) => d.end ?? 0))])
                .range([2, heatmapContainer.clientWidth - 8]);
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
        const height = 95;
        const barHeight = 70;
        const maxTime = Math.max(...data.map((d) => d.end ?? 0));
        const xScale = scaleLinear()
            .domain([0, maxTime])
            .range([2, containerWidth - 8]);

        const svg = select(svgElement).attr("width", containerWidth).attr("height", height);
        svg.selectAll("*").remove();

        const xAxis = axisBottom(xScale)
            // Set tick values every 10 seconds
            .tickValues(Array.from({ length: Math.ceil(maxTime / 10) + 1 }, (_, i) => i * 10))
            .tickFormat((d) => {
                const tickValue = d as number;
                const minutes = Math.floor(tickValue / 60);
                const seconds = tickValue % 60;
                return seconds === 0 ? `${minutes}` : "";
            });

        const axisGroup = svg.append("g").attr("transform", `translate(0, 30)`).call(xAxis);

        axisGroup.selectAll(".tick text").attr("dy", "0.71em").attr("transform", "translate(1, 5)");

        // Make minute ticks longer and 10s ticks shorter
        axisGroup.selectAll(".tick line").attr("y2", (d) => {
            const tickValue = d as number;
            return tickValue % 60 === 0 ? 10 : 5;
        });

        // Mark the end of timeline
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
            .attr("height", barHeight - 30)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));

        // Generate 1-second click area
        const intervalData = Array.from({ length: maxTime }, (_, i) => i);
        // Transparent click area
        svg.selectAll("rect.transparent")
            .data(intervalData)
            .enter()
            .append("rect")
            .attr("x", (d) => xScale(d))
            .attr("y", 28)
            .attr("width", xScale(1) - xScale(0)) //1 second
            .attr("height", barHeight)
            .attr("fill", "rgba(0, 0, 0, 0)")
            .on("click", (event, d) => {
                writeBack.set(true);
                currentTime.set(d);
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

<!-- 
@component
Heatmap Component
This component displays a heatmap visualization of the word data for a given project and session.
The visualization includes a timeline with word data represented as colored rectangles.
Controls are provided to navigate the timeline and select a specific time point. 
-->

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
