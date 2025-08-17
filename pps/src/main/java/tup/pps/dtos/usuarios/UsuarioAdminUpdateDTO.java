package tup.pps.dtos.usuarios;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UsuarioAdminUpdateDTO {
    String email;
    String password;
    String nombre;
    String apellido;
    Long rolId;
    Boolean activo;
}
