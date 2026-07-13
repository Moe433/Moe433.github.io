# Mohammed Qudaih // Software Engineer

A terminal-themed portfolio built as a small control-console interface for my projects and skills, instead of a standard scrolling page. Three pages (`index.html`, `matrix.html`, `telemetry.html`) sharing one stylesheet and one runtime script, plus an interactive terminal and an animated canvas centerpiece on the home page.

**Live site:** [moe433.github.io](https://moe433.github.io)
**Contact:** [qudaih@oakland.edu](mailto:qudaih@oakland.edu) &middot; [linkedin.com/in/mohammed-qudaih](https://www.linkedin.com/in/mohammed-qudaih-41b363401/)

## Tech Stack & Domain Competencies

* **Languages:** Java, Kotlin, Python, C++, C#, JavaScript, SQL
* **Mobile:** Android (Java/Kotlin), REST API integration, Retrofit, Kotlin coroutines
* **Data / ML:** Python, pandas, scikit-learn (classification and regression), feature engineering
* **Backend & Web:** Node.js, Express.js, MySQL, RESTful services
* **Infrastructure & IT:** Git/GitHub, Windows/Linux/macOS, Active Directory, SCCM, TCP/IP, DNS, VPN

## Core Portfolio Projects

1. **[Crypto Viewer App](https://github.com/Moe433/crypto-viewer-app)** &mdash; Android app (Kotlin) streaming live prices from the CoinGecko REST API via Retrofit + coroutines, with a RecyclerView/DiffUtil list and a multi-screen list-detail-settings flow.
2. **[Cyber Threat Detection System](https://github.com/Moe433/cyber-threat-detection-project)** &mdash; Random Forest classifier trained on the UNSW-NB15 intrusion dataset (~257k records), 95.2% accuracy after feature engineering on protocol/service frequency and connection state.
3. **[Pizza Analytics Engine](https://github.com/Moe433/pizza_analytics_engine)** &mdash; Async producer-consumer order pipeline (`asyncio.Queue`) feeding a demand forecasting layer built with pandas + scikit-learn. Engineers lag/rolling time-series features, splits chronologically to avoid leaking future data into training, compares Linear Regression against Random Forest by holdout error, and persists the winning model with `joblib`.

All three cards on the projects page, the skill bars on the telemetry page, and the terminal's `projects`/`about` commands are kept in sync with this list &mdash; no placeholder or aspirational tech listed anywhere, everything here is something actually built and pushed.

## The Centerpiece: A Procedural Knowledge Graph

The home page's animated canvas isn't a 3D model or a library (no Three.js) &mdash; it's hand-written 2D canvas code doing its own 3D projection math. It went through a few iterations before landing here:

- **v1:** a rotating torus (donut) made of independent particles.
- **v2:** a torus knot rendered as one continuous stroke.
- **v3:** a geodesic sphere (subdivided icosahedron), color-banded into three zones.
- **v4/v5 (current):** scrapped the rigid geometry entirely for an organic, galaxy-like node graph &mdash; three loose clusters of stars (one per skill domain: Android/mobile, Data/ML, Systems/IT) scattered in 3D space with a gaussian distribution, connected only to their nearest neighbors, plus a dim background dust layer for depth. Small glowing packets continuously travel along the connections to suggest live data flow between clusters.

**Why k-nearest-neighbor instead of distance-threshold connections:** early versions connected any two nodes within a fixed distance of each other. That looks fine at low node counts, but the number of connections grows roughly with the square of the node count, so past a few hundred nodes it turns into a solid, unreadable mesh (and got slow to compute). Switching to "each node connects to its 2 nearest neighbors" keeps the connection count growing linearly with node count instead, so the graph stays visually sparse and readable no matter how dense the star field gets.

**Why a spatial grid instead of brute-force nearest-neighbor search:** finding each node's nearest neighbors by checking it against every other node is O(n&sup2;) and became the actual bottleneck at high density &mdash; benchmarked at ~5.7 seconds for ~6,600 nodes, which would freeze the page on load. Bucketing nodes into a 3D grid and only checking each node against the handful of nodes in its own cell and the 26 neighboring cells cut that to about a quarter of a second, with an identical result.

## Live Environment Deployment

Deployed via GitHub Pages. To clone and run locally:

```bash
# Clone the repo
git clone https://github.com/Moe433/Moe433.github.io.git

# Enter the directory
cd Moe433.github.io

# Open the home page
open index.html
```