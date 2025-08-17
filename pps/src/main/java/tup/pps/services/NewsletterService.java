package tup.pps.services;

import org.springframework.stereotype.Service;

@Service
public interface NewsletterService {
    void enviarATodos(String mensaje);
    void subscribirse(String email);
    void desuscribirse(String email);
}
