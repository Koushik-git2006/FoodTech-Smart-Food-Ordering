package com.foodtech.controller;

import com.foodtech.dto.OrderRequest;
import com.foodtech.model.*;
import com.foodtech.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderRepository orders;
    private final FoodRepository foods;
    public OrderController(OrderRepository orders,FoodRepository foods){this.orders=orders;this.foods=foods;}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerOrder place(@Valid @RequestBody OrderRequest request){
        CustomerOrder order=new CustomerOrder();
        order.setCustomerName(request.getCustomerName());
        order.setPhone(request.getPhone());
        order.setAddress(request.getAddress());
        BigDecimal total=BigDecimal.ZERO;
        for(OrderRequest.Item requested:request.getItems()){
            Food food=foods.findById(requested.getFoodId())
                .orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Food item not found"));
            if(!Boolean.TRUE.equals(food.getAvailable())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Food unavailable: "+food.getName());
            OrderItem item=new OrderItem();
            item.setFoodId(food.getId()); item.setFoodName(food.getName());
            item.setQuantity(requested.getQuantity()); item.setUnitPrice(food.getPrice()); item.setOrder(order);
            order.getItems().add(item);
            total=total.add(food.getPrice().multiply(BigDecimal.valueOf(requested.getQuantity())));
        }
        order.setTotal(total);
        return orders.save(order);
    }

    @GetMapping
    public List<CustomerOrder> all(){return orders.findAllByOrderByCreatedAtDesc();}

    @PutMapping("/{id}/status")
    public CustomerOrder updateStatus(@PathVariable Long id, @RequestBody StatusRequest request){
        CustomerOrder order=orders.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found"));
        List<String> allowed=List.of("CONFIRMED","PREPARING","OUT_FOR_DELIVERY","DELIVERED","CANCELLED");
        String status=request.status()==null?"":request.status().toUpperCase();
        if(!allowed.contains(status)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid order status");
        order.setStatus(status); return orders.save(order);
    }
    public record StatusRequest(String status) {}

    @GetMapping("/{id}")
    public CustomerOrder one(@PathVariable Long id){return orders.findById(id)
        .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found"));}
}
