package com.foodtech.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "foods")
public class Food {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank private String name;
    @NotBlank @Column(length = 1000) private String description;
    @NotBlank private String category;
    @NotNull @DecimalMin("1.0") private BigDecimal price;
    private String imageUrl;
    private Double rating = 4.5;
    private Integer prepMinutes = 20;
    private Boolean vegetarian = true;
    private Boolean popular = false;
    private Boolean available = true;
    private String tags;

    public Food() {}
    public Food(String name, String description, String category, BigDecimal price, String imageUrl,
                Double rating, Integer prepMinutes, Boolean vegetarian, Boolean popular, Boolean available, String tags) {
        this.name=name; this.description=description; this.category=category; this.price=price;
        this.imageUrl=imageUrl; this.rating=rating; this.prepMinutes=prepMinutes; this.vegetarian=vegetarian;
        this.popular=popular; this.available=available; this.tags=tags;
    }
    public Long getId(){return id;} public void setId(Long id){this.id=id;}
    public String getName(){return name;} public void setName(String v){this.name=v;}
    public String getDescription(){return description;} public void setDescription(String v){this.description=v;}
    public String getCategory(){return category;} public void setCategory(String v){this.category=v;}
    public BigDecimal getPrice(){return price;} public void setPrice(BigDecimal v){this.price=v;}
    public String getImageUrl(){return imageUrl;} public void setImageUrl(String v){this.imageUrl=v;}
    public Double getRating(){return rating;} public void setRating(Double v){this.rating=v;}
    public Integer getPrepMinutes(){return prepMinutes;} public void setPrepMinutes(Integer v){this.prepMinutes=v;}
    public Boolean getVegetarian(){return vegetarian;} public void setVegetarian(Boolean v){this.vegetarian=v;}
    public Boolean getPopular(){return popular;} public void setPopular(Boolean v){this.popular=v;}
    public Boolean getAvailable(){return available;} public void setAvailable(Boolean v){this.available=v;}
    public String getTags(){return tags;} public void setTags(String v){this.tags=v;}
}
