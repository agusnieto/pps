package tup.pps.services.impl;

import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.payment.PaymentCreateRequest;
import com.mercadopago.client.payment.PaymentPayerRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tup.pps.dtos.PaymentDTO;
import tup.pps.dtos.PaymentResponse;
import tup.pps.models.Factura;
import tup.pps.services.FacturaService;
import tup.pps.services.PaymentService;

@Slf4j
@Service
public class PaymentServiceImpl implements PaymentService {

    @Value("${mercadopago.access.token}")
    private String accessToken;

    @Autowired
    private FacturaService facturaService;

    private PaymentClient paymentClient;

    @PostConstruct
    public void init() {
        // config mercado pago con el token
        MercadoPagoConfig.setAccessToken(accessToken);
        this.paymentClient = new PaymentClient();
        log.info("[ MERCADO PAGO ] MercadoPago SDK configurado");
    }

    @Override
    public PaymentResponse processPayment(PaymentDTO paymentDTO) {
        log.info("[ MERCADO PAGO ] Iniciando procesamiento de pago atómico");

        // new factura (reservar stock + sellar reparaciones)
        log.info("[ MERCADO PAGO ] Creando factura y reservando recursos...");
        Factura factura = facturaService.save(paymentDTO.getFactura());
        log.info("[ MERCADO PAGO ] Factura creada con ID: {}", factura.getId());

        try {

            // procesar pago
            log.info("[ MERCADO PAGO ] Procesando pago con MercadoPago...");
            Payment mpPayment = procesarPagoMercadoPago(paymentDTO, factura.getId());

            if (esPagoAprobado(mpPayment)) {
                // aprobado
                log.info("[ MERCADO PAGO ] Pago APROBADO! Payment ID: {}, Status: {}",
                        mpPayment.getId(), mpPayment.getStatus());

                return PaymentResponse.builder()
                        .success(true)
                        .paymentId(mpPayment.getId().toString())
                        .status(mpPayment.getStatus())
                        .factura(factura)
                        .build();

            } else {
                // rechazado -> cancelar factura
                log.warn("[ MERCADO PAGO ] Pago RECHAZADO! Status: {}, Detail: {}",
                        mpPayment.getStatus(), mpPayment.getStatusDetail());

                cancelarFactura(factura);

                return PaymentResponse.builder()
                        .success(false)
                        .paymentId(mpPayment.getId().toString())
                        .status(mpPayment.getStatus())
                        .errorMessage("Pago rechazado: " + mpPayment.getStatusDetail())
                        .build();
            }

        } catch (MPApiException e) {
            // Error de API de MercadoPago
            log.error("[ MERCADO PAGO ] Error de MercadoPago API: {}", e.getApiResponse().getContent(), e);
            cancelarFactura(factura);

            return crearError("Error en el procesamiento: " + e.getMessage());

        } catch (MPException e) {
            // Error gral de MercadoPago
            log.error("[ MERCADO PAGO ] Error de MercadoPago SDK: {}", e.getMessage(), e);
            cancelarFactura(factura);

            return crearError("Error técnico en el pago");
        } catch (Exception e) {
            // Error inesperado ??????????????????
            log.error("[ MERCADO PAGO ] Error inesperado en processPayment: {}", e.getMessage(), e);
            cancelarFactura(factura);

            return crearError("Error interno del servidor");
        }
    }

    // procesar con SDK de mercado pago
    private Payment procesarPagoMercadoPago(PaymentDTO paymentDTO, Long facturaId)
            throws MPException, MPApiException {

        PaymentCreateRequest request = PaymentCreateRequest.builder()
                .transactionAmount(paymentDTO.getAmount())
                .token(paymentDTO.getToken())
                .description("Compra en Cuatro Acordes - Factura #" + facturaId)
                .installments(paymentDTO.getInstallments() != null ? paymentDTO.getInstallments() : 1)
                .paymentMethodId(paymentDTO.getPaymentMethodId())
                .payer(PaymentPayerRequest.builder()
                        .email(paymentDTO.getEmail())
                        .build())
                .externalReference("FACTURA_" + facturaId) // tracking
                .build();

        return paymentClient.create(request);
    }

    private boolean esPagoAprobado(Payment payment) {
        return "approved".equals(payment.getStatus());
    }

    private void cancelarFactura(Factura factura) {
        try {
            log.info("[ MERCADO PAGO ] Cancelando factura ID: {} - Liberando recursos...", factura.getId());
            facturaService.delete(factura.getId());
            log.info("[ MERCADO PAGO ] Factura cancelada correctamente");
        } catch (Exception e) {
            log.error("[ MERCADO PAGO ] ERROR: No se pudo cancelar la factura ID: {}", factura.getId(), e);
        }
    }

    private PaymentResponse crearError(String mensajeError) {
        return PaymentResponse.builder()
                .success(false)
                .errorMessage(mensajeError)
                .build();
    }
}
