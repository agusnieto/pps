package tup.pps.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import tup.pps.models.Factura;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PaymentResponse {
    private boolean success;
    private String paymentId;
    private String status;
    private Factura factura;
    private String errorMessage;
}
