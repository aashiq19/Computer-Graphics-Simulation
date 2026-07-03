// ============================================================================
// 1. ALGORITHMIC IMPLEMENTATION ARCHITECTURE (Your Exact Core Logic Engine)
// ============================================================================

function ComputeDDA(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));

    if (steps === 0) {
        return `
        <table>
            <tr>
                <th>Step</th>
                <th>x(0)</th>
                <th>y(0)</th>
                <th>0</th>
                <th>Pixel(x,y)</th>
            </tr>
            <tr>
                <td>0</td>
                <td>${p1.x}</td>
                <td>${p1.y}</td>
                <th>0</th>
                <td>(${p1.x}, ${p1.y})</td>
            </tr>
        </table>`.trim();
    }

    const xIncrement = dx / steps;
    const yIncrement = dy / steps;

    let currentX = p1.x;
    let currentY = p1.y;
    let tmp = steps === Math.abs(dx) ? "y(round off)" : "x(round off)";

    const tableRows = [];
    tableRows.push(`
        <table>
            <tr>
                <th>Step</th>
                <th>x(${+xIncrement.toFixed(2)})</th>
                <th>y(${+yIncrement.toFixed(2)})</th>
                <th>${tmp}</th>
                <th>Pixel(x,y)</th>
            </tr>`);

    for (let i = 0; i <= steps; i++) {
        tableRows.push(`
            <tr>
                <td>${i}</td>
                <td>${+currentX.toFixed(2)}</td>
                <td>${+currentY.toFixed(2)}</td>
                <td>${steps === Math.abs(dx) ? Math.round(currentY) : Math.round(currentX)}</td>
                <td>(${Math.round(currentX)}, ${Math.round(currentY)})</td>
            </tr>`);

        currentX += xIncrement;
        currentY += yIncrement;
    }

    tableRows.push('</table>');
    return tableRows.join('\n');
}

function ComputeMPL(p1, p2) {
    const zoneNum = FindZone(p1, p2);
    const starting = transformToZone0(p1, zoneNum);
    const ending = transformToZone0(p2, zoneNum);

    const dx = ending.x - starting.x;
    const dy = ending.y - starting.y;

    const NE = 2 * dy - 2 * dx;
    const E = 2 * dy;
    let d = 2 * dy - dx;

    const tableRows = [];
    const mapping = formulaToZone0(zoneNum);
    const inverseMapping = formulaFromZone0(zoneNum);

    tableRows.push(`
        <table>
            <tr>
                <th>&delta;x'</th>
                <th>&delta;y'</th>
                <th>D<sub>init</sub></th>
                <th>&Delta;NE=2*&delta;y'-2*&delta;x'</th>
                <th>&Delta;E=2*&delta;y'</th>
                <th>Detected zone</th>
                <th>Zone: ${zoneNum} &rarr; 0</th>
                <th>Zone: 0 &rarr; ${zoneNum}</th>
            </tr>
            <tr>
                <td>${dx}</td>
                <td>${dy}</td>
                <td>${d}</td>
                <td>${NE}</td>
                <td>${E}</td>
                <td>${zoneNum}</td>
                <td>(${mapping[0]}, ${mapping[1]})</td>
                <td>(${inverseMapping[0]}, ${inverseMapping[1]})</td>
            </tr>
        </table>
        <br/>
        <table>
            <tr>
                <th>Step</th>
                <th>x'</th>
                <th>y'</th>
                <th>D</th>
                <th>Choice</th>
                <th>D<sub>updated</sub></th>
                <th>Pixel (Original Zone)</th>
            </tr>`
    );

    let cnt = 0;
    while (starting.x <= ending.x) {
        const org = transformToOriginal(starting, zoneNum);
        const choice = d > 0 ? 'NE' : 'E';
        const dUpdated = d > 0 ? d + NE : d + E;

        tableRows.push(`
            <tr>
                <td>${cnt++}</td>
                <td>${starting.x}</td>
                <td>${starting.y}</td>
                <td>${d}</td>
                <td><strong>${choice}</strong></td>
                <td>${dUpdated}</td>
                <td><strong>(${org.x}, ${org.y})</strong></td>
            </tr>`
        );

        if (starting.x === ending.x) break;

        if (d > 0) {
            starting.x++;
            starting.y++;
        } else {
            starting.x++;
        }
        d = dUpdated;
    }

    tableRows.push('</table>');
    return tableRows.join('\n');
}

function FindZone(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx >= 0 && dy >= 0) return 0;
        if (dx < 0 && dy >= 0) return 3;
        if (dx < 0 && dy < 0) return 4;
        return 7;
    } else {
        if (dx >= 0 && dy >= 0) return 1;
        if (dx < 0 && dy >= 0) return 2;
        if (dx < 0 && dy < 0) return 5;
        return 6;
    }
}

function transformToZone0(p, zone) {
    const { x, y } = p;
    switch (zone) {
        case 0: return { x, y };
        case 1: return { x: y, y: x };
        case 2: return { x: y, y: -x };
        case 3: return { x: -x, y: y };
        case 4: return { x: -x, y: -y };
        case 5: return { x: -y, y: -x };
        case 6: return { x: -y, y: x };
        case 7: return { x, y: -y };
        default: throw new Error(`Invalid zone: ${zone}`);
    }
}

function transformToOriginal(p, zone) {
    const { x, y } = p;
    switch (zone) {
        case 0: return { x, y };
        case 1: return { x: y, y: x };
        case 2: return { x: -y, y: x };
        case 3: return { x: -x, y: y };
        case 4: return { x: -x, y: -y };
        case 5: return { x: -y, y: -x };
        case 6: return { x: y, y: -x };
        case 7: return { x, y: -y };
        default: throw new Error(`Invalid zone: ${zone}`);
    }
}

function formulaToZone0(zone) {
    switch (zone) {
        case 0: return ['x', 'y'];
        case 1: return ['y', 'x'];
        case 2: return ['y', '-x'];
        case 3: return ['-x', 'y'];
        case 4: return ['-x', '-y'];
        case 5: return ['-y', '-x'];
        case 6: return ['-y', 'x'];
        case 7: return ['x', '-y'];
        default: throw new Error(`Invalid zone: ${zone}`);
    }
}

function formulaFromZone0(zone) {
    switch (zone) {
        case 0: return ['x\'', 'y\''];
        case 1: return ['y\'', 'x\''];
        case 2: return ['-y\'', 'x\''];
        case 3: return ['-x\'', 'y\''];
        case 4: return ['-x\'', '-y\''];
        case 5: return ['-y\'', '-x\''];
        case 6: return ['y\'', '-x\''];
        case 7: return ['x\'', '-y\''];
        default: throw new Error(`Invalid zone: ${zone}`);
    }
}

// ============================================================================
// 2. PAN / ZOOM CAMERA GRAPHICS ENGINE
// ============================================================================

const canvas = document.getElementById('rasterCanvas');
const ctx = canvas.getContext('2d');

// State tracking variables
let activePixels = [];
let point1 = { x: 0, y: 0 };
let point2 = { x: 0, y: 0 };

// Infinite viewport settings
let scale = 20; 
let offsetX = 0;
let offsetY = 0;
let isDragging = false;
let startDragX = 0;
let startDragY = 0;

function executePipeline() {
    point1 = { x: parseInt(document.getElementById('p1x').value) || 0, y: parseInt(document.getElementById('p1y').value) || 0 };
    point2 = { x: parseInt(document.getElementById('p2x').value) || 0, y: parseInt(document.getElementById('p2y').value) || 0 };
    const algo = document.getElementById('algo-select').value;

    const tableMarkup = (algo === "DDA") ? ComputeDDA(point1, point2) : ComputeMPL(point1, point2);
    document.getElementById('table-output').innerHTML = tableMarkup;

    activePixels = extractPointsFromHTML(tableMarkup);

    // Auto-center camera around data points on click submission
    autoFocusCamera();
    renderGraph();
}

function extractPointsFromHTML(htmlString) {
    const points = [];
    const regex = /\((-?\d+),\s*(-?\d+)\)/g;
    let match;
    while ((match = regex.exec(htmlString)) !== null) {
        points.push({ x: parseInt(match[1]), y: parseInt(match[2]) });
    }
    return points;
}

function autoFocusCamera() {
    if (activePixels.length === 0) return;

    const allX = [point1.x, point2.x, ...activePixels.map(p => p.x)];
    const allY = [point1.y, point2.y, ...activePixels.map(p => p.y)];
    
    const minX = Math.min(...allX);
    const maxX = Math.max(...allX);
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);

    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    const spanX = Math.max(Math.abs(maxX - minX), 1);
    const spanY = Math.max(Math.abs(maxY - minY), 1);
    
    // Pick scale size dynamically but anchor between legible limits (min 3px, max 40px)
    scale = Math.min(Math.max(canvas.width / (spanX + 6), 3), 40);
    
    // Set offset coordinates to push mathematical middle to the center screen
    offsetX = canvas.width / 2 - midX * scale;
    offsetY = canvas.height / 2 + midY * scale;
}

function renderGraph() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('zoom-indicator').textContent = `Scale: 1 Unit = ${scale.toFixed(1)}px (Drag to Pan / Scroll to Zoom)`;

    // Convert values back to world coordinate systems
    const leftX = Math.floor(-offsetX / scale);
    const rightX = Math.ceil((canvas.width - offsetX) / scale);
    const bottomY = Math.floor((offsetY - canvas.height) / scale);
    const topY = Math.ceil(offsetY / scale);

    // 1. Draw Adaptive Dynamic Sub-grids
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    
    // Only draw grid lines if they're far enough apart to be legible
    if (scale >= 4) {
        for (let x = leftX; x <= rightX; x++) {
            ctx.beginPath();
            ctx.moveTo(x * scale + offsetX, 0);
            ctx.lineTo(x * scale + offsetX, canvas.height);
            ctx.stroke();
        }
        for (let y = bottomY; y <= topY; y++) {
            ctx.beginPath();
            ctx.moveTo(0, offsetY - y * scale);
            ctx.lineTo(canvas.width, offsetY - y * scale);
            ctx.stroke();
        }
    }

    // 2. Draw Main Axis Lines
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    // Y Axis
    ctx.beginPath(); ctx.moveTo(offsetX, 0); ctx.lineTo(offsetX, canvas.height); ctx.stroke();
    // X Axis
    ctx.beginPath(); ctx.moveTo(0, offsetY); ctx.lineTo(canvas.width, offsetY); ctx.stroke();

    // 3. Render Raster Pixels
    ctx.fillStyle = 'rgba(79, 70, 229, 0.75)';
    activePixels.forEach(pixel => {
        const sx = pixel.x * scale + offsetX;
        const sy = offsetY - (pixel.y * scale) - scale;
        
        if (scale >= 4) {
            ctx.fillRect(sx + 0.5, sy + 0.5, scale - 1, scale - 1);
        } else {
            // When zoomed very far out, render sub-pixel points to avoid performance lag
            ctx.fillRect(sx, sy, scale, scale);
        }
    });

    // 4. Vector overlay line path
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = scale > 10 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(point1.x * scale + offsetX + scale / 2, offsetY - (point1.y * scale) - scale / 2);
    ctx.lineTo(point2.x * scale + offsetX + scale / 2, offsetY - (point2.y * scale) - scale / 2);
    ctx.stroke();
}

// ============================================================================
// 3. EVENT LISTENERS (Interactive Navigation Layer)
// ============================================================================

canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    startDragX = e.clientX - offsetX;
    startDragY = e.clientY - offsetY;
    canvas.style.cursor = 'grabbing';
});

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    offsetX = e.clientX - startDragX;
    offsetY = e.clientY - startDragY;
    renderGraph();
});

window.addEventListener('mouseup', () => {
    isDragging = false;
    canvas.style.cursor = 'grab';
});

canvas.style.cursor = 'grab';

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    
    // Zoom ratios
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const newScale = Math.min(Math.max(scale * zoomFactor, 0.5), 150);

    // Zoom centered on the cursor position
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const mathX = (mouseX - offsetX) / scale;
    const mathY = (offsetY - mouseY) / scale;

    scale = newScale;
    offsetX = mouseX - mathX * scale;
    offsetY = mouseY + mathY * scale;

    renderGraph();
}, { passive: false });

document.getElementById('render-btn').addEventListener('click', executePipeline);
window.addEventListener('load', executePipeline);

console.log("This simple project was developed by Aashiq\nGemini was used for fronted");