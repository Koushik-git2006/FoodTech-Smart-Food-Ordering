package com.foodtech.dto;
import jakarta.validation.constraints.*;
import java.util.List;
public class OrderRequest {
    @NotBlank private String customerName;
    @NotBlank private String phone;
    @NotBlank private String address;
    @NotEmpty private List<Item> items;
    public static class Item {
        @NotNull private Long foodId;
        @NotNull @Min(1) private Integer quantity;
        public Long getFoodId(){return foodId;} public void setFoodId(Long v){foodId=v;}
        public Integer getQuantity(){return quantity;} public void setQuantity(Integer v){quantity=v;}
    }
    public String getCustomerName(){return customerName;} public void setCustomerName(String v){customerName=v;}
    public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
    public String getAddress(){return address;} public void setAddress(String v){address=v;}
    public List<Item> getItems(){return items;} public void setItems(List<Item> v){items=v;}
}
