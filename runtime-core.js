/**
 * Mohammed Qudaih Portfolio Core Runtime Script
 * Handles the terminal emulator commands and the animated 3D canvas object.
 */

document.addEventListener("DOMContentLoaded", () => {

    // Terminal input/output interactive command logic
    const cliInput = document.getElementById("cli-input");
    const cliDisplay = document.getElementById("cli-output-window");

    if (cliInput && cliDisplay) {
        const commands = {
            help: () => "Available commands: <span class='accent-text' style='color:#4ADE80;'>about</span>, <span class='accent-text' style='color:#4ADE80;'>projects</span>, <span class='accent-text' style='color:#4ADE80;'>clear</span>, <span class='accent-text' style='color:#4ADE80;'>sysinfo</span>",
            about: () => "Host Name: Mohammed Qudaih<br>Focus: Android (Java/Kotlin), Python data & ML pipelines, REST APIs.<br>Also bring hands-on IT support experience &mdash; troubleshooting and endpoint management for 100+ users.",
            projects: () => "Active Modules Found:<br>- crypto-viewer-app [Android / Kotlin, live CoinGecko data]<br>- cyber-threat-detection [Random Forest, 95.2% accuracy]<br>- pizza-analytics-engine [Async pipeline + demand forecasting]",
            sysinfo: () => `System Kernel: V8 OS v2026.07<br>Status: OPERATIONAL<br>Agent: Mozilla UI Connector v5.0`,
            clear: () => {
                cliDisplay.innerHTML = "";
                return "";
            }
        };

        cliInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                const rawInput = cliInput.value.trim();
                const lowerInput = rawInput.toLowerCase();

                if (rawInput === "") return;

                const echoLine = document.createElement("p");
                echoLine.className = "cli-text";
                echoLine.innerHTML = `<span class="prompt">qudaih@sys:~$&gt;</span> ${rawInput}`;
                cliDisplay.appendChild(echoLine);

                const responseLine = document.createElement("p");
                responseLine.className = "cli-response";

                if (commands[lowerInput]) {
                    const output = commands[lowerInput]();
                    if (lowerInput !== "clear") {
                        responseLine.innerHTML = output;
                        cliDisplay.appendChild(responseLine);
                    }
                } else {
                    responseLine.innerHTML = `<span style="color: #ef4444;">Command execution failure: '${rawInput}' not found in runtime registry.</span>`;
                    cliDisplay.appendChild(responseLine);
                }

                cliInput.value = "";
                cliDisplay.scrollTop = cliDisplay.scrollHeight;
            }
        });
    }

    // Interactive 3D knowledge graph on canvas
    //
    // v5: same 3-cluster knowledge graph idea as before, but way denser and
    // switched from "connect anything within X distance" to k-nearest-neighbor
    // connections. That switch matters: distance-threshold connections get
    // exponentially worse as you add nodes (turns into a solid mesh), but
    // k-NN stays sparse no matter how dense the cluster gets, since every
    // node only ever connects to its closest couple neighbors. Also threw in
    // a background dust layer of tiny unconnected points for a starfield feel
    // behind the main structure.
    const canvas = document.getElementById("three-canvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");

        canvas.width = 500;
        canvas.height = 500;

        // Box-Muller transform - gaussian spread so nodes bunch up near their
        // cluster center instead of a uniform blob
        function gaussianRandom() {
            let u = 0, v = 0;
            while (u === 0) u = Math.random();
            while (v === 0) v = Math.random();
            return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        }

        const CLUSTERS = [
            { center: [-0.95, 0.55, 0.15], color: { r: 74, g: 222, b: 128 }, count: 2200 },  // Android / mobile
            { center: [0.95, 0.5, -0.25], color: { r: 56, g: 189, b: 248 }, count: 2200 },   // Data / ML
            { center: [0, -0.95, 0.1], color: { r: 249, g: 115, b: 22 }, count: 2200 }        // Systems / IT
        ];
        const CLUSTER_SPREAD = 0.55;

        const nodes = [];
        CLUSTERS.forEach((cluster, ci) => {
            for (let i = 0; i < cluster.count; i++) {
                const isHub = i === 0;
                // power-law-ish size distribution - mostly small dots with a
                // handful of noticeably bigger ones, closer to how a real star
                // field or galaxy image actually looks than uniform dot sizes
                const sizeRoll = Math.pow(Math.random(), 3);
                nodes.push({
                    baseX: cluster.center[0] + gaussianRandom() * CLUSTER_SPREAD,
                    baseY: cluster.center[1] + gaussianRandom() * CLUSTER_SPREAD,
                    baseZ: cluster.center[2] + gaussianRandom() * CLUSTER_SPREAD,
                    x: 0, y: 0, z: 0,
                    screenX: 0, screenY: 0, perspective: 1,
                    color: cluster.color,
                    clusterIdx: ci,
                    isHub,
                    sizeFactor: isHub ? 2.6 : 0.5 + sizeRoll * 2.2
                });
            }
        });

        // background dust - unconnected, tiny, dim. purely atmosphere, spread
        // wider than the main clusters so it reads as distant haze around the
        // structure rather than more of the same nodes
        const DUST_COUNT = 4500;
        const dust = [];
        for (let i = 0; i < DUST_COUNT; i++) {
            dust.push({
                baseX: gaussianRandom() * 1.5,
                baseY: gaussianRandom() * 1.5,
                baseZ: gaussianRandom() * 1.5,
                x: 0, y: 0, z: 0,
                screenX: 0, screenY: 0, perspective: 1
            });
        }

        // k-nearest-neighbor edges, computed once at load - not per frame.
        // this used to be brute-force (check every node against every other
        // node in its cluster), which was fine at a few hundred nodes but
        // took multiple seconds and visibly froze the page once the cluster
        // counts got into the thousands. swapped to a spatial grid instead:
        // bucket nodes into cells, only check a node against candidates in
        // its own cell + the 26 neighboring cells. same result, way faster,
        // since you're not comparing against nodes on the other side of the
        // cluster that were never going to be a nearest neighbor anyway
        const K_NEAREST = 2;
        const edgeSet = new Set();
        const edges = [];
        function addEdge(i, j) {
            const key = i < j ? `${i}_${j}` : `${j}_${i}`;
            if (!edgeSet.has(key)) {
                edgeSet.add(key);
                edges.push([i, j]);
            }
        }

        function gridKNN(indices, cellSize, k) {
            const grid = new Map();
            const cellKey = (cx, cy, cz) => `${cx}_${cy}_${cz}`;

            indices.forEach((i) => {
                const p = nodes[i];
                const cx = Math.floor(p.baseX / cellSize);
                const cy = Math.floor(p.baseY / cellSize);
                const cz = Math.floor(p.baseZ / cellSize);
                const key = cellKey(cx, cy, cz);
                if (!grid.has(key)) grid.set(key, []);
                grid.get(key).push(i);
            });

            indices.forEach((i) => {
                const p = nodes[i];
                const cx = Math.floor(p.baseX / cellSize);
                const cy = Math.floor(p.baseY / cellSize);
                const cz = Math.floor(p.baseZ / cellSize);

                let candidates = [];
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dz = -1; dz <= 1; dz++) {
                            const key = cellKey(cx + dx, cy + dy, cz + dz);
                            if (grid.has(key)) candidates = candidates.concat(grid.get(key));
                        }
                    }
                }

                const ranked = candidates
                    .filter(j => j !== i)
                    .map(j => {
                        const b = nodes[j];
                        const dx = p.baseX - b.baseX, dy = p.baseY - b.baseY, dz = p.baseZ - b.baseZ;
                        return { j, dist: Math.sqrt(dx * dx + dy * dy + dz * dz) };
                    })
                    .sort((a, b) => a.dist - b.dist)
                    .slice(0, k);

                ranked.forEach(r => addEdge(i, r.j));
            });
        }

        CLUSTERS.forEach((cluster, ci) => {
            const clusterIndices = nodes.map((n, i) => i).filter(i => nodes[i].clusterIdx === ci);
            // cell size tuned relative to the cluster spread - too small and
            // most cells only hold 1-2 points (barely better than brute
            // force), too big and every node ends up checking most of the
            // cluster again
            gridKNN(clusterIndices, CLUSTER_SPREAD * 0.4, K_NEAREST);
        });

        // bridge edges between each cluster's hub - overlap between domains
        const hubIndices = nodes.map((n, i) => i).filter(i => nodes[i].isHub);
        for (let i = 0; i < hubIndices.length; i++) {
            for (let j = i + 1; j < hubIndices.length; j++) {
                addEdge(hubIndices[i], hubIndices[j]);
            }
        }

        const PACKET_COUNT = 14;
        const packets = [];
        for (let i = 0; i < PACKET_COUNT; i++) {
            packets.push({
                edge: edges[Math.floor(Math.random() * edges.length)],
                t: Math.random(),
                speed: 0.0035 + Math.random() * 0.004
            });
        }

        let angleX = 0.35;
        let angleY = 0.35;
        let targetSpeedX = 0.0018;
        let targetSpeedY = 0.003;
        let speedX = 0.0018;
        let speedY = 0.003;

        let isHovered = false;
        let mouseX = 0, mouseY = 0;

        window.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;

            if (cx >= 0 && cx <= canvas.width && cy >= 0 && cy <= canvas.height) {
                isHovered = true;
                mouseX = (cx - canvas.width / 2) / (canvas.width / 2);
                mouseY = (cy - canvas.height / 2) / (canvas.height / 2);

                targetSpeedX = mouseY * 0.026;
                targetSpeedY = mouseX * 0.026;
            } else {
                isHovered = false;
                targetSpeedX = 0.0018;
                targetSpeedY = 0.003;
            }
        });

        function project(list, cosX, sinX, cosY, sinY, distance) {
            list.forEach((p) => {
                const y1 = p.baseY * cosX - p.baseZ * sinX;
                const z1 = p.baseZ * cosX + p.baseY * sinX;
                const x2 = p.baseX * cosY - z1 * sinY;
                const z2 = z1 * cosY + p.baseX * sinY;

                p.x = x2; p.y = y1; p.z = z2;

                const perspective = 1.9 / (distance + p.z);
                p.perspective = perspective;
                p.screenX = p.x * 165 * perspective + canvas.width / 2;
                p.screenY = p.y * 165 * perspective + canvas.height / 2;
            });
        }

        function rotateAndProject() {
            speedX += (targetSpeedX - speedX) * 0.05;
            speedY += (targetSpeedY - speedY) * 0.05;

            angleX += speedX;
            angleY += speedY;

            const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
            const cosY = Math.cos(angleY), sinY = Math.sin(angleY);
            const distance = 2.7;

            project(nodes, cosX, sinX, cosY, sinY, distance);
            project(dust, cosX, sinX, cosY, sinY, distance);
        }

        function renderFrame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            rotateAndProject();

            // dust drawn first, dim and small, so it sits behind everything
            // else as background texture
            dust.forEach((p) => {
                const radius = Math.max(0.4, 0.9 * p.perspective);
                const alpha = Math.min(0.5, Math.max(0.05, (p.z + 1.3) * 0.18));
                ctx.beginPath();
                ctx.arc(p.screenX, p.screenY, radius, 0, 2 * Math.PI);
                ctx.fillStyle = `rgba(242, 239, 233, ${alpha})`;
                ctx.fill();
            });

            // edges batched into one stroke call - stays faint even with more
            // of them since k-NN keeps the total count proportional, not
            // exponential
            ctx.beginPath();
            edges.forEach(([a, b]) => {
                const na = nodes[a], nb = nodes[b];
                ctx.moveTo(na.screenX, na.screenY);
                ctx.lineTo(nb.screenX, nb.screenY);
            });
            ctx.strokeStyle = "rgba(160, 170, 185, 0.16)";
            ctx.lineWidth = 0.6;
            ctx.stroke();

            // nodes, back-to-front, sized off each node's own sizeFactor so
            // the "many different sizes" look holds regardless of depth
            const sortedNodes = [...nodes].sort((a, b) => b.z - a.z);
            sortedNodes.forEach((p) => {
                const radius = Math.max(0.6, p.sizeFactor * p.perspective * 1.3);
                const alpha = Math.min(1.0, Math.max(0.3, (p.z + 1.3) * 0.45 + 0.25));
                const { r, g, b } = p.color;

                ctx.beginPath();
                ctx.arc(p.screenX, p.screenY, radius, 0, 2 * Math.PI);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;

                if (radius > 2.2) {
                    ctx.shadowBlur = radius * 2.8;
                    ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;
                } else {
                    ctx.shadowBlur = 0;
                }
                ctx.fill();
            });
            ctx.shadowBlur = 0;

            // packets riding along their assigned edge
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#F2EFE9";
            packets.forEach((pkt) => {
                pkt.t += pkt.speed;
                if (pkt.t >= 1) {
                    pkt.t = 0;
                    pkt.edge = edges[Math.floor(Math.random() * edges.length)];
                }
                const na = nodes[pkt.edge[0]], nb = nodes[pkt.edge[1]];
                const px = na.screenX + (nb.screenX - na.screenX) * pkt.t;
                const py = na.screenY + (nb.screenY - na.screenY) * pkt.t;

                ctx.beginPath();
                ctx.arc(px, py, 1.8, 0, 2 * Math.PI);
                ctx.fillStyle = "#F2EFE9";
                ctx.fill();
            });
            ctx.shadowBlur = 0;

            requestAnimationFrame(renderFrame);
        }

        renderFrame();
    }
});