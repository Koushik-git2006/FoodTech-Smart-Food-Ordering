package com.foodtech.controller;

import com.foodtech.model.CustomerOrder;
import com.foodtech.repository.FoodRepository;
import com.foodtech.repository.OrderRepository;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final OrderRepository orders; private final FoodRepository foods;
    public AdminController(OrderRepository orders, FoodRepository foods){this.orders=orders;this.foods=foods;}
    @GetMapping("/dashboard")
    public Map<String,Object> dashboard(){
        List<CustomerOrder> all=orders.findAllByOrderByCreatedAtDesc();
        BigDecimal revenue=all.stream().filter(o->!"CANCELLED".equals(o.getStatus())).map(CustomerOrder::getTotal).filter(Objects::nonNull).reduce(BigDecimal.ZERO,BigDecimal::add);
        long today=all.stream().filter(o->o.getCreatedAt()!=null && o.getCreatedAt().toLocalDate().equals(LocalDate.now())).count();
        Map<String,Long> statuses=new LinkedHashMap<>();
        for(String s:List.of("CONFIRMED","PREPARING","OUT_FOR_DELIVERY","DELIVERED","CANCELLED")) statuses.put(s,all.stream().filter(o->s.equals(o.getStatus())).count());
        Map<String,Object> result=new LinkedHashMap<>(); result.put("totalOrders",all.size()); result.put("todayOrders",today); result.put("revenue",revenue); result.put("foodCount",foods.count()); result.put("statuses",statuses); result.put("recentOrders",all.stream().limit(8).toList()); return result;
    }
}
