package tup.pps.services.impl;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import tup.pps.dtos.ReparacionDTO;
import tup.pps.entities.*;
import tup.pps.exceptions.ConflictiveStateException;
import tup.pps.exceptions.EntryNotFoundException;
import tup.pps.models.Reparacion;
import tup.pps.models.Trabajo;
import tup.pps.models.Usuario;
import tup.pps.repositories.ReparacionRepository;
import tup.pps.repositories.ReparacionXTrabajoRepository;
import tup.pps.repositories.specs.ReparacionSpecification;
import tup.pps.services.ReparacionService;
import tup.pps.services.TrabajoService;
import tup.pps.services.UsuarioService;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ReparacionServiceImpl implements ReparacionService {

    @Autowired
    private ReparacionRepository repository;

    @Autowired
    private ReparacionXTrabajoRepository reparacionXTrabajoRepository;

    @Autowired
    private ReparacionSpecification specification;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private TrabajoService trabajoService;

    @Override
    public void delete(Long id) {
        ReparacionEntity reparacion = repository.findById(id)
                .orElseThrow(() -> new EntryNotFoundException("No se encontro una reparacion con ese ID"));

        if (!reparacion.getActivo()) {
            throw new ConflictiveStateException("La reparacion ya esta desactivada");
        }

        reparacion.setActivo(false);
        repository.save(reparacion);
    }

    @Override
    public Reparacion findById(Long id) {
        ReparacionEntity reparacion = repository.findById(id)
                .orElseThrow(() -> new EntryNotFoundException("No se encontro ninguna reparacion con ese ID"));

        return devolverModelo(reparacion);
    }

    @Override
    public Page<Reparacion> findAll(
            Pageable pageable,
            String usuario,
            List<String> trabajos,
            LocalDateTime fechaInicio,
            LocalDateTime fechaEntrega,
            Double precioMin,
            Double precioMax,
            Boolean activo
    ) {
        Specification<ReparacionEntity> spec = specification.byUsuario(usuario)
                .and(specification.byTrabajos(trabajos))
                .and(specification.byFechaRango(fechaInicio, fechaEntrega))
                .and(specification.byPrecioRango(precioMin, precioMax))
                .and(specification.byActivo(activo));

        Page<ReparacionEntity> entityPage = repository.findAll(spec, pageable);

        // Mapear usando devolverModelo
        return entityPage.map(this::devolverModelo);
    }

    @Override
    public Reparacion update(Long id, ReparacionDTO reparacionDTO) {
        ReparacionEntity reparacionExistente = repository.findById(id)
                .orElseThrow(() -> new EntryNotFoundException("Reparacion no encontrada"));

        // VALIDAR que no sea ya entregado
        if (reparacionExistente.getFechaEntrega() != null &&
                reparacionExistente.getFechaEntrega().isBefore(LocalDateTime.now())) {
            throw new ConflictiveStateException("No se puede modificar una reparacion ya entregada");
        }

        UsuarioEntity usuario = resolverUsuario(reparacionDTO.getUsuarioId());

        // trabajos nuevos
        List<TrabajoEntity> trabajosNuevos = resolverTrabajos(reparacionDTO.getTrabajos());

        actualizarCamposReparacion(reparacionExistente, reparacionDTO, usuario);

        // relaciones trabajos (desactivar viejos, activar/crear nuevos)
        gestionarRelacionesTrabajos(reparacionExistente, trabajosNuevos);

        return devolverModelo(reparacionExistente);
    }

    private void actualizarCamposReparacion(ReparacionEntity reparacionExistente, ReparacionDTO reparacionDTO, UsuarioEntity usuario) {
        reparacionExistente.setUsuario(usuario);  // Puede cambiar de luthier
        reparacionExistente.setDetalles(reparacionDTO.getDetalles());
        reparacionExistente.setFechaInicio(reparacionDTO.getFechaInicio());
        reparacionExistente.setFechaEntrega(reparacionDTO.getFechaEntrega());
        reparacionExistente.setPrecio(reparacionDTO.getPrecio());

        // activo NO se toca - responsabilidad de delete()
        // factura tampoco se toca

        repository.save(reparacionExistente);
    }

    private void gestionarRelacionesTrabajos(ReparacionEntity reparacion, List<TrabajoEntity> trabajosNuevos) {

        // GET TODAS las relaciones (activas + inactivas)
        List<ReparacionXTrabajoEntity> relacionesActuales =
                reparacionXTrabajoRepository.findByReparacion(reparacion);

        // desactivar trabajos que NO estan
        for (ReparacionXTrabajoEntity relacion : relacionesActuales) {
            boolean trabajoEnDTO = trabajosNuevos.stream()
                    .anyMatch(trabajo -> trabajo.getId().equals(relacion.getTrabajo().getId()));

            if (!trabajoEnDTO && relacion.getActivo()) {
                relacion.setActivo(false);
                reparacionXTrabajoRepository.save(relacion);
            }
        }

        // activar/crear trabajos que SI estan
        for (TrabajoEntity trabajoNuevo : trabajosNuevos) {
            List<ReparacionXTrabajoEntity> relacionExistente = relacionesActuales.stream()
                    .filter(rel -> rel.getTrabajo().getId().equals(trabajoNuevo.getId()))
                    .toList();

            if (!relacionExistente.isEmpty()) {
                // reactivar si existe pero esta inactiva
                ReparacionXTrabajoEntity relacion = relacionExistente.get(0);
                if (!relacion.getActivo()) {
                    relacion.setActivo(true);
                    reparacionXTrabajoRepository.save(relacion);
                }
            } else {
                // nueva relación
                ReparacionXTrabajoEntity nuevaRelacion = new ReparacionXTrabajoEntity();
                nuevaRelacion.setReparacion(reparacion);
                nuevaRelacion.setTrabajo(trabajoNuevo);
                nuevaRelacion.setActivo(true);
                reparacionXTrabajoRepository.save(nuevaRelacion);
            }
        }
    }

    @Override
    public Reparacion save(ReparacionDTO reparacionDTO) {
        return save(reparacionDTO, null);
    }

    @Override
    public Reparacion save(ReparacionDTO reparacionDTO, FacturaEntity factura) {
        UsuarioEntity usuario = resolverUsuario(reparacionDTO.getUsuarioId());

        List<TrabajoEntity> trabajos = resolverTrabajos(reparacionDTO.getTrabajos());

        ReparacionEntity reparacion = crearReparacion(reparacionDTO, usuario,  factura);

        // relaciones REPARACION_X_TRABAJO
        crearRelacionesTrabajos(reparacion, trabajos);

        return devolverModelo(reparacion);
    }

    private UsuarioEntity resolverUsuario(Long id) {
        return usuarioService.findEntityById(id).orElseThrow(() -> new EntryNotFoundException("Usuario no encontrado"));
    }

    private List<TrabajoEntity> resolverTrabajos(List<String> nombresTrabajos) {
        List<TrabajoEntity> trabajos = new ArrayList<>();

        for(String trabajo : nombresTrabajos) {
            Optional<TrabajoEntity> optionalTrabajo = trabajoService.findByNombre(trabajo);
            if(optionalTrabajo.isEmpty() || !optionalTrabajo.get().getActivo()) {
                trabajos.add(modelMapper.map(trabajoService.save(trabajo), TrabajoEntity.class));
            } else {
                trabajos.add(optionalTrabajo.get());
            }
        }
        return trabajos;
    }

    private ReparacionEntity crearReparacion(ReparacionDTO dto, UsuarioEntity usuario, FacturaEntity factura) {
        ReparacionEntity entity = new ReparacionEntity();
        entity.setUsuario(usuario);
        entity.setDetalles(dto.getDetalles());
        entity.setFechaInicio(dto.getFechaInicio());
        entity.setFechaEntrega(dto.getFechaEntrega());
        entity.setPrecio(dto.getPrecio());
        entity.setActivo(true);
        entity.setFactura(factura);  // puede ser null (independiente) o entity (desde factura)

        return repository.save(entity);
    }

    private void crearRelacionesTrabajos(ReparacionEntity reparacion, List<TrabajoEntity> trabajos) {
        for(TrabajoEntity trabajo : trabajos) {
            // busca si ya existe la relación
            List<ReparacionXTrabajoEntity> relacionesExistentes =
                    reparacionXTrabajoRepository.findByReparacionAndTrabajo(reparacion, trabajo);

            if (!relacionesExistentes.isEmpty()) {
                // reactivar la primera relación encontrada (deberia ser unica)
                ReparacionXTrabajoEntity relacionExistente = relacionesExistentes.get(0);
                relacionExistente.setActivo(true);
                reparacionXTrabajoRepository.save(relacionExistente);
            } else {
                // nueva relación
                ReparacionXTrabajoEntity nuevaRelacion = new ReparacionXTrabajoEntity();
                nuevaRelacion.setReparacion(reparacion);
                nuevaRelacion.setTrabajo(trabajo);
                nuevaRelacion.setActivo(true);
                reparacionXTrabajoRepository.save(nuevaRelacion);
            }
        }
    }

    private Reparacion devolverModelo(ReparacionEntity reparacion) {
        Reparacion modelo = new Reparacion();
        modelo.setId(reparacion.getId());
        modelo.setUsuario(modelMapper.map(reparacion.getUsuario(), Usuario.class));
        modelo.setDetalles(reparacion.getDetalles());
        modelo.setFechaInicio(reparacion.getFechaInicio());
        modelo.setFechaEntrega(reparacion.getFechaEntrega());
        modelo.setPrecio(reparacion.getPrecio());
        modelo.setActivo(reparacion.getActivo());

        // GET trabajos activos (igual que categ en Prod)
        List<Trabajo> trabajos = reparacionXTrabajoRepository
                .findByReparacionAndActivoIsTrue(reparacion)
                .stream()
                .map(relacion -> modelMapper.map(relacion.getTrabajo(), Trabajo.class))
                .toList();

        modelo.setTrabajos(trabajos);
        return modelo;
    }

    @Override
    public Optional<ReparacionEntity> findEntityById(Long id) {
        return repository.findById(id);
    }

    @Override
    public void actualizarReparacion(ReparacionEntity reparacion) {
        repository.save(reparacion);
    }

    @Override
    public List<Reparacion> findByFacturaId(Long facturaId) {
        return repository.findByFactura_Id(facturaId)
                .stream()
                .map(this::devolverModelo)
                .toList();
    }
}
