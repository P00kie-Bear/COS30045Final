/* ============================================================= 
age_sex.js — Hospitalisations by age group and sex COS30045 Data Visualisation Project 
============================================================= */

(function () { const CONTAINER = "#chart-age-sex"; 
    const DATA_PATH = "data/age_sex.csv"; 
    const margin = { top: 20, right: 30, bottom: 60, left: 80 };
    const totalWidth = document.querySelector(CONTAINER).clientWidth || 800; 
    const totalHeight = 450; const width = totalWidth - margin.left - margin.right; 
    const height = totalHeight - margin.top - margin.bottom; 
    const tooltip = d3.select("#tooltip");

    const sexColour = { "Male": "#3b6d11", "Female": "#9fc454" }; 
    // Create SVG 
    const svg = d3.select(CONTAINER) 
     .append("svg") .attr("width", totalWidth) 
     .attr("height", totalHeight) 
     .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`) 
     .style("width", "100%") 
     .style("height", "auto");

     const chart = svg.append("g") 
     .attr("transform", `translate(${margin.left},${margin.top})`);

     d3.csv(DATA_PATH).then(function (rawData) { 
        const data = rawData 
        .map(d => ({ age_group: d["Age group"].trim() === "Aug-16" 
            ? "8-16" 
        : d["Age group"].trim(),
        sex: d["Sex"].trim(),
        count: +d["Sum(Hospitalisations)"]
        }))
        .filter(d => d.sex !== "intersex or indeterminate");

        const ageGroups = [...new Set(data.map(d => d.age_group))];
        const sexes = ["Male", "Female"];

        const x0 = d3.scaleBand()
        .domain(ageGroups) 
        .range([0, width]) 
        .padding(0.2);

        const x1 = d3.scaleBand() 
        .domain(sexes) 
        .range([0, x0.bandwidth()]) 
        .padding(0.1);

        const y = d3.scaleLinear() 
        .domain([0, d3.max(data, d => d.count)]) 
        .nice() 
        .range([height, 0]);

        // X Axis
        chart.append("g") 
        .attr("class", "axis") 
        .attr("transform", `translate(0,${height})`) 
        .call(d3.axisBottom(x0));

        // Y Axis
        chart.append("g")
        .attr("class", "axis") 
        .call
        ( d3.axisLeft(y) 
        .ticks(5) 
        .tickFormat(d3.format(",")) );

        // Y Label
        chart.append("text")
        .attr("transform", "rotate(-90)") 
        .attr("x", -height / 2) 
        .attr("y", -60)
         .attr("text-anchor", "middle") 
         .style("font-size", "12px") 
         .style("fill", "#888") 
         .text("Hospitalisations");

     // Group bars by age group
      const ageGroup = chart.selectAll(".age-group")
      .data(ageGroups) 
      .enter() 
      .append("g") 
      .attr("class", "age-group") 
      .attr("transform", d => `translate(${x0(d)},0)`);

      ageGroup.selectAll("rect")
      .data(age => data.filter(d => d.age_group === age))
      .enter() 
      .append("rect")
       .attr("x", d => x1(d.sex)) 
       .attr("y", height) 
       .attr("width", x1.bandwidth()) 
       .attr("height", 0) 
       .attr("fill", d => sexColour[d.sex]) 
       .attr("rx", 4)

       .on("mouseover", function (event, d) {
        d3.select(this) .attr("opacity", 0.8);

tooltip .classed("visible", true) .html(` <div class="tooltip-label"> 
    ${d.age_group} · ${d.sex} 
    </div> <div> ${d3.format(",")(d.count)} hospitalisations </div> `); })

    .on("mousemove", function (event) 
    { tooltip 
        .style("left", `${event.clientX + 15}px`) 
    .style("top", `${event.clientY - 35}px`);
    })

    .on("mouseout", function () {
        d3.select(this) 
        .attr("opacity", 1); 
        tooltip.classed("visible", false);

        })
    .transition()
    
    .duration(800)
        .attr("y", d => y(d.count)) 
        .attr("height", d => height - y(d.count));

        })
        .catch(function (error) { 
            console.error(error); 
            d3.select(CONTAINER) 
            .append("p") 
            .text("Failed to load age_sex.csv");
            }); })();
