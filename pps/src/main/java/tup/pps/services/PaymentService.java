package tup.pps.services;

import org.springframework.stereotype.Service;
import tup.pps.dtos.PaymentDTO;
import tup.pps.dtos.PaymentResponse;

@Service
public interface PaymentService {
    PaymentResponse processPayment(PaymentDTO paymentDTO);
}
