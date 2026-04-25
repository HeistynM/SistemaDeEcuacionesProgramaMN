// Esperar a que el DOM y Desmos estén listos
window.addEventListener('load', function() {
    console.log('Página completamente cargada');
    if (typeof Desmos !== 'undefined') {
        console.log('API de Desmos cargada correctamente.');
    } else {
        console.error('ERROR: No se pudo cargar Desmos.');
    }
});

// Función auxiliar para redondear a 2 decimales (¡Esta es la que faltaba!)
function roundNum(num) {
    if (isNaN(num)) return 0;
    return Number.isInteger(num) ? num : parseFloat(num.toFixed(2));
}

// ==========================================
// LÓGICA PARA EL SISTEMA 2X2
// ==========================================
function solve2x2() {
    try {
        const a1 = parseFloat(document.getElementById('a1').value);
        const b1 = parseFloat(document.getElementById('b1').value);
        const c1 = parseFloat(document.getElementById('c1').value);
        const a2 = parseFloat(document.getElementById('a2').value);
        const b2 = parseFloat(document.getElementById('b2').value);
        const c2 = parseFloat(document.getElementById('c2').value);

        const method = document.getElementById('method2x2').value;
        let resultDiv = document.getElementById('result2x2');
        let procDiv = document.getElementById('procedimiento2x2');
        let pasosDiv = document.getElementById('pasos2x2');
        
        let x, y;
        let pasos = "";

        let det = a1 * b2 - a2 * b1;
        
        if (det === 0) {
            resultDiv.textContent = 'El sistema no tiene solución única (las rectas son paralelas o superpuestas).';
            procDiv.style.display = 'none';
            draw2x2Graph(a1, b1, c1, a2, b2, c2, null, null);
            return;
        }

        x = (c1 * b2 - c2 * b1) / det;
        y = (a1 * c2 - a2 * c1) / det;

        if (method === 'cramer') {
            let dx = c1 * b2 - c2 * b1;
            let dy = a1 * c2 - a2 * c1;
            pasos += `Método de Cramer:\n\n1. Determinante del sistema (Δ) = (${a1} * ${b2}) - (${a2} * ${b1}) = ${det}\n`;
            pasos += `2. Determinante de x (Δx) = (${c1} * ${b2}) - (${c2} * ${b1}) = ${dx}\n`;
            pasos += `3. Determinante de y (Δy) = (${a1} * ${c2}) - (${a2} * ${c1}) = ${dy}\n`;
            pasos += `4. x = Δx / Δ = ${dx} / ${det} = ${roundNum(x)}\n`;
            pasos += `5. y = Δy / Δ = ${dy} / ${det} = ${roundNum(y)}`;
            resultDiv.textContent = `Solución por Cramer: x = ${roundNum(x)}, y = ${roundNum(y)}`;

        } else if (method === 'sustitucion') {
            pasos += `Método de Sustitución:\n\n1. Despejamos 'x' en la primera ecuación:\n   x = (${c1} - ${b1}y) / ${a1}\n`;
            pasos += `2. Sustituimos 'x' en la segunda ecuación y resolvemos:\n   y = ${roundNum(y)}\n`;
            pasos += `3. Sustituimos 'y' en la primera ecuación para hallar 'x':\n   x = ${roundNum(x)}`;
            resultDiv.textContent = `Solución por Sustitución: x = ${roundNum(x)}, y = ${roundNum(y)}`;

        } else if (method === 'igualacion') {
            pasos += `Método de Igualación:\n\n1. Despejamos 'x' en ambas ecuaciones:\n   Ec 1: x = (${c1} - ${b1}y) / ${a1}\n   Ec 2: x = (${c2} - ${b2}y) / ${a2}\n`;
            pasos += `2. Igualamos y resolvemos para 'y':\n   y = ${roundNum(y)}\n`;
            pasos += `3. Sustituimos 'y' para hallar 'x':\n   x = ${roundNum(x)}`;
            resultDiv.textContent = `Solución por Igualación: x = ${roundNum(x)}, y = ${roundNum(y)}`;

        } else if (method === 'eliminacion') {
            pasos += `Método de Eliminación:\n\n1. Multiplicamos Ec 1 por (${b2}) y Ec 2 por (${-b1})\n`;
            let sumX = roundNum((a1*b2) + (a2*-b1));
            let sumC = roundNum((c1*b2) + (c2*-b1));
            pasos += `2. Sumamos ambas ecuaciones:\n   (${sumX})x = ${sumC}\n`;
            pasos += `3. Despejamos:\n   x = ${roundNum(x)}, y = ${roundNum(y)}`;
            resultDiv.textContent = `Solución por Eliminación: x = ${roundNum(x)}, y = ${roundNum(y)}`;

        } else if (method === 'grafico') {
            pasos += `Método Gráfico:\n\n1. Despejamos 'y' en ambas ecuaciones.\n`;
            pasos += `2. Graficamos ambas rectas.\n`;
            pasos += `3. La intersección es la solución: (${roundNum(x)}, ${roundNum(y)})`;
            resultDiv.textContent = `Solución por Método Gráfico: x = ${roundNum(x)}, y = ${roundNum(y)}`;
        }

        procDiv.style.display = 'block';
        pasosDiv.textContent = pasos;
        draw2x2Graph(a1, b1, c1, a2, b2, c2, x, y);

    } catch (error) {
        console.error(error);
    }
}

function formatEquation(a, b, c) {
    let left = '';
    if (a !== 0) left += (a === 1 ? 'x' : (a === -1 ? '-x' : `${a}x`));
    if (b !== 0) {
        let yTerm = (b === 1 ? 'y' : (b === -1 ? 'y' : `${Math.abs(b)}y`));
        if (left === '') left = (b > 0 ? yTerm : `-${yTerm}`);
        else left += (b > 0 ? `+${yTerm}` : `-${yTerm}`);
    }
    return `${left}=${c}`;
}

function draw2x2Graph(a1, b1, c1, a2, b2, c2, x, y) {
    const elt = document.getElementById('graph2x2');
    if (!elt) return;
    if (window.calculator2x2) window.calculator2x2.destroy();

    window.calculator2x2 = Desmos.GraphingCalculator(elt, { expressions: false, settingsMenu: false, zoomButtons: true });
    
    let eq1 = formatEquation(a1, b1, c1);
    let eq2 = formatEquation(a2, b2, c2);
    
    window.calculator2x2.setExpression({id: 'eq1', latex: eq1, color: Desmos.Colors.RED});
    window.calculator2x2.setExpression({id: 'eq2', latex: eq2, color: Desmos.Colors.BLUE});
    
    if (x !== null && y !== null) {
        window.calculator2x2.setExpression({id: 'sol', latex: `(${x},${y})`, color: Desmos.Colors.GREEN});
    }
}


// ==========================================
// LÓGICA PARA EL SISTEMA 3X3
// ==========================================

function imprimirMatriz(m) {
    return `[ ${roundNum(m[0][0])}\t${roundNum(m[0][1])}\t${roundNum(m[0][2])}\t| ${roundNum(m[0][3])} ]\n` +
           `[ ${roundNum(m[1][0])}\t${roundNum(m[1][1])}\t${roundNum(m[1][2])}\t| ${roundNum(m[1][3])} ]\n` +
           `[ ${roundNum(m[2][0])}\t${roundNum(m[2][1])}\t${roundNum(m[2][2])}\t| ${roundNum(m[2][3])} ]\n`;
}

function solve3x3() {
    try {
        const a1 = parseFloat(document.getElementById('a1_3x3').value);
        const b1 = parseFloat(document.getElementById('b1_3x3').value);
        const c1 = parseFloat(document.getElementById('c1_3x3').value);
        const d1 = parseFloat(document.getElementById('d1_3x3').value);
        const a2 = parseFloat(document.getElementById('a2_3x3').value);
        const b2 = parseFloat(document.getElementById('b2_3x3').value);
        const c2 = parseFloat(document.getElementById('c2_3x3').value);
        const d2 = parseFloat(document.getElementById('d2_3x3').value);
        const a3 = parseFloat(document.getElementById('a3_3x3').value);
        const b3 = parseFloat(document.getElementById('b3_3x3').value);
        const c3 = parseFloat(document.getElementById('c3_3x3').value);
        const d3 = parseFloat(document.getElementById('d3_3x3').value);

        const method = document.getElementById('method3x3').value;
        let resultDiv = document.getElementById('result3x3');
        let procDiv = document.getElementById('procedimiento3x3');
        let pasosDiv = document.getElementById('pasos3x3');

        let det = a1*(b2*c3 - b3*c2) - b1*(a2*c3 - a3*c2) + c1*(a2*b3 - a3*b2);
        
        if (det === 0) {
            resultDiv.textContent = 'El sistema no tiene solución única (el determinante es 0).';
            procDiv.style.display = 'none';
            draw3x3Graph(a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, c3, d3, null, null, null);
            return;
        }

        let x, y, z;
        let pasos = "";
        
        let M = [
            [a1, b1, c1, d1],
            [a2, b2, c2, d2],
            [a3, b3, c3, d3]
        ];

        let Dx = d1*(b2*c3-b3*c2) - b1*(d2*c3-d3*c2) + c1*(d2*b3-d3*b2);
        let Dy = a1*(d2*c3-d3*c2) - d1*(a2*c3-a3*c2) + c1*(a2*d3-a3*d2);
        let Dz = a1*(b2*d3-b3*d2) - b1*(a2*d3-a3*d2) + d1*(a2*b3-a3*b2);
        x = Dx / det;
        y = Dy / det;
        z = Dz / det;

        if (method === 'gauss_simple') {
            pasos += `Método de Gauss Simple:\n\nMatriz Inicial:\n${imprimirMatriz(M)}\n`;
            
            let factor21 = M[1][0] / M[0][0];
            let factor31 = M[2][0] / M[0][0];
            for(let j=0; j<4; j++) {
                M[1][j] -= factor21 * M[0][j];
                M[2][j] -= factor31 * M[0][j];
            }
            pasos += `Paso 1: Hacer ceros en la 1ra columna (R2 - (${roundNum(factor21)})*R1, R3 - (${roundNum(factor31)})*R1)\n${imprimirMatriz(M)}\n`;

            let factor32 = M[2][1] / M[1][1];
            for(let j=0; j<4; j++) {
                M[2][j] -= factor32 * M[1][j];
            }
            pasos += `Paso 2: Hacer cero en la 2da columna (R3 - (${roundNum(factor32)})*R2)\n${imprimirMatriz(M)}\n`;

            pasos += `Paso 3: Sustitución hacia atrás:\n`;
            pasos += `z = ${roundNum(M[2][3])} / ${roundNum(M[2][2])} = ${roundNum(z)}\n`;
            pasos += `y = (${roundNum(M[1][3])} - (${roundNum(M[1][2])}*z)) / ${roundNum(M[1][1])} = ${roundNum(y)}\n`;
            pasos += `x = (${roundNum(M[0][3])} - (${roundNum(M[0][1])}*y) - (${roundNum(M[0][2])}*z)) / ${roundNum(M[0][0])} = ${roundNum(x)}`;

            resultDiv.textContent = `Solución por Gauss Simple: x = ${roundNum(x)}, y = ${roundNum(y)}, z = ${roundNum(z)}`;

        } else if (method === 'gauss_jordan') {
            pasos += `Método de Gauss-Jordan:\n\nMatriz Inicial:\n${imprimirMatriz(M)}\n`;

            let pivote1 = M[0][0];
            for(let j=0; j<4; j++) M[0][j] /= pivote1;
            pasos += `Paso 1: Convertir pivote fila 1 en 1\n${imprimirMatriz(M)}\n`;

            let f21 = M[1][0], f31 = M[2][0];
            for(let j=0; j<4; j++) { M[1][j] -= f21*M[0][j]; M[2][j] -= f31*M[0][j]; }
            pasos += `Paso 2: Ceros en columna 1\n${imprimirMatriz(M)}\n`;

            let pivote2 = M[1][1];
            for(let j=0; j<4; j++) M[1][j] /= pivote2;
            pasos += `Paso 3: Convertir pivote fila 2 en 1\n${imprimirMatriz(M)}\n`;

            let f12 = M[0][1], f32 = M[2][1];
            for(let j=0; j<4; j++) { M[0][j] -= f12*M[1][j]; M[2][j] -= f32*M[1][j]; }
            pasos += `Paso 4: Ceros en columna 2\n${imprimirMatriz(M)}\n`;

            let pivote3 = M[2][2];
            for(let j=0; j<4; j++) M[2][j] /= pivote3;
            pasos += `Paso 5: Convertir pivote fila 3 en 1\n${imprimirMatriz(M)}\n`;

            let f13 = M[0][2], f23 = M[1][2];
            for(let j=0; j<4; j++) { M[0][j] -= f13*M[2][j]; M[1][j] -= f23*M[2][j]; }
            pasos += `Paso 6: Ceros en columna 3 (Matriz Identidad Lograda)\n${imprimirMatriz(M)}\n`;

            resultDiv.textContent = `Solución por Gauss-Jordan: x = ${roundNum(x)}, y = ${roundNum(y)}, z = ${roundNum(z)}`;

        } else if (method === 'eliminacion') {
            pasos += `Método de Eliminación (Cramer 3x3):\n\n`;
            pasos += `Paso 1: Calcular Determinante del Sistema (Δ)\nΔ = ${roundNum(det)}\n\n`;
            pasos += `Paso 2: Calcular Determinante de X (Δx)\nΔx = ${roundNum(Dx)}\n\n`;
            pasos += `Paso 3: Calcular Determinante de Y (Δy)\nΔy = ${roundNum(Dy)}\n\n`;
            pasos += `Paso 4: Calcular Determinante de Z (Δz)\nΔz = ${roundNum(Dz)}\n\n`;
            pasos += `Paso 5: Dividir entre Δ\nx = Δx / Δ = ${roundNum(Dx)} / ${roundNum(det)} = ${roundNum(x)}\n`;
            pasos += `y = Δy / Δ = ${roundNum(Dy)} / ${roundNum(det)} = ${roundNum(y)}\n`;
            pasos += `z = Δz / Δ = ${roundNum(Dz)} / ${roundNum(det)} = ${roundNum(z)}`;

            resultDiv.textContent = `Solución por Eliminación: x = ${roundNum(x)}, y = ${roundNum(y)}, z = ${roundNum(z)}`;
        }

        procDiv.style.display = 'block';
        pasosDiv.textContent = pasos;

        draw3x3Graph(a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, c3, d3, x, y, z);

    } catch (error) {
        console.error(error);
    }
}

function draw3x3Graph(a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, c3, d3, x, y, z) {
    const elt = document.getElementById('graph3x3');
    if (!elt) return;
    if (window.calculator3x3) window.calculator3x3.destroy();
    
    window.calculator3x3 = Desmos.GraphingCalculator(elt, { expressions: false, settingsMenu: false, zoomButtons: true });
    
    let eq1 = formatEquation(a1, b1, d1);
    let eq2 = formatEquation(a2, b2, d2);
    let eq3 = formatEquation(a3, b3, d3);
    
    window.calculator3x3.setExpression({id: 'eq1', latex: eq1, color: Desmos.Colors.RED});
    window.calculator3x3.setExpression({id: 'eq2', latex: eq2, color: Desmos.Colors.BLUE});
    window.calculator3x3.setExpression({id: 'eq3', latex: eq3, color: Desmos.Colors.PURPLE});
    
    if (x !== null && y !== null) {
        window.calculator3x3.setExpression({id: 'sol', latex: `(${x},${y})`, color: Desmos.Colors.GREEN});
    }
}

// ==========================================
// LÓGICA DE NAVEGACIÓN (MENÚ PRINCIPAL)
// ==========================================

function showSolver(type) {
    // Ocultar el menú principal
    document.getElementById('main-menu').classList.add('hidden');
    
    // Mostrar la calculadora elegida
    if (type === '2x2') {
        document.getElementById('solver-2x2').classList.remove('hidden');
    } else if (type === '3x3') {
        document.getElementById('solver-3x3').classList.remove('hidden');
    }
}

function showMenu() {
    // Ocultar ambas calculadoras
    document.getElementById('solver-2x2').classList.add('hidden');
    document.getElementById('solver-3x3').classList.add('hidden');
    
    // Mostrar el menú principal
    document.getElementById('main-menu').classList.remove('hidden');
}