package com.foodtech.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;

@Entity
@Table(name="order_items")
public class OrderItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private Long foodId;
    private String foodName;
    private Integer quantity;
    private BigDecimal unitPrice;

    @ManyToOne(fetch=FetchType.LAZY)
    @JoinColumn(name="order_id")
    private CustomerOrder order;

    public OrderItem() {}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public Long getFoodId(){return foodId;} public void setFoodId(Long v){foodId=v;}
    public String getFoodName(){return foodName;} public void setFoodName(String v){foodName=v;}
    public Integer getQuantity(){return quantity;} public void setQuantity(Integer v){quantity=v;}
    public BigDecimal getUnitPrice(){return unitPrice;} public void setUnitPrice(BigDecimal v){unitPrice=v;}
    @JsonIgnore public CustomerOrder getOrder(){return order;} public void setOrder(CustomerOrder v){order=v;}
}
