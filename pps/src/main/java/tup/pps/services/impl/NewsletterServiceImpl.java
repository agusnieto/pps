package tup.pps.services.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import tup.pps.entities.SubscripcionEntity;
import tup.pps.exceptions.EntryNotFoundException;
import tup.pps.repositories.SubscripcionRepository;
import tup.pps.services.NewsletterService;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NewsletterServiceImpl implements NewsletterService {

    @Autowired
    private SubscripcionRepository subscripcionRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Override
    public void enviarATodos(String mensaje) {
        // GET subscripciones activas
        List<SubscripcionEntity> suscripciones = subscripcionRepository.findByActivoTrue();

        // un email por vez
        for(SubscripcionEntity sub : suscripciones) {
            enviarEmail(sub.getEmail(), mensaje);
        }
    }

    @Override
    public void subscribirse(String email) {
        SubscripcionEntity subscripcion = new SubscripcionEntity();
        subscripcion.setEmail(email);
        subscripcion.setFechaAlta(LocalDateTime.now());
        subscripcion.setActivo(true);

        subscripcionRepository.save(subscripcion);
        System.out.println("Nueva suscripción: " + email);
    }

    @Override
    public void desuscribirse(String email) {
        SubscripcionEntity subscripcion = subscripcionRepository.findByEmail(email)
                .orElseThrow(() -> new EntryNotFoundException("Email no encontrado: " + email));

        subscripcion.setFechaBaja(LocalDateTime.now());
        subscripcion.setActivo(false);

        subscripcionRepository.save(subscripcion);
        System.out.println("Desuscripción: " + email);
    }

    private void enviarEmail(String destinatario, String mensaje) {
        try {
            SimpleMailMessage email = new SimpleMailMessage();
            email.setTo(destinatario);
            email.setSubject("Newsletter - 4 Acordes");
            email.setText(mensaje);
            email.setFrom("4acordescba@gmail.com");

            mailSender.send(email);
            System.out.println("Email enviado a: " + destinatario);

        } catch (Exception e) {
            System.err.println("Error enviando email a " + destinatario + ": " + e.getMessage());
            // SIN excepcion para que siga enviando
        }
    }
}
