package tup.pps.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tup.pps.entities.SubscripcionEntity;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubscripcionRepository extends JpaRepository<SubscripcionEntity, Long> {
    List<SubscripcionEntity> findByActivoTrue();  // Solo activos
    Optional<SubscripcionEntity> findByEmail(String email);
}
