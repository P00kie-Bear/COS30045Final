/* =============================================================
   road_users.js — Section 3: Hospitalisations by road user type
   Chart type: Horizontal bar chart, sorted descending
   Data file: data/road_users.csv
   Expected CSV columns: road_user, count
     - road_user: e.g. "Car driver", "Motorcyclist", "Pedal cyclist"
     - count: total hospitalisations across all years
   AI assistance: GitHub Copilot used for D3 scaleBand syntax
   COS30045 Data Visualisation Project
   ============================================================= */

(function () {

  // ---- Constants ----
  const CONTAINER = "#chart-road-users";
  const DATA_PATH = "data/roadusers.csv";

  // Wider left margin to fit road user labels
  const margin = { top: 16, right: 60, bottom: 50, left: 130 };

  const totalWidth  = document.querySelector(CONTAINER).clientWidth || 800;
  // Height is dynamic — calculated after data loads
  const barHeight   = 36;   // px per bar (including gap)
  const barPadding  = 0.35; // D3 scaleBand padding

  const tooltip = d3.select("#tooltip");

  // Colour gradient from dark to light green (darkest = highest value)
  // We'll assign colours by rank after sorting
  const colours = [
  "#3b6d11",
  "#4f7f1d",
  "#639922",
  "#83b43d",
  "#9fc454"
];
  // ---- Load CSV ----
  d3.csv(DATA_PATH).then(function (rawData) {

 const data = rawData
  .map(d => ({
    roaduser: d["Road user"].trim(),
    count: +d["Sum(Hospitalisations)"]
  }))
  .sort((a, b) => b.count - a.count);

    // ---- Dynamic height based on number of categories ----
    const n = data.length;
    const totalHeight = margin.top + margin.bottom + n * barHeight;
    const height = totalHeight - margin.top - margin.bottom;
    const width  = totalWidth  - margin.left - margin.right;


    // ---- Create SVG ----
    const svg = d3.select(CONTAINER)
      .append("svg")
        .attr("width",  totalWidth)
        .attr("height", totalHeight)
        .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .style("width", "100%")
        .style("height", "auto")
      .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // ---- Scales ----
    // Y scale: one band per road user type
    const yScale = d3.scaleBand()
      .domain(data.map(d => d.roaduser))  // already sorted
      .range([0, height])
      .padding(barPadding);

    // X scale: linear from 0 to max count
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.count) * 1.1])
      .range([0, width]);

    // ---- Grid lines (vertical) ----
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${height})`)
      .call(
        d3.axisBottom(xScale)
          .ticks(5)
          .tickSize(-height)
          .tickFormat("")
      )
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll("line")
        .attr("stroke", "#e8ece8")
        .attr("stroke-dasharray", "3,3"));

    // ---- Axes ----
    // Y axis (road user labels)
    svg.append("g")
      .attr("class", "axis")
      .call(d3.axisLeft(yScale))
      // Increase font size for readability
      .selectAll("text")
        .style("font-size", "12px");

    // X axis (count values)
    svg.append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${height})`)
      .call(
        d3.axisBottom(xScale)
          .ticks(5)
          .tickFormat(d => d3.format(",")(d))
      );

    // X axis label
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", height + 44)
      .attr("text-anchor", "middle")
      .style("font-size", "12px")
      .style("fill", "#888")
      .text("Total hospitalisations (2011–2021)");

const bars = svg.selectAll(".bar")
  .data(data)
  .enter()
  .append("rect")
    .attr("class", "bar")
    .attr("y", d => yScale(d.roaduser))
    .attr("height", yScale.bandwidth())
    .attr("x", 0)
    .attr("width", 0)
    .attr("fill", (d, i) => colours[i])
    .attr("rx", 3)
    .style("cursor", "pointer");

bars.transition()
    .duration(600)
    .delay((d, i) => i * 80)
    .attr("width", d => xScale(d.count));

bars
    .on("mouseover", function (event, d) {

        d3.select(this).attr("opacity", 0.8);

        tooltip.classed("visible", true)
            .html(`
                <div class="tooltip-label">${d.roaduser}</div>
                <div>${d3.format(",")(d.count)} hospitalisations</div>
            `);

    })

    .on("mousemove", function (event) {

        tooltip
            .style("left", (event.clientX + 14) + "px")
            .style("top", (event.clientY - 36) + "px");

    })

    .on("mouseout", function () {

        d3.select(this).attr("opacity", 1);

        tooltip.classed("visible", false);

    });

    // ---- Value labels on end of bars ----
    svg.selectAll(".bar-label")
      .data(data)
      .enter()
      .append("text")
        .attr("class", "bar-label")
        .attr("y",  d => yScale(d.roaduser) + yScale.bandwidth() / 2 + 4)
        .attr("x",  d => xScale(d.count) + 6)
        .style("font-size", "11px")
        .style("fill", "#3b6d11")
        .text(d => d3.format(",")(d.count))
        // Animate label alongside bar
        .style("opacity", 0)
        .transition().duration(600).delay((d, i) => i * 80 + 300)
          .style("opacity", 1);

    // ---- Tooltip on bars (re-select after transition) ----
    svg.selectAll(".bar")
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.8);
        tooltip.classed("visible", true)
          .html(`
            <div class="tooltip-label">${d.roaduser}</div>
            <div>${d3.format(",")(d.count)} hospitalisations</div>
          `);
      })
      .on("mousemove", function (event) {
        tooltip
          .style("left", (event.clientX + 14) + "px")
          .style("top",  (event.clientY - 36) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);
        tooltip.classed("visible", false);
      });

  }).catch(function (err) {
    console.error("roadusers.csv failed to load:", err);
    d3.select(CONTAINER)
      .append("p")
      .style("color", "#888")
      .style("font-size", "13px")
      .text("Could not load road user data. Check data/roadusers.csv.");
  });

})();
