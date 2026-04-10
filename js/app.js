/**
 * SISTEMA DE FACTURACIÓN PROFESIONAL - PARAGUAY
 * Desarrollado en HTML5 + CSS3 + JavaScript Vanilla (Sin frameworks ni librerías)
 * 
 * Características:
 * - Facturación dinámica
 * - Cálculos automáticos
 * - Formato de moneda paraguaya (₲)
 * - Exportación a PDF con window.print()
 * - Validaciones completas
 * - Datos reales de Paraguay
 */

// ============================================
// VARIABLES GLOBALES
// ============================================
let facturasActivas = [];
let contadorFacturas = 0;
const numeroFacturaBase = 1000;

// ============================================
// DATOS DE EJEMPLO - FACTURAS REALES PARAGUAY
// ============================================
const facturasEjemplo = [
    {
        cliente: {
            nombre: "Supermercado Nacional S.A.",
            ruc: "80-987654-1",
            direccion: "Calle Palma, Asunción",
            ciudad: "Asunción"
        },
        productos: [
            { descripcion: "Servicio de Consultoría Empresarial", cantidad: 10, precio: 250000 },
            { descripcion: "Asesoramiento Fiscal", cantidad: 2, precio: 500000 },
            { descripcion: "Auditoría Interna", cantidad: 1, precio: 2000000 }
        ]
    },
    {
        cliente: {
            nombre: "Comercial García y Compañía",
            ruc: "80-345678-2",
            direccion: "Av. República Argentina 1234, Asunción",
            ciudad: "Asunción"
        },
        productos: [
            { descripcion: "Desarrollo de Sitio Web", cantidad: 1, precio: 5000000 },
            { descripcion: "Hosting Anual", cantidad: 1, precio: 1200000 },
            { descripcion: "Soporte Técnico", cantidad: 12, precio: 300000 }
        ]
    },
    {
        cliente: {
            nombre: "Industria Textil Paraguaya LTDA.",
            ruc: "80-543210-3",
            direccion: "Zona Industrial, Ciudad del Este",
            ciudad: "Ciudad del Este"
        },
        productos: [
            { descripcion: "Maquinaria Textil (importación)", cantidad: 3, precio: 15000000 },
            { descripcion: "Servicios de Instalación", cantidad: 1, precio: 2500000 },
            { descripcion: "Capacitación de Personal", cantidad: 40, precio: 150000 }
        ]
    },
    {
        cliente: {
            nombre: "Estancia Los Cedros",
            ruc: "80-789456-4",
            direccion: "Departamento de Itapúa",
            ciudad: "Encarnación"
        },
        productos: [
            { descripcion: "Ganado Vacuno (50 cabezas)", cantidad: 50, precio: 3500000 },
            { descripcion: "Alimento Concentrado (bultos)", cantidad: 100, precio: 85000 },
            { descripcion: "Servicio Veterinario", cantidad: 1, precio: 1000000 }
        ]
    },
    {
        cliente: {
            nombre: "Transporte Express Nacional",
            ruc: "80-210987-5",
            direccion: "Terminal de Cargas, Asunción",
            ciudad: "Asunción"
        },
        productos: [
            { descripcion: "Combustible Diésel (abastecimiento)", cantidad: 1000, precio: 5000 },
            { descripcion: "Mantenimiento de Flota (10 vehículos)", cantidad: 1, precio: 8000000 },
            { descripcion: "Seguros Anuales", cantidad: 1, precio: 12000000 }
        ]
    }
];

// ============================================
// INICIALIZACIÓN DEL SISTEMA
// ============================================

/**
 * Inicia el sistema cuando el DOM está completamente cargado
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Sistema de Facturación Profesional Inicializado');
    console.log('🇵🇾 Moneda: Guaraní Paraguayo (₲)');
    
    // Event listeners para botones principales
    const btnNuevaFactura = document.getElementById('btnNuevaFactura');
    const btnCargarEjemplos = document.getElementById('btnCargarEjemplos');
    
    if (btnNuevaFactura) {
        btnNuevaFactura.addEventListener('click', crearNuevaFactura);
    }
    
    if (btnCargarEjemplos) {
        btnCargarEjemplos.addEventListener('click', cargarFacturasEjemplo);
    }
});

// ============================================
// FUNCIONES PRINCIPALES
// ============================================

/**
 * Crea una nueva factura en blanco
 */
function crearNuevaFactura() {
    const idFactura = ++contadorFacturas;
    const numeroFactura = numeroFacturaBase + idFactura;
    const fecha = obtenerFechaActual();
    
    generarFactura(idFactura, numeroFactura, fecha);
    console.log(`✅ Nueva factura creada: #${numeroFactura}`);
}

/**
 * Genera una factura (puede estar vacía o con datos precargados)
 * @param {number} idFactura - ID único para la factura
 * @param {number} numeroFactura - Número visible de la factura
 * @param {string} fecha - Fecha de emisión
 * @param {object} cliente - Datos del cliente (opcional)
 * @param {array} productos - Array de productos (opcional)
 */
function generarFactura(idFactura, numeroFactura, fecha, cliente = null, productos = null) {
    const plantilla = document.getElementById('plantillaFactura');
    const contenedor = document.getElementById('facturasContainer');
    
    // Clonar plantilla
    const fragmento = plantilla.content.cloneNode(true);
    const facturadiv = fragmento.querySelector('.factura');
    
    // Reemplazar placeholders
    const html = facturadiv.outerHTML
        .replaceAll('{id}', idFactura)
        .replaceAll('{numeroFactura}', numeroFactura)
        .replaceAll('{fecha}', fecha);
    
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    contenedor.appendChild(wrapper.firstElementChild);
    
    // Obtener referencia a la factura creada
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    
    // Cargar datos del cliente si existen
    if (cliente) {
        elementoFactura.querySelector('.input-cliente-nombre').value = cliente.nombre;
        elementoFactura.querySelector('.input-cliente-ruc').value = cliente.ruc;
        elementoFactura.querySelector('.input-cliente-direccion').value = cliente.direccion || '';
        elementoFactura.querySelector('.input-cliente-ciudad').value = cliente.ciudad || '';
    }
    
    // Agregar primera fila de producto vacía
    agregarFila(idFactura);
    
    // Registrar event listeners
    registrarEventListenersFactura(idFactura);
    
    // Cargar productos si existen
    if (productos && productos.length > 0) {
        const tbody = elementoFactura.querySelector('.tbody-productos');
        tbody.innerHTML = ''; // Limpiar fila vacía
        
        productos.forEach((producto, indice) => {
            agregarFilaConDatos(idFactura, producto.descripcion, producto.cantidad, producto.precio);
        });
    }
    
    // Guardar en registro de facturas activas
    facturasActivas.push(idFactura);
}

/**
 * Registra los event listeners para todos los botones de una factura
 * @param {number} idFactura - ID de la factura
 */
function registrarEventListenersFactura(idFactura) {
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    
    // Botón agregar producto
    const btnAgregar = elementoFactura.querySelector('.btn-agregar-fila');
    btnAgregar.addEventListener('click', () => agregarFila(idFactura));
    
    // Botón imprimir/PDF
    const btnImprimir = elementoFactura.querySelector('.btn-imprimir');
    btnImprimir.addEventListener('click', () => imprimirFactura(idFactura));
    
    // Botón limpiar
    const btnLimpiar = elementoFactura.querySelector('.btn-limpiar');
    btnLimpiar.addEventListener('click', () => limpiarFactura(idFactura));
    
    // Botón eliminar
    const btnEliminar = elementoFactura.querySelector('.btn-eliminar');
    btnEliminar.addEventListener('click', () => eliminarFactura(idFactura));
    
    // Input listeners para cliente
    const inputsCliente = elementoFactura.querySelectorAll(
        '.input-cliente-nombre, .input-cliente-ruc'
    );
    inputsCliente.forEach(input => {
        input.addEventListener('blur', function() {
            validarCampo(this);
        });
    });
}

/**
 * FUNCIÓN: agregarFila() - Agrega una nueva fila de producto dinámicamente
 * @param {number} idFactura - ID de la factura
 */
function agregarFila(idFactura) {
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    const tbody = elementoFactura.querySelector('.tbody-productos');
    const numeroFila = tbody.querySelectorAll('tr').length;
    
    const fila = crearFilaProducto(idFactura, numeroFila);
    tbody.appendChild(fila);
    
    console.log(`➕ Fila de producto agregada a factura #${numeroFacturaBase + idFactura}`);
}

/**
 * Agrega una fila con datos precargados
 * @param {number} idFactura - ID de la factura
 * @param {string} descripcion - Descripción del producto
 * @param {number} cantidad - Cantidad
 * @param {number} precio - Precio unitario
 */
function agregarFilaConDatos(idFactura, descripcion, cantidad, precio) {
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    const tbody = elementoFactura.querySelector('.tbody-productos');
    const numeroFila = tbody.querySelectorAll('tr').length;
    
    const fila = crearFilaProducto(idFactura, numeroFila);
    
    // Llenar datos
    const inputs = fila.querySelectorAll('input');
    inputs[0].value = descripcion;
    inputs[1].value = cantidad;
    inputs[2].value = precio;
    
    // Calcular subtotal
    calcularSubtotalFila(fila);
    
    tbody.appendChild(fila);
}

/**
 * Crea el elemento HTML de una fila de producto
 * @param {number} idFactura - ID de la factura
 * @param {number} numeroFila - Número de la fila
 * @returns {HTMLElement} - Elemento TR de la tabla
 */
function crearFilaProducto(idFactura, numeroFila) {
    const fila = document.createElement('tr');
    
    fila.innerHTML = `
        <td>
            <input 
                type="text" 
                class="input-descripcion" 
                placeholder="Descripción del producto o servicio"
                required
            >
        </td>
        <td style="text-align: center;">
            <input 
                type="number" 
                class="input-cantidad" 
                placeholder="Cant." 
                min="0" 
                step="1" 
                value="1"
                required
            >
        </td>
        <td style="text-align: right;">
            <input 
                type="number" 
                class="input-precio" 
                placeholder="Precio" 
                min="0" 
                step="0.01"
                required
            >
        </td>
        <td class="celda-subtotal">₲ 0.00</td>
        <td style="text-align: center;">
            <button 
                type="button" 
                class="btn btn-eliminar-fila" 
                data-fila="${numeroFila}"
                data-id="${idFactura}"
            >
                ✕
            </button>
        </td>
    `;
    
    // Event listeners para los inputs
    const inputs = fila.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            calcularSubtotalFila(fila);
            calcularTotales(idFactura);
        });
        
        input.addEventListener('change', function() {
            calcularSubtotalFila(fila);
            calcularTotales(idFactura);
            validarCampo(this);
        });
    });
    
    // Event listener para botón eliminar fila
    const btnEliminarFila = fila.querySelector('.btn-eliminar-fila');
    btnEliminarFila.addEventListener('click', function() {
        const tbody = document.querySelector(`#factura-${idFactura} .tbody-productos`);
        
        // Validar que haya al menos un producto
        if (tbody.querySelectorAll('tr').length > 1) {
            fila.remove();
            calcularTotales(idFactura);
            console.log(`🗑️ Fila eliminada de factura #${numeroFacturaBase + idFactura}`);
        } else {
            alert('⚠️ Debe haber al menos un producto en la factura');
        }
    });
    
    return fila;
}

// ============================================
// FUNCIONES DE CÁLCULO
// ============================================

/**
 * Calcula el subtotal de una fila (cantidad × precio)
 * Usa: querySelector, parseFloat
 * @param {HTMLElement} fila - Elemento TR de la tabla
 */
function calcularSubtotalFila(fila) {
    const inputCantidad = fila.querySelector('.input-cantidad');
    const inputPrecio = fila.querySelector('.input-precio');
    const celdaSubtotal = fila.querySelector('.celda-subtotal');
    
    // Usar parseFloat para convertir string a número
    const cantidad = parseFloat(inputCantidad.value) || 0;
    const precio = parseFloat(inputPrecio.value) || 0;
    
    const subtotal = cantidad * precio;
    
    // Mostrar con formato de moneda paraguaya
    celdaSubtotal.textContent = formatearMoneda(subtotal);
}

/**
 * Calcula los totales de la factura (subtotal, IVA 10%, total final)
 * Usa: querySelectorAll, forEach, parseFloat
 * @param {number} idFactura - ID de la factura
 */
function calcularTotales(idFactura) {
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    
    // Usar querySelectorAll para obtener todas las filas
    const filas = elementoFactura.querySelectorAll('.tbody-productos tr');
    
    let subtotalGeneral = 0;
    
    // Usar forEach para iterar sobre las filas
    filas.forEach(fila => {
        const celdaSubtotal = fila.querySelector('.celda-subtotal');
        const textoSubtotal = celdaSubtotal.textContent;
        
        // Extraer número usando parseFloat
        const valor = parseFloat(textoSubtotal.replace('₲ ', '').replace(/\./g, '').replace(',', '.')) || 0;
        subtotalGeneral += valor;
    });
    
    // Calcular IVA (10%)
    const iva = subtotalGeneral * 0.10;
    const totalFinal = subtotalGeneral + iva;
    
    // Actualizar elementos en la pantalla
    elementoFactura.querySelector('.subtotal-cantidad').textContent = formatearMoneda(subtotalGeneral);
    elementoFactura.querySelector('.iva-cantidad').textContent = formatearMoneda(iva);
    elementoFactura.querySelector('.total-cantidad').textContent = formatearMoneda(totalFinal);
    
    console.log(`📊 Totales actualizados - Subtotal: ${formatearMoneda(subtotalGeneral)}, IVA: ${formatearMoneda(iva)}, Total: ${formatearMoneda(totalFinal)}`);
}

// ============================================
// FUNCIONES DE VALIDACIÓN
// ============================================

/**
 * Valida un campo (que no esté vacío)
 * @param {HTMLElement} input - Elemento input a validar
 * @returns {boolean} - True si es válido
 */
function validarCampo(input) {
    if (input.value.trim() === '') {
        input.classList.add('error');
        return false;
    } else {
        input.classList.remove('error');
        return true;
    }
}

/**
 * Valida todos los campos obligatorios de una factura
 * @param {number} idFactura - ID de la factura
 * @returns {boolean} - True si todo es válido
 */
function validarFactura(idFactura) {
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    let esValido = true;
    
    // Validar campos de cliente
    const inputNombre = elementoFactura.querySelector('.input-cliente-nombre');
    const inputRuc = elementoFactura.querySelector('.input-cliente-ruc');
    
    if (!validarCampo(inputNombre)) esValido = false;
    if (!validarCampo(inputRuc)) esValido = false;
    
    // Validar filas de productos
    const filas = elementoFactura.querySelectorAll('.tbody-productos tr');
    filas.forEach(fila => {
        const inputs = fila.querySelectorAll('input');
        inputs.forEach(input => {
            if (!validarCampo(input)) {
                esValido = false;
            }
        });
    });
    
    if (!esValido) {
        alert('⚠️ Por favor complete todos los campos requeridos (*)\n\nVerifique:\n- Nombre del cliente\n- RUC / CI\n- Descripción, Cantidad y Precio de cada producto');
    }
    
    return esValido;
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================

/**
 * Formatea un número como moneda paraguaya con separadores de miles
 * Ejemplo: 1234567.89 → "₲ 1.234.567,89"
 * @param {number} valor - Valor a formatear
 * @returns {string} - Valor formateado
 */
function formatearMoneda(valor) {
    // Redondear a 2 decimales
    const numeral = parseFloat(valor).toFixed(2);
    
    // Separar enteros y decimales
    const [enteros, decimales] = numeral.toString().split('.');
    
    // Agregar separadores de miles a los enteros
    const enterosFormateados = enteros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    
    // Retornar con símbolo de guaraní
    return `₲ ${enterosFormateados},${decimales}`;
}

/**
 * Obtiene la fecha actual en formato dd/mm/yyyy
 * @returns {string} - Fecha formateada
 */
function obtenerFechaActual() {
    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, '0');
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const año = hoy.getFullYear();
    return `${dia}/${mes}/${año}`;
}

// ============================================
// FUNCIONES DE ACCIÓN
// ============================================

/**
 * Imprime la factura usando window.print()
 * @param {number} idFactura - ID de la factura
 */
function imprimirFactura(idFactura) {
    // Validar factura antes de imprimir
    if (!validarFactura(idFactura)) {
        return;
    }
    
    const numeroFactura = numeroFacturaBase + idFactura;
    
    console.log(`🖨️ Imprimiendo factura #${numeroFactura}...`);
    
    // En navegadores reales, esto abre el diálogo de impresión
    window.print();
}

/**
 * Limpia todos los campos de una factura
 * @param {number} idFactura - ID de la factura
 */
function limpiarFactura(idFactura) {
    if (!confirm('¿Desea limpiar todos los datos de esta factura?')) {
        return;
    }
    
    const elementoFactura = document.getElementById(`factura-${idFactura}`);
    
    // Limpiar datos de cliente
    elementoFactura.querySelector('.input-cliente-nombre').value = '';
    elementoFactura.querySelector('.input-cliente-ruc').value = '';
    elementoFactura.querySelector('.input-cliente-direccion').value = '';
    elementoFactura.querySelector('.input-cliente-ciudad').value = '';
    
    // Limpiar observaciones
    elementoFactura.querySelector('.textarea-observaciones').value = '';
    
    // Limpiar tabla de productos (mantener solo una fila vacía)
    const tbody = elementoFactura.querySelector('.tbody-productos');
    tbody.innerHTML = '';
    agregarFila(idFactura);
    
    // Resetear totales
    calcularTotales(idFactura);
    
    console.log(`🔄 Factura #${numeroFacturaBase + idFactura} limpiada`);
}

/**
 * Elimina una factura del sistema
 * @param {number} idFactura - ID de la factura
 */
function eliminarFactura(idFactura) {
    const numeroFactura = numeroFacturaBase + idFactura;
    
    if (confirm(`¿Desea eliminar definitivamente la factura #${numeroFactura}?`)) {
        const elementoFactura = document.getElementById(`factura-${idFactura}`);
        elementoFactura.remove();
        
        // Remover del array de activas
        facturasActivas = facturasActivas.filter(id => id !== idFactura);
        
        console.log(`🗑️ Factura #${numeroFactura} eliminada del sistema`);
    }
}

/**
 * Carga 5 facturas de ejemplo con datos reales de Paraguay
 */
function cargarFacturasEjemplo() {
    if (facturasActivas.length > 0) {
        if (!confirm('¿Agregar 5 facturas de ejemplo? Las actuales se mantendrán.')) {
            return;
        }
    }
    
    facturasEjemplo.forEach((ejemplo, indice) => {
        const idFactura = ++contadorFacturas;
        const numeroFactura = numeroFacturaBase + idFactura;
        const fecha = obtenerFechaActual();
        
        generarFactura(
            idFactura,
            numeroFactura,
            fecha,
            ejemplo.cliente,
            ejemplo.productos
        );
    });
    
    console.log('✅ 5 Facturas de ejemplo cargadas exitosamente');
    alert('✅ Se han cargado 5 facturas de ejemplo con datos reales de Paraguay.\n\nEstás listas para visualizar, editar e imprimir como PDF.');
}

// ============================================
// MENSAJES DE CONSOLA
// ============================================

console.log('%c🇵🇾 SISTEMA DE FACTURACIÓN PROFESIONAL - PARAGUAY 🇵🇾', 'color: #667eea; font-size: 14px; font-weight: bold;');
console.log('%cDesarrollado con HTML5 + CSS3 + JavaScript Vanilla', 'color: #48bb78; font-weight: bold;');
console.log('%cMoneda: Guaraní Paraguayo (₲)', 'color: #ed8936;');
console.log('%cFunciónalidades: Facturación dinámica, cálculos automáticos, validaciones, impresión PDF', 'color: #4299e1;');
