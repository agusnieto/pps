package tup.pps.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentDTO {
    // Datos de la factura
    private FacturaDTO factura;

    // Datos del pago (vienen del frontend)
    private String token;           // cosa generada por payment brick
    private String paymentMethodId; // ej: "visa", "master"
    private Integer installments;   // cuotas
    private String email;           
    private BigDecimal amount;      // total
}
