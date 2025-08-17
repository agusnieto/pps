package tup.pps.services.impl;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import tup.pps.dtos.DetalleFacturaDTO;
import tup.pps.dtos.FacturaDTO;
import tup.pps.entities.*;
import tup.pps.exceptions.ConflictiveStateException;
import tup.pps.exceptions.EntryNotFoundException;
import tup.pps.models.*;
import tup.pps.repositories.FacturaRepository;
import tup.pps.repositories.specs.FacturaSpecification;
import tup.pps.services.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FacturaServiceImpl implements FacturaService {

    @Autowired
    private FacturaRepository repository;

    @Autowired
    private FacturaSpecification specification;

    @Autowired
    private ReparacionService reparacionService;

    @Autowired
    private DetalleFacturaService detalleFacturaService;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private FormaPagoService formaPagoService;

    @Autowired
    private SedeService sedeService;

    @Autowired
    private ModelMapper modelMapper;

    public Optional<FacturaEntity> findEntityById(Long id) {
        return repository.findById(id);
    }

    @Override
    public void delete(Long facturaId) {
        // 1. Buscar factura activa
        FacturaEntity factura = repository.findById(facturaId)
                .orElseThrow(() -> new EntryNotFoundException("Factura no encontrada"));

        if (!factura.getActivo()) {
            throw new ConflictiveStateException("La factura ya está cancelada");
        }

        // 2. RESTAURAR stock de productos
        restaurarStockProductos(factura);

        // 3. "DESSELLAR" reparaciones
        dessellarReparaciones(factura);

        // 4. Cancelar factura
        factura.setActivo(false);
        repository.save(factura);
    }

    private void restaurarStockProductos(FacturaEntity factura) {
        List<DetalleFactura> detalles = detalleFacturaService.findByFacturaId(factura.getId());
        detalleFacturaService.devolverStock(detalles);
    }

    private void dessellarReparaciones(FacturaEntity factura) {
        List<Reparacion> reparaciones = reparacionService.findByFacturaId(factura.getId());

        for (Reparacion reparacion : reparaciones) {
            ReparacionEntity reparacionEntity = reparacionService.findEntityById(reparacion.getId())
                    .orElseThrow(() -> new EntryNotFoundException("Reparacion no encontrada"));

            // Dessellar
            reparacionEntity.setFactura(null);
            reparacionEntity.setFechaEntrega(null);
            reparacionService.actualizarReparacion(reparacionEntity);
        }
    }

    @Override
    public Page<Factura> findAll(
            Pageable pageable,
            LocalDateTime fechaDesde,
            LocalDateTime fechaHasta,
            Long usuarioId,
            Long sedeId,
            Long formaPagoId,
            Double montoMin,
            Double montoMax,
            Boolean tieneReparaciones,
            Boolean tieneProductos,
            Integer cantidadItemsMin,
            Boolean activo
    ) {
        Specification<FacturaEntity> spec = specification.byFechaRango(fechaDesde, fechaHasta)
                .and(specification.byUsuario(usuarioId))
                .and(specification.bySede(sedeId))
                .and(specification.byFormaPago(formaPagoId))
                .and(specification.byMontoRango(montoMin, montoMax))
                .and(specification.byTieneReparaciones(tieneReparaciones))
                .and(specification.byTieneProductos(tieneProductos))
                .and(specification.byCantidadItemsMin(cantidadItemsMin))
                .and(specification.byActivo(activo));

        Page<FacturaEntity> entityPage = repository.findAll(spec, pageable);

        // Mapear usando devolverModelo para cada factura
        return entityPage.map(this::devolverModelo);
    }

    @Override
    public Factura save(FacturaDTO facturaDTO) {
        FacturaEntity factura = crearFactura(facturaDTO);


        // tuberias
        asociarReparaciones(factura, facturaDTO.getReparacionIds());
        crearDetallesFactura(factura, facturaDTO.getProductos());

        return devolverModelo(factura);
    }

    private void asociarReparaciones(FacturaEntity factura, List<Long> reparacionIds) {
        if (reparacionIds == null || reparacionIds.isEmpty()) return;

        for (Long reparacionId : reparacionIds) {
            // GET reparacion existente
            ReparacionEntity reparacion = reparacionService.findEntityById(reparacionId)
                    .orElseThrow(() -> new EntryNotFoundException("Reparacion no encontrada"));

            // Validar ya facturada
            if (reparacion.getFactura() != null) {
                throw new ConflictiveStateException("Reparacion ya facturada");
            }

            // "Sellar" reparacion
            reparacion.setFactura(factura);

            // fecha de entrega = fecha de factura
            reparacion.setFechaEntrega(factura.getFecha());

            // UPDATE
            reparacionService.actualizarReparacion(reparacion);
        }
    }

    private void crearDetallesFactura(FacturaEntity factura, List<DetalleFacturaDTO> detalles) {
        if (detalles == null || detalles.isEmpty()) return;

        detalles.forEach(dto -> detalleFacturaService.save(dto, factura));
    }

    private FacturaEntity crearFactura(FacturaDTO facturaDTO) {
        // RESOLVER entidades
        UsuarioEntity usuario = resolverUsuario(facturaDTO.getUsuarioId());
        SedeEntity sede = resolverSede(facturaDTO.getSedeId());
        FormaPagoEntity formaPago = resolverFormaPago(facturaDTO.getFormaPagoId());

        FacturaEntity factura = new FacturaEntity();

        factura.setFecha(LocalDateTime.now());  // Timestamp

        factura.setUsuario(usuario);
        factura.setSede(sede);
        factura.setFormaPago(formaPago);

        // (todos opcionales)
        factura.setClienteNombre(facturaDTO.getClienteNombre());
        factura.setClienteApellido(facturaDTO.getClienteApellido());
        factura.setClienteDocumento(facturaDTO.getClienteDocumento());
        factura.setClienteTelefono(facturaDTO.getClienteTelefono());
        factura.setClienteCelular(facturaDTO.getClienteCelular());
        factura.setClienteEmail(facturaDTO.getClienteEmail());

        // SAVE y GET ID generado
        factura.setActivo(true);
        return repository.save(factura);
    }

    private UsuarioEntity resolverUsuario(Long usuarioId) {
        return usuarioService.findEntityById(usuarioId)
                .orElseThrow(() -> new EntryNotFoundException("Usuario no encontrado"));
    }

    private SedeEntity resolverSede(Long sedeId) {
        return sedeService.findEntityById(sedeId)
                .orElseThrow(() -> new EntryNotFoundException("Sede no encontrada"));
    }

    private FormaPagoEntity resolverFormaPago(Long formaPagoId) {
        return formaPagoService.findEntityById(formaPagoId)
                .orElseThrow(() -> new EntryNotFoundException("Forma de pago no encontrada"));
    }

    private Factura devolverModelo(FacturaEntity facturaEntity) {
        Factura modelo = new Factura();

        modelo.setId(facturaEntity.getId());
        modelo.setFecha(facturaEntity.getFecha());
        modelo.setActivo(facturaEntity.getActivo());

        // ya vienen cargadas por JPA
        modelo.setUsuario(modelMapper.map(facturaEntity.getUsuario(), Usuario.class));
        modelo.setSede(modelMapper.map(facturaEntity.getSede(), Sede.class));
        modelo.setFormaPago(modelMapper.map(facturaEntity.getFormaPago(), FormaPago.class));

        modelo.setClienteNombre(facturaEntity.getClienteNombre());
        modelo.setClienteApellido(facturaEntity.getClienteApellido());
        modelo.setClienteDocumento(facturaEntity.getClienteDocumento());
        modelo.setClienteTelefono(facturaEntity.getClienteTelefono());
        modelo.setClienteCelular(facturaEntity.getClienteCelular());
        modelo.setClienteEmail(facturaEntity.getClienteEmail());

        // BUSCAR DETALLES
        List<DetalleFactura> detalles = buscarDetallesPorFactura(facturaEntity.getId());
        modelo.setDetalles(detalles);

        // BUSCAR REPARACIONES
        List<Reparacion> reparaciones = buscarReparacionesPorFactura(facturaEntity.getId());
        modelo.setReparaciones(reparaciones);

        return modelo;
    }

    private List<DetalleFactura> buscarDetallesPorFactura(Long facturaId) {
        return detalleFacturaService.findByFacturaId(facturaId);
    }

    private List<Reparacion> buscarReparacionesPorFactura(Long facturaId) {
        return reparacionService.findByFacturaId(facturaId);
    }
}
