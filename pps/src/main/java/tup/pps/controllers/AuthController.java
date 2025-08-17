package tup.pps.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tup.pps.dtos.usuarios.UsuarioDTO;
import tup.pps.entities.UsuarioEntity;
import tup.pps.services.UsuarioService;

/**
 * Endpoints especificos de autenticación
 *
 * Separado de UsuarioController
 * - AuthController: Información de sesion actual
 * - UsuarioController: CRUD de usuarios
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    /**
     * GET información del usuario actualmente autenticado.
     * Se ejecuta automaticamente desp de login para cargar datos en el frontend.
     *
     * @param authentication del spring security
     * @return UsuarioDTO con datos del usuario actual (sin password)
     */
    @GetMapping("/me")
    public ResponseEntity<UsuarioDTO> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();

        UsuarioEntity usuario = usuarioService.findByEmail(email);

        UsuarioDTO usuarioDTO = new UsuarioDTO(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getNombre(),
                usuario.getApellido(),
                usuario.getRol().getNombre()
        );

        return ResponseEntity.ok(usuarioDTO);
    }
}
