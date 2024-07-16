<script lang="ts">
    import { onMount } from "svelte";
    import { scaleLinear, axisBottom, select } from "d3";
    import { currentTime, writeBack } from "$lib/audioStore";
    import { writable } from "svelte/store";
    import { SVELTE_URL } from "$lib/environment";
    export let projectName;
    export let sessionName;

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

    const currentMarkerX = writable(0); // Store to hold current marker position

    let heatmapContainer: HTMLDivElement;
    let svgElement: SVGSVGElement;

    /**
     * Method that runs when the component is mounted.
     */
    onMount(async () => {
        try {
            // Fetch word data from a JSON file
            const url = SVELTE_URL + "/api/v1/fileManager/getJSON";
            const projektName = `${projectName}`;
            const aufnahmeTag = `${sessionName}`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ aufnahmeTag, projektName })
            });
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

            drawHeatmap(filteredWords);
        } catch (error) {
            console.error("Error fetching or processing data: ", error);
            // Optionally, set a state to display an error message in the UI
        }

        // Subscribe to currentTime changes and update marker position
        currentTime.subscribe((time) => {
            const xScale = scaleLinear()
                .domain([0, Math.max(...filteredWords.map((d) => d.end ?? 0))])
                .range([0, heatmapContainer.clientWidth]);

            currentMarkerX.set(xScale(time));
        });
        window.addEventListener("resize", redraw);
    });

    /**
     * Get the color based on the word's status.
     *
     * @param status - The status of the word.
     * @returns The color for the word.
     */
    function getColor(status: string): string {
        switch (status) {
            case "wrong in audio":
                return "#CB0700";
            case "extra in audio":
                return "#0094c6";
            case "missing in audio":
                return "#E312AB";
            default:
                return "#f9fafb";
        }
    }

    /**
     * Draws a heatmap visualization based on the provided data.
     * @param {WordData[]} data - The array of WordData objects to visualize.
     * @param {number} zoom - The zoom level of the heatmap. Should be a number greater than 0.
     * @returns {void}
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
            .attr("x", (d) => xScale(d.start ?? 0))
            .attr("y", 60) // Adjusted to make room for the time axis
            .attr("width", (d) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight)
            .attr("fill", (d) => getColor(d.status))
            .on("click", (event, d) => {
                if (d.start !== undefined) {
                    writeBack.set(true);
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

    // Update heatmap size when the container size changes
    function redraw() {
        if (heatmapContainer && svgElement) {
            drawHeatmap(filteredWords);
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
