/**
 * Mohammed Qudaih Portfolio Core Engine Runtime
 * System Kernel CLI Module Simulation & Visible 3D Toroidal Mesh Matrix
 */

document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // TERMINAL INTERACTIVE COMMAND LOGIC METER
    // ==========================================
    const cliInput = document.getElementById("cli-input");
    const cliDisplay = document.getElementById("cli-display");

    if (cliInput && cliDisplay) {
        const commands = {
            help: () => "Available commands: <span class='accent-text' style='color:#4ADE80;'>about</span>, <span class='accent-text' style='color:#4ADE80;'>projects</span>, <span class='accent-text' style='color:#4ADE80;'>clear</span>, <span class='accent-text' style='color:#4ADE80;'>sysinfo</span>",
            about: () => "Host Name: Mohammed Qudaih<br>Focus: Full-Stack / Mobile Engineering (Java, Kotlin) & Machine Learning architectures.",
            projects: () => "Active Modules Found:<br>- cyber-threat-detection-project [ML Engine]<br>- crypto-viewer-app [Mobile Native]<br>- portfolio-web-engine [Current Node]",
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

    // ==========================================================
    // HIGH-VISIBILITY PRO-LEVEL 3D TOROIDAL VECTOR MESH ENGINE
    // ==========================================================
    const canvas = document.getElementById("cubeCanvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        
        let particles = [];
        const rings = 24;      
        const pointsPerRing = 26; 
        const R = 0.9; // Outer structural major radius
        const r = 0.35; // Inner mesh minor radius

        // Generate a mathematically perfect high-density 3D vector mesh layout
        for (let i = 0; i < rings; i++) {
            let u = (i / rings) * Math.PI * 2;
            for (let j = 0; j < pointsPerRing; j++) {
                let v = (j / pointsPerRing) * Math.PI * 2;
                
                // Parametric torus coordinate algorithms
                let x = (R + r * Math.cos(v)) * Math.cos(u);
                let y = (R + r * Math.cos(v)) * Math.sin(u);
                let z = r * Math.sin(v);

                particles.push({
                    baseX: x,
                    baseY: y,
                    baseZ: z,
                    x: 0, y: 0, z: 0
                });
            }
        }

        let angleX = 0.5;
        let angleY = 0.5;
        let targetSpeedX = 0.006;
        let targetSpeedY = 0.009;
        let speedX = 0.006;
        let speedY = 0.009;
        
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
                
                // Interactive acceleration transformation
                targetSpeedX = mouseY * 0.05;
                targetSpeedY = mouseX * 0.05;
            } else {
                isHovered = false;
                targetSpeedX = 0.006;
                targetSpeedY = 0.009;
            }
        });

        function dynamicMatrixTransformation() {
            speedX += (targetSpeedX - speedX) * 0.05;
            speedY += (targetSpeedY - speedY) * 0.05;
            
            angleX += speedX;
            angleY += speedY;

            const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
            const cosY = Math.cos(angleY), sinY = Math.sin(angleY);

            particles.forEach((p, idx) => {
                let x = p.baseX;
                let y = p.baseY;
                let z = p.baseZ;

                // Reactive fluid spatial wave ripples
                if (isHovered) {
                    let factor = Math.sin(idx * 0.05 + angleX * 2) * 0.06;
                    x += mouseX * factor;
                    y += mouseY * factor;
                }

                // 3D Pitch Axis Rotation
                let y1 = y * cosX - z * sinX;
                let z1 = z * cosX + y * sinX;

                // 3D Yaw Axis Rotation
                let x2 = x * cosY - z1 * sinY;
                let z2 = z1 * cosY + x * sinY;

                p.x = x2;
                p.y = y1;
                p.z = z2;
            });
        }

        function renderFrame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            dynamicMatrixTransformation();

            // Z-Buffering depth configuration pass
            particles.sort((a, b) => b.z - a.z);

            particles.forEach(p => {
                const distance = 2.0;
                const perspective = 1.6 / (distance + p.z);
                
                // Direct viewport centering calculation vectors
                const screenX = p.x * 120 * perspective + canvas.width / 2;
                const screenY = p.y * 120 * perspective + canvas.height / 2;

                // High intensity brightness map scaling
                const radius = Math.max(1.2, (p.z + 1.2) * 3.2 * perspective);
                let alpha = Math.min(1.0, Math.max(0.35, (p.z + 1.0) * 0.6 + 0.3));

                ctx.beginPath();
                ctx.arc(screenX, screenY, radius, 0, 2 * Math.PI);
                
                ctx.fillStyle = `rgba(74, 222, 128, ${alpha})`;
                ctx.shadowBlur = radius * 3.0;
                ctx.shadowColor = "#4ADE80";
                
                ctx.fill();
            });

            requestAnimationFrame(renderFrame);
        }
        
        renderFrame();
    }
});