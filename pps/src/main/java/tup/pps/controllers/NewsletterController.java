package tup.pps.controllers;

import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tup.pps.services.NewsletterService;

@RestController
@RequestMapping("/newsletter")
@AllArgsConstructor
public class NewsletterController {

    @Autowired
    private NewsletterService newsletterService;

    @PostMapping
    public ResponseEntity<String> enviarNewsletter(@RequestBody String mensaje) {
        newsletterService.enviarATodos(mensaje);
        return ResponseEntity.ok("Enviado correctamente");
    }

    @PostMapping("/subscribirse")
    public ResponseEntity<String> subscribirse(@RequestBody String email) {
        newsletterService.subscribirse(email);
        return ResponseEntity.status(HttpStatus.CREATED).body("Suscripción exitosa");
    }

    @PostMapping("/desuscribirse")
    public ResponseEntity<String> desuscribirse(@RequestBody String email) {
        newsletterService.desuscribirse(email);
        return ResponseEntity.ok("Desuscripción exitosa");
    }
}
