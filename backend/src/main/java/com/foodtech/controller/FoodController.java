package com.foodtech.controller;

import com.foodtech.model.Food;
import com.foodtech.repository.FoodRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/foods")
public class FoodController {
    private final FoodRepository repository;
    public FoodController(FoodRepository repository){this.repository=repository;}

    @GetMapping
    public List<Food> all(){return repository.findByAvailableTrueOrderByPopularDescRatingDesc();}

    @GetMapping("/{id}")
    public Food one(@PathVariable Long id){return repository.findById(id)
        .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Food not found"));}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Food create(@Valid @RequestBody Food food){food.setId(null); return repository.save(food);}

    @PutMapping("/{id}")
    public Food update(@PathVariable Long id,@Valid @RequestBody Food input){
        Food food=repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        food.setName(input.getName()); food.setDescription(input.getDescription()); food.setCategory(input.getCategory());
        food.setPrice(input.getPrice()); food.setImageUrl(input.getImageUrl()); food.setRating(input.getRating());
        food.setPrepMinutes(input.getPrepMinutes()); food.setVegetarian(input.getVegetarian());
        food.setPopular(input.getPopular()); food.setAvailable(input.getAvailable()); food.setTags(input.getTags());
        return repository.save(food);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id){repository.deleteById(id);}
}
