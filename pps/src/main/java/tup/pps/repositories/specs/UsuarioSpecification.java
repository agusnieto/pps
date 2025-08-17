package tup.pps.repositories.specs;

import lombok.NoArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;
import tup.pps.entities.UsuarioEntity;

import java.time.LocalDateTime;

@Component
@NoArgsConstructor
public class UsuarioSpecification {

    public Specification<UsuarioEntity> byEmail(String email) {
        return (root, query, builder) -> {
            if (email == null || email.isBlank()) {
                return builder.conjunction();
            }
            String pattern = "%" + email + "%";
            return builder.like(root.get("email"), pattern);
        };
    }

    public Specification<UsuarioEntity> byNombreApellido(String nombreApellido) {
        return (root, query, builder) -> {
            if (nombreApellido == null || nombreApellido.isBlank()) {
                return builder.conjunction();
            }

            // nombre OR apellido (empieza por NO CONTIENE)
            String pattern = nombreApellido + "%";

            return builder.or(
                    builder.like(root.get("nombre"), pattern),
                    builder.like(root.get("apellido"), pattern)
            );
        };
    }

    public Specification<UsuarioEntity> byRol(Long rolId) {
        return (root, query, builder) -> {
            if (rolId == null) {
                return builder.conjunction();
            }
            return builder.equal(root.get("rol").get("id"), rolId);
        };
    }

    public Specification<UsuarioEntity> byFechaRango(LocalDateTime fechaDesde, LocalDateTime fechaHasta) {
        return (root, query, builder) -> {
            if (fechaDesde == null && fechaHasta == null) {
                return builder.conjunction();
            }

            if (fechaHasta == null) {
                return builder.greaterThanOrEqualTo(root.get("fechaCreacion"), fechaDesde);
            }

            if (fechaDesde == null) {
                return builder.lessThanOrEqualTo(root.get("fechaCreacion"), fechaHasta);
            }

            return builder.between(root.get("fechaCreacion"), fechaDesde, fechaHasta);
        };
    }

    public Specification<UsuarioEntity> byActivo(Boolean activo) {
        return (root, query, builder) -> {
            if (activo == null) {
                return builder.conjunction();
            }
            return builder.equal(root.get("activo"), activo);
        };
    }
}
