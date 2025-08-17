import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment';

export interface VentasPorMes {
    mes: string;
    year: number;
    totalVentas: number;
    cantidadFacturas: number;
}

export interface FacturaDashboard {
    id: number;
    fecha: string;
    detalles: any[];
    reparaciones: any[];
}

export interface ProductosPorMarca {
    marca: string;
    cantidadProductos: number;
    stockTotal: number;
    valorInventario: number;
}

export interface ProductoDashboard {
    id: number;
    nombre: string;
    precio: number;
    stock: number;
    marca: {
        id: number;
        nombre: string;
    };
    activo: boolean;
}

export interface MetodosPago {
    formaPago: string;
    cantidadFacturas: number;
    montoTotal: number;
    porcentaje: number;
}

export interface FacturaDashboardPago {
    id: number;
    fecha: string;
    formaPago: {
        id: number;
        nombre: string;
    };
    detalles: any[];
    reparaciones: any[];
    activo: boolean;
}

export interface ServiciosPorLuthier {
    luthierNombre: string;
    cantidadServicios: number;
    ingresoTotal: number;
    serviciosEntregados: number;
    serviciosEnProceso: number;
}

export interface ReparacionDashboard {
    id: number;
    detalles: string;
    fechaInicio: string;
    fechaEntrega: string | null;
    precio: number;
    activo: boolean;
    usuario: {
        id: number;
        nombre: string;
        apellido: string;
        rol: string;
    };
}

export interface EstadisticaFacturasMes {
    totalFacturas: number;
    montoTotal: number;
    promedioFactura: number;
    mesActual: string;
}

export interface EstadisticaReparacionesPendientes {
    totalPendientes: number;
    valorTotalPendiente: number;
    tiempoPromedioEspera: number; // días
    reparacionMasAntigua: number; // días desde ingreso
    luthierMasOcupado: string;
}

export interface EstadisticaStockBajo {
    totalProductosStockBajo: number;
    valorInventarioEnRiesgo: number;
    productoSinStock: number;
    productoCritico: number; // stock <= 2
    marcaMasAfectada: string;
}

export interface EstadisticaUsuariosActivos {
    totalUsuarios: number;
    usuariosActivos: number; // Login en últimos 30 días
    usuariosInactivos: number;
    porcentajeActividad: number;
    promedioUltimoLogin: number; // días
    usuarioMasFrecuente: string;
}

export interface UsuarioDashboard {
    id: number;
    email: string;
    nombre: string;
    apellido: string;
    fechaCreacion: string;
    fechaLogin: string | null;
    activo: boolean;
    rol: {
        id: number;
        nombre: string;
    };
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private baseUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    // ENDPOINTS ==========================================================================================

    /**
     * Obtener todas las facturas para analizar ventas por mes
     * Usa size=1000 para traer todo y analizar en frontend
     */
    getVentasPorMes(): Observable<VentasPorMes[]> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true');

        return this.http.get<any>(`${this.baseUrl}/facturas/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarVentasPorMes(response.content))
        );
    }

    /**
     * Obtener todos los productos para analizar por marca
     * Usa size=1000 para traer todo y analizar en frontend
     */
    getProductosPorMarca(): Observable<ProductosPorMarca[]> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true');

        return this.http.get<any>(`${this.baseUrl}/productos/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarProductosPorMarca(response.content))
        );
    }

    /**
    * Obtener todas las facturas para analizar métodos de pago
    * Usa size=1000 para traer todo y analizar en frontend
    */
    getMetodosPago(): Observable<MetodosPago[]> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true');

        return this.http.get<any>(`${this.baseUrl}/facturas/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarMetodosPago(response.content))
        );
    }

    /**
    * Obtener todas las reparaciones para analizar servicios por luthier
    * Usa size=1000 para traer todo y analizar en frontend
    */
    getServiciosPorLuthier(): Observable<ServiciosPorLuthier[]> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true');

        return this.http.get<any>(`${this.baseUrl}/reparaciones/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarServiciosPorLuthier(response.content))
        );
    }

    /**
    * Obtener estadísticas de facturas del mes actual
    * Usa el filtro fechaDesde/fechaHasta para obtener solo facturas del mes actual
    */
    getFacturasMesActual(): Observable<EstadisticaFacturasMes> {
        // Calcular fechas del mes actual
        const now = new Date();
        const primerDia = new Date(now.getFullYear(), now.getMonth(), 1);
        const ultimoDia = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true')
            .set('fechaDesde', primerDia.toISOString())
            .set('fechaHasta', ultimoDia.toISOString());

        return this.http.get<any>(`${this.baseUrl}/facturas/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarEstadisticasFacturasMes(response.content, now))
        );
    }

    /**
    * Obtener estadísticas de reparaciones pendientes
    * Filtra por activo=true y sin fechaEntrega (en proceso)
    */
    getReparacionesPendientes(): Observable<EstadisticaReparacionesPendientes> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true');
        // NO agregamos fechaEntrega porque queremos las que NO tienen fecha de entrega

        return this.http.get<any>(`${this.baseUrl}/reparaciones/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarEstadisticasReparacionesPendientes(response.content))
        );
    }

    /**
    * Obtener estadísticas de productos con stock bajo
    * Filtra productos activos con stock <= 5
    */
    getProductosStockBajo(): Observable<EstadisticaStockBajo> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')
            .set('activo', 'true') // Solo productos activos
            .set('stockMax', '5'); // Stock bajo: <= 5 unidades

        return this.http.get<any>(`${this.baseUrl}/productos/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarEstadisticasStockBajo(response.content))
        );
    }

    /**
    * Obtener estadísticas de usuarios activos
    * Pone activos a usuarios con login en los últimos 30 días
    */
    getUsuariosActivos(): Observable<EstadisticaUsuariosActivos> {
        const params = new HttpParams()
            .set('page', '0')
            .set('size', '1000')  // Página gigante para obtener todos los usuarios
            .set('activo', 'true'); // Solo usuarios activos (no deshabilitados)

        return this.http.get<any>(`${this.baseUrl}/usuarios/page`, {
            params,
            withCredentials: true
        }).pipe(
            map(response => this.procesarEstadisticasUsuariosActivos(response.content))
        );
    }

    // Ventas X MES ==========================================================================================

    /**
     * Procesar facturas y agrupar por mes
     */
    private procesarVentasPorMes(facturas: FacturaDashboard[]): VentasPorMes[] {
        console.log('Procesando', facturas.length, 'facturas para dashboard');

        // Agrupar por año-mes
        const ventasPorMes = new Map<string, VentasPorMes>();

        facturas.forEach(factura => {
            const fecha = new Date(factura.fecha);
            const year = fecha.getFullYear();
            const month = fecha.getMonth(); // 0-11
            const monthNames = [
                'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
            ];

            const key = `${year}-${month}`;
            const mesNombre = `${monthNames[month]} ${year}`;

            // Calcular total de la factura
            const totalFactura = this.calcularTotalFactura(factura);

            if (!ventasPorMes.has(key)) {
                ventasPorMes.set(key, {
                    mes: mesNombre,
                    year: year,
                    totalVentas: 0,
                    cantidadFacturas: 0
                });
            }

            const ventaData = ventasPorMes.get(key)!;
            ventaData.totalVentas += totalFactura;
            ventaData.cantidadFacturas += 1;
        });

        // Convertir Map a Array y ordenar por fecha
        const resultado = Array.from(ventasPorMes.values())
            .sort((a, b) => {
                if (a.year !== b.year) return a.year - b.year;
                // Comparar por mes (extraer número del string)
                const monthA = this.extractMonthNumber(a.mes);
                const monthB = this.extractMonthNumber(b.mes);
                return monthA - monthB;
            });

        console.log('Ventas por mes procesadas:', resultado);
        return resultado;
    }

    /**
     * Calcular total de una factura (productos + reparaciones)
     */
    private calcularTotalFactura(factura: FacturaDashboard): number {
        let total = 0;

        // Sumar productos
        if (factura.detalles && factura.detalles.length > 0) {
            total += factura.detalles.reduce((sum, detalle) => {
                return sum + (detalle.precio * detalle.cantidad);
            }, 0);
        }

        // Sumar reparaciones
        if (factura.reparaciones && factura.reparaciones.length > 0) {
            total += factura.reparaciones.reduce((sum, reparacion) => {
                return sum + (reparacion.precio || 0);
            }, 0);
        }

        return total;
    }

    /**
     * Extraer número de mes del string "Enero 2024" -> 0
     */
    private extractMonthNumber(mesString: string): number {
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];

        const monthName = mesString.split(' ')[0];
        return monthNames.indexOf(monthName);
    }

    // PRODUCTOS X MARCA ==========================================================================================

    /**
    * Procesar productos y agrupar por marca
    */
    private procesarProductosPorMarca(productos: ProductoDashboard[]): ProductosPorMarca[] {
        console.log('Procesando', productos.length, 'productos para dashboard');

        // Agrupar por marca
        const productosPorMarca = new Map<string, ProductosPorMarca>();

        productos.forEach(producto => {
            if (!producto.marca || !producto.marca.nombre) return;

            const marcaNombre = producto.marca.nombre;

            if (!productosPorMarca.has(marcaNombre)) {
                productosPorMarca.set(marcaNombre, {
                    marca: marcaNombre,
                    cantidadProductos: 0,
                    stockTotal: 0,
                    valorInventario: 0
                });
            }

            const marcaData = productosPorMarca.get(marcaNombre)!;
            marcaData.cantidadProductos += 1;
            marcaData.stockTotal += producto.stock;
            marcaData.valorInventario += (producto.precio * producto.stock);
        });

        // Convertir Map a Array y ordenar por cantidad de productos (descendente)
        const resultado = Array.from(productosPorMarca.values())
            .sort((a, b) => b.cantidadProductos - a.cantidadProductos)
            .slice(0, 10); // Top 10 marcas

        console.log('Productos por marca procesados:', resultado);
        return resultado;
    }

    // FACTURA X FORMA DE PAGO ==========================================================================================

    /**
    * Procesar facturas y agrupar por método de pago
    */
    private procesarMetodosPago(facturas: FacturaDashboardPago[]): MetodosPago[] {
        console.log('Procesando', facturas.length, 'facturas para métodos de pago');

        // Agrupar por forma de pago
        const metodosPago = new Map<string, MetodosPago>();
        let montoGrandTotal = 0;

        facturas.forEach(factura => {
            if (!factura.formaPago || !factura.formaPago.nombre) return;

            const metodoPago = factura.formaPago.nombre;
            const montoFactura = this.calcularTotalFactura(factura);
            montoGrandTotal += montoFactura;

            if (!metodosPago.has(metodoPago)) {
                metodosPago.set(metodoPago, {
                    formaPago: metodoPago,
                    cantidadFacturas: 0,
                    montoTotal: 0,
                    porcentaje: 0
                });
            }

            const metodoPagoData = metodosPago.get(metodoPago)!;
            metodoPagoData.cantidadFacturas += 1;
            metodoPagoData.montoTotal += montoFactura;
        });

        // Calcular porcentajes y convertir a Array
        const resultado = Array.from(metodosPago.values())
            .map(metodo => ({
                ...metodo,
                porcentaje: montoGrandTotal > 0 ? (metodo.montoTotal / montoGrandTotal) * 100 : 0
            }))
            .sort((a, b) => b.montoTotal - a.montoTotal); // Ordenar por monto total

        console.log('Métodos de pago procesados:', resultado);
        return resultado;
    }

    // REPARACIONES X LUTHIER ==========================================================================================
    /**
    * Procesar reparaciones y agrupar por luthier
    */
    private procesarServiciosPorLuthier(reparaciones: ReparacionDashboard[]): ServiciosPorLuthier[] {
        console.log('Procesando', reparaciones.length, 'reparaciones para dashboard de luthiers');

        // Filtrar solo reparaciones de usuarios con rol LUTHIER
        const reparacionesLuthier = reparaciones.filter(rep =>
            rep.usuario && rep.usuario.rol === 'LUTHIER'
        );

        // Agrupar por luthier (usuario)
        const serviciosPorLuthier = new Map<string, ServiciosPorLuthier>();

        reparacionesLuthier.forEach(reparacion => {
            const luthierKey = `${reparacion.usuario.id}`;
            const luthierNombre = `${reparacion.usuario.nombre} ${reparacion.usuario.apellido}`;

            if (!serviciosPorLuthier.has(luthierKey)) {
                serviciosPorLuthier.set(luthierKey, {
                    luthierNombre: luthierNombre,
                    cantidadServicios: 0,
                    ingresoTotal: 0,
                    serviciosEntregados: 0,
                    serviciosEnProceso: 0
                });
            }

            const luthierData = serviciosPorLuthier.get(luthierKey)!;

            // Incrementar cantidad total de servicios
            luthierData.cantidadServicios++;

            // Sumar ingresos (solo si tiene precio definido)
            if (reparacion.precio && reparacion.precio > 0) {
                luthierData.ingresoTotal += reparacion.precio;
            }

            // Clasificar por estado (entregado vs en proceso)
            if (reparacion.fechaEntrega) {
                const fechaEntrega = new Date(reparacion.fechaEntrega);
                const ahora = new Date();

                if (fechaEntrega <= ahora) {
                    luthierData.serviciosEntregados++;
                } else {
                    luthierData.serviciosEnProceso++;
                }
            } else {
                // Sin fecha de entrega = en proceso
                luthierData.serviciosEnProceso++;
            }
        });

        // Convertir Map a Array y ordenar por cantidad de servicios (descendente)
        const resultado = Array.from(serviciosPorLuthier.values())
            .sort((a, b) => b.cantidadServicios - a.cantidadServicios);

        console.log('Servicios por luthier procesados:', resultado);
        return resultado;
    }

    // FACTURAS X MES ACTUAL ==========================================================================================
    private procesarEstadisticasFacturasMes(facturas: FacturaDashboard[], fechaActual: Date): EstadisticaFacturasMes {
        console.log('Procesando', facturas.length, 'facturas del mes actual');

        const totalFacturas = facturas.length;
        let montoTotal = 0;

        // Calcular monto total sumando todas las facturas
        facturas.forEach(factura => {
            const totalFactura = this.calcularTotalFactura(factura);
            montoTotal += totalFactura;
        });

        // Calcular promedio por factura
        const promedioFactura = totalFacturas > 0 ? montoTotal / totalFacturas : 0;

        // Nombre del mes actual
        const meses = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        const mesActual = `${meses[fechaActual.getMonth()]} ${fechaActual.getFullYear()}`;

        const resultado: EstadisticaFacturasMes = {
            totalFacturas,
            montoTotal,
            promedioFactura,
            mesActual
        };

        console.log('Estadísticas mes actual:', resultado);
        return resultado;
    }

    // REPARACIONES PENDIENTES ==========================================================================================
    /**
    * Procesar reparaciones y filtrar/calcular estadísticas de pendientes
    */
    private procesarEstadisticasReparacionesPendientes(reparaciones: ReparacionDashboard[]): EstadisticaReparacionesPendientes {
        console.log('Procesando', reparaciones.length, 'reparaciones totales');

        // Filtrar solo las pendientes (sin fechaEntrega o fechaEntrega futura)
        const ahora = new Date();
        const reparacionesPendientes = reparaciones.filter(rep => {
            // Pendiente = no tiene fechaEntrega o fechaEntrega es futura
            if (!rep.fechaEntrega) return true;

            const fechaEntrega = new Date(rep.fechaEntrega);
            return fechaEntrega > ahora;
        });

        console.log('Reparaciones pendientes filtradas:', reparacionesPendientes.length);

        const totalPendientes = reparacionesPendientes.length;
        let valorTotalPendiente = 0;
        let tiempoTotalEspera = 0;
        let reparacionMasAntigua = 0;

        // Contadores para luthier más ocupado
        const luthierCount = new Map<string, number>();

        reparacionesPendientes.forEach(reparacion => {
            // Sumar valor total
            if (reparacion.precio && reparacion.precio > 0) {
                valorTotalPendiente += reparacion.precio;
            }

            // Calcular días desde ingreso
            const fechaInicio = new Date(reparacion.fechaInicio);
            const diasEspera = Math.floor((ahora.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24));
            tiempoTotalEspera += diasEspera;

            // Encontrar la más antigua
            if (diasEspera > reparacionMasAntigua) {
                reparacionMasAntigua = diasEspera;
            }

            // Contar por luthier
            if (reparacion.usuario && reparacion.usuario.rol === 'LUTHIER') {
                const luthierNombre = `${reparacion.usuario.nombre} ${reparacion.usuario.apellido}`;
                luthierCount.set(luthierNombre, (luthierCount.get(luthierNombre) || 0) + 1);
            }
        });

        // Calcular promedio de espera
        const tiempoPromedioEspera = totalPendientes > 0 ? tiempoTotalEspera / totalPendientes : 0;

        // Encontrar luthier más ocupado
        let luthierMasOcupado = '';
        let maxReparaciones = 0;
        luthierCount.forEach((count, nombre) => {
            if (count > maxReparaciones) {
                maxReparaciones = count;
                luthierMasOcupado = nombre;
            }
        });

        const resultado: EstadisticaReparacionesPendientes = {
            totalPendientes,
            valorTotalPendiente,
            tiempoPromedioEspera,
            reparacionMasAntigua,
            luthierMasOcupado
        };

        console.log('Estadísticas pendientes calculadas:', resultado);
        return resultado;
    }

    // PRODUCTOS CON POCO STOCK ==========================================================================================
    /**
    * Procesar productos con stock bajo y calcular estadísticas
    */
    private procesarEstadisticasStockBajo(productos: ProductoDashboard[]): EstadisticaStockBajo {
        console.log('Procesando', productos.length, 'productos con stock bajo');

        const totalProductosStockBajo = productos.length;
        let valorInventarioEnRiesgo = 0;
        let productoSinStock = 0;
        let productoCritico = 0;

        // Contadores para marca más afectada
        const marcaCount = new Map<string, number>();

        productos.forEach(producto => {
            // Calcular valor en riesgo
            valorInventarioEnRiesgo += (producto.precio * producto.stock);

            // Categorizar por nivel de stock
            if (producto.stock === 0) {
                productoSinStock++;
            } else if (producto.stock <= 2) {
                productoCritico++;
            }

            // Contar por marca
            if (producto.marca && producto.marca.nombre) {
                const marcaNombre = producto.marca.nombre;
                marcaCount.set(marcaNombre, (marcaCount.get(marcaNombre) || 0) + 1);
            }
        });

        // Encontrar marca más afectada
        let marcaMasAfectada = '';
        let maxProductos = 0;
        marcaCount.forEach((count, nombre) => {
            if (count > maxProductos) {
                maxProductos = count;
                marcaMasAfectada = nombre;
            }
        });

        const resultado: EstadisticaStockBajo = {
            totalProductosStockBajo,
            valorInventarioEnRiesgo,
            productoSinStock,
            productoCritico,
            marcaMasAfectada
        };

        console.log('Estadísticas stock bajo calculadas:', resultado);
        return resultado;
    }

    // USUARIOS ACTIVOS ==========================================================================================
    /**
    * Procesar usuarios y calcular estadísticas de actividad
    */
    private procesarEstadisticasUsuariosActivos(usuarios: UsuarioDashboard[]): EstadisticaUsuariosActivos {
        console.log('Procesando', usuarios.length, 'usuarios para estadísticas');

        const ahora = new Date();
        const hace30Dias = new Date();
        hace30Dias.setDate(ahora.getDate() - 30);

        const totalUsuarios = usuarios.length;
        let usuariosActivos = 0;
        let sumaPromedio = 0;
        let usuariosConLogin = 0;

        // Contadores para usuario más frecuente (criterio: login más reciente)
        let usuarioMasFrecuente = '';
        let ultimoLoginMasReciente = new Date(0); // Fecha muy antigua

        usuarios.forEach(usuario => {
            if (usuario.fechaLogin) {
                const fechaLogin = new Date(usuario.fechaLogin);

                // Contar como activo si hizo login en los últimos 30 días
                if (fechaLogin >= hace30Dias) {
                    usuariosActivos++;
                }

                // Calcular días desde último login para promedio
                const diasDesdeLogin = Math.floor((ahora.getTime() - fechaLogin.getTime()) / (1000 * 60 * 60 * 24));
                sumaPromedio += diasDesdeLogin;
                usuariosConLogin++;

                // Encontrar usuario con login más reciente
                if (fechaLogin > ultimoLoginMasReciente) {
                    ultimoLoginMasReciente = fechaLogin;
                    usuarioMasFrecuente = `${usuario.nombre} ${usuario.apellido}`;
                }
            }
        });

        const usuariosInactivos = totalUsuarios - usuariosActivos;
        const porcentajeActividad = totalUsuarios > 0 ? (usuariosActivos / totalUsuarios) * 100 : 0;
        const promedioUltimoLogin = usuariosConLogin > 0 ? sumaPromedio / usuariosConLogin : 0;

        const resultado: EstadisticaUsuariosActivos = {
            totalUsuarios,
            usuariosActivos,
            usuariosInactivos,
            porcentajeActividad,
            promedioUltimoLogin,
            usuarioMasFrecuente
        };

        console.log('Estadísticas usuarios activos calculadas:', resultado);
        return resultado;
    }
}
