/* =============================================================
   trend.js — Section 1: Hospitalised injuries over time
   Chart type: Line chart with interactive dots
   Data file: data/trend.csv
   Expected CSV columns: year, count
   AI assistance: GitHub Copilot used for D3 transition syntax
   COS30045 Data Visualisation Project
   ============================================================= */

(function () {

  // ---- Constants ----
  const CONTAINER = "#chart-trend";
  const DATA_PATH = "data/trend.csv";

  // Chart margins (space for axes and labels)
  const margin = { top: 20, right: 30, bottom: 50, left: 70 };

  // Get the container's actual width so the chart is responsive
  const totalWidth  = document.querySelector(CONTAINER).clientWidth || 800;
  const totalHeight = 380;
  const width  = totalWidth  - margin.left - margin.right;
  const height = totalHeight - margin.top  - margin.bottom;

  // Grab the shared tooltip div from the HTML
  const tooltip = d3.select("#tooltip");

  // ---- Create SVG ----
  const svg = d3.select(CONTAINER)
    .append("svg")
      .attr("width",  totalWidth)
      .attr("height", totalHeight)
      // Make SVG scale on window resize (viewBox approach)
      .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .style("width", "100%")
      .style("height", "auto")
    .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

  // ---- Load CSV ----
  d3.csv(DATA_PATH).then(function (rawData) {

   console.log(rawData);

const data = rawData.map(d => {
    const keys = Object.keys(d);

    return {
        year: Number(d[keys[0]]),
        count: Number(d[keys[1]])
    };
});

console.log(data);

    // ---- Scales ----
    // X: time scale across years
    const xScale = d3.scaleLinear()
      .domain(d3.extent(data, d => d.year))
      .range([0, width]);

    // Y: linear scale from 0 to max count (with a little padding)
    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.count) * 1.1])
      .range([height, 0]);

    // ---- Grid lines (horizontal, subtle) ----
    svg.append("g")
      .attr("class", "grid")
      .call(
        d3.axisLeft(yScale)
          .ticks(5)
          .tickSize(-width)      // extend ticks across full width
          .tickFormat("")        // no labels — just lines
      )
      .call(g => g.select(".domain").remove())  // remove the axis line
      .call(g => g.selectAll("line")
        .attr("stroke", "#e8ece8")
        .attr("stroke-dasharray", "3,3"));

    // ---- Axes ----
    // X axis — show every year
    svg.append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${height})`)
      .call(
        d3.axisBottom(xScale)
          .ticks(data.length)
          .tickFormat(d3.format("d"))  // no commas on year numbers
      );

    // X axis label
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", height + 44)
      .attr("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "#888")
      .text("Year");

    // Y axis — 5 ticks
    svg.append("g")
      .attr("class", "axis")
      .call(
        d3.axisLeft(yScale)
          .ticks(5)
          .tickFormat(d => d3.format(",")(d))  // add thousands comma
      );

    // Y axis label
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -55)
      .attr("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "#888")
      .text("Hospitalisations");

    // ---- Line path ----
    const line = d3.line()
      .x(d => xScale(d.year))
      .y(d => yScale(d.count))
      .curve(d3.curveMonotoneX);  // smooth but accurate curve

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#639922")
      .attr("stroke-width", 2.5)
      .attr("d", line);

    // ---- Area fill under line (subtle) ----
    const area = d3.area()
      .x(d => xScale(d.year))
      .y0(height)
      .y1(d => yScale(d.count))
      .curve(d3.curveMonotoneX);

    svg.append("path")
      .datum(data)
      .attr("fill", "#e4f0dc")
      .attr("opacity", 0.5)
      .attr("d", area);

    // ---- Interactive dots ----
    svg.selectAll(".dot")
      .data(data)
      .enter()
      .append("circle")
        .attr("class", "dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.count))
        .attr("r", 5)
        .attr("fill", "#fff")
        .attr("stroke", "#639922")
        .attr("stroke-width", 2)
        .style("cursor", "pointer")
        // Hover: show tooltip
        .on("mouseover", function (event, d) {
          // Highlight the hovered dot
          d3.select(this)
            .attr("r", 7)
            .attr("fill", "#639922");

          // Build tooltip content
          tooltip
            .classed("visible", true)
            .html(`
              <div class="tooltip-label">${d.year}</div>
              <div>${d3.format(",")(d.count)} hospitalisations</div>
            `);
        })
        .on("mousemove", function (event) {
          // Keep tooltip near the cursor
          tooltip
            .style("left", (event.clientX + 14) + "px")
            .style("top",  (event.clientY - 36) + "px");
        })
        .on("mouseout", function () {
          // Reset dot
          d3.select(this)
            .attr("r", 5)
            .attr("fill", "#fff");

          tooltip.classed("visible", false);
        });

    // ---- Annotation: 2020 dip label ----
    const dip2020 = data.find(d => d.year === 2020);
    if (dip2020) {
      svg.append("text")
        .attr("x", xScale(dip2020.year) + 8)
        .attr("y", yScale(dip2020.count) - 10)
        .style("font-size", "11px")
        .style("fill", "#3b6d11")
        .text("2020 dip");
    }

  }).catch(function (err) {
    // If CSV fails to load, show a friendly message inside the container
    console.error("trend.csv failed to load:", err);
    d3.select(CONTAINER)
      .append("p")
      .style("color", "#888")
      .style("font-size", "13px")
      .text("Could not load trend data. Check data/trend.csv.");
  });

})();
