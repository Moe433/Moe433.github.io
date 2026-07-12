/**
 * Mohammed Qudaih Portfolio Core Runtime Script
 * Handles the terminal emulator commands and the animated 3D canvas object.
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // Terminal input/output interactive command logic
    const cliInput = document.getElementById("cli-input");
    // FIXED: Updated ID to match 'cli-output-window' from index.html
    const cliDisplay = document.getElementById("cli-output-window");

    if (cliInput && cliDisplay) {
        const commands = {
            help: () => "Available commands: <span class='accent-text' style='color:#4ADE80;'>about</span>, <span class='accent-text' style='color:#4ADE80;'>projects</span>, <span class='accent-text' style='color:#4ADE80;'>clear</span>, <span class='accent-text' style='color:#4ADE80;'>sysinfo</span>",
            about: () => "Host Name: Mohammed Qudaih<br>Focus: Full-Stack / Mobile Engineering (Java, Kotlin) & Machine Learning architectures.",
            projects: () => "Active Modules Found:<br>- threat-detection-ml [ML Classification]<br>- crypto-native-portal [Native Mobile]<br>- pizza-analytics-engine [Async Pipeline & Demand Forecaster]",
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

    // Interactive 3D Torus/Donut particle loop on canvas
    // FIXED: Updated ID to match 'three-canvas' from index.html
    const canvas = document.getElementById("three-canvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        
        // Match canvas coordinate bounds dynamically to the container sizing
        canvas.width = 340;
        canvas.height = 340;
        
        let particles = [];
        const rings = 24;      
        const pointsPerRing = 26; 
        const R = 0.9; // Outer radius
        const r = 0.35; // Inner radius

        // Calculate and plot the shape grid coordinates in 3D space
        for (let i = 0; i < rings; i++) {
            let u = (i / rings) * Math.PI * 2;
            for (let j = 0; j < pointsPerRing; j++) {
                let v = (j / pointsPerRing) * Math.PI * 2;
                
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

        // Tracks mouse position across canvas to alter spin velocity dynamically
        window.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;
            
            if (cx >= 0 && cx <= canvas.width && cy >= 0 && cy <= canvas.height) {
                isHovered = true;
                mouseX = (cx - canvas.width / 2) / (canvas.width / 2);
                mouseY = (cy - canvas.height / 2) / (canvas.height / 2);
                
                targetSpeedX = mouseY * 0.05;
                targetSpeedY = mouseX * 0.05;
            } else {
                isHovered = false;
                targetSpeedX = 0.006;
                targetSpeedY = 0.009;
            }
        });

        // Processes continuous rotation steps on the 3D matrices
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

                // Subtle ripple distorts position slightly when hovered
                if (isHovered) {
                    let factor = Math.sin(idx * 0.05 + angleX * 2) * 0.06;
                    x += mouseX * factor;
                    y += mouseY * factor;
                }

                // X-axis angular rotation
                let y1 = y * cosX - z * sinX;
                let z1 = z * cosX + y * sinX;

                // Y-axis angular rotation
                let x2 = x * cosY - z1 * sinY;
                let z2 = z1 * cosY + x * sinY;

                p.x = x2;
                p.y = y1;
                p.z = z2;
            });
        }

        // Clears canvas, handles depth sort, and draws frame steps
        function renderFrame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            dynamicMatrixTransformation();

            // Simple z-sorting so points in back draw first
            particles.sort((a, b) => b.z - a.z);

            particles.forEach(p => {
                const distance = 2.0;
                const perspective = 1.6 / (distance + p.z);
                
                const screenX = p.x * 120 * perspective + canvas.width / 2;
                const screenY = p.y * 120 * perspective + canvas.height / 2;

                const radius = Math.max(1.2, (p.z + 1.2) * 3.2 * perspective);
                let alpha = Math.min(1.0, Math.max(0.35, (p.z + 1.0) * 0.6 + 0.3));

                ctx.beginPath();
                ctx.arc(screenX, screenY, radius, 0, 2 * Math.PI);
                
                ctx.fillStyle = `rgba(74, 222, 128, ${alpha})`;
                
                // Clear shadows before drawing to fix potential browser canvas lag
                ctx.shadowBlur = radius * 3.0;
                ctx.shadowColor = "#4ADE80";
                
                ctx.fill();
            });

            requestAnimationFrame(renderFrame);
        }
        
        renderFrame();
    }
});