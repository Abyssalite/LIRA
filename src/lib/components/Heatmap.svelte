<script lang="ts">
    import { onMount } from "svelte";
    import { scaleLinear, axisBottom, select } from "d3";
    import { currentTime } from "$lib/audioStore";
    import { writable } from "svelte/store";

    interface WordData {
        word: string;
        status: string;
        similarity?: number;
        comparedTo?: string;
        start?: number;
        end?: number;
        vosk_confidence?: number;
    }

    let filteredWords: WordData[] = [];
    let zoomLevel = 1;

    const currentMarkerX = writable(0); // Store to hold current marker position

    let heatmapContainer: HTMLDivElement;

    /**
     *  Method that runs when the component is mounted.
     */
    onMount(async () => {
        try {
            const response: Response = await fetch("/test.json");
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            const data: WordData[] = await response.json();

            filteredWords = data.filter(
                (item: WordData) =>
                    item.status === "ok" ||
                    item.status === "wrong in audio" ||
                    item.status === "extra in audio"
            );

            drawHeatmap(filteredWords, zoomLevel);
        } catch (error) {
            console.error("Error fetching or processing data: ", error);
            // Optionally, set a state to display an error message in the UI
        }

        // Subscribe to currentTime changes and update marker position
        currentTime.subscribe((time) => {
            const xScale = scaleLinear()
                .domain([0, Math.max(...filteredWords.map((d) => d.end ?? 0))])
                .range([0, 2000 * zoomLevel]);

            currentMarkerX.set(xScale(time));
        });
    });

    /**
     * Get the color based on the word's status.
     *
     * @param status - The status of the word.
     * @returns The color for the word.
     */
    function getColor(status: string): string {
        switch (status) {
            case "extra in audio":
                return "green";
            case "wrong in audio":
                return "red";
            default:
                return "white";
        }
    }

    /**
     * Draws a heatmap visualization based on the provided data.
     * @param {WordData[]} data - The array of WordData objects to visualize.
     * @param {number} zoom - The zoom level of the heatmap. Should be a number greater than 0.
     * @returns {void}
     */
    function drawHeatmap(data: WordData[], zoom: number) {
        const totalWidth = 2000 * zoom; // Adjust total width based on zoom level
        const height = 90;
        const barHeight = 20;

        const xScale = scaleLinear()
            .domain([0, Math.max(...data.map((d) => d.end ?? 0))])
            .range([0, totalWidth]);

        const svg = select("#heatmap").attr("width", totalWidth).attr("height", height);

        svg.selectAll("*").remove(); // Clear existing content

        // Draw rectangles representing time intervals (bars)
        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", (d) => xScale(d.start ?? 0))
            .attr("y", 60) // Adjusted to make room for the time axis
            .attr("width", (d) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight)
            .attr("fill", (d) => getColor(d.status))
            .on("click", (event, d) => {
                if (d.start !== undefined) {
                    currentTime.set(d.start);
                }
            });

        // Add a line to indicate current time
        const currentTimeMarker = svg
            .append("line")
            .attr("class", "current-time-marker")
            .attr("y1", 30) // Adjust position relative to bars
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

        svg.append("g")
            .attr("transform", `translate(0, 30)`) // Adjust to position the axis correctly
            .call(xAxis);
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
     * Zooms the Heatmap based on the slider.
     * @param event - The input event from the zoom range slider.
     */
    function handleZoom(event: Event) {
        const value: number = (event.target as HTMLInputElement).valueAsNumber;
        zoomLevel = value;
        drawHeatmap(filteredWords, zoomLevel);
    }
</script>

<div bind:this={heatmapContainer} style="overflow-x: auto;">
    <svg id="heatmap"></svg>
</div>

<div>
    <label for="zoom">Zoom: </label>
    <input
        type="range"
        id="zoom"
        min="1"
        max="5"
        step="0.1"
        bind:value={zoomLevel}
        on:input={handleZoom}
    />
</div>

<style>
    svg {
        display: block;
    }
    #zoom {
        margin-top: 10px;
    }
</style>
