package com.foodtech.repository;
import com.foodtech.model.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByAvailableTrueOrderByPopularDescRatingDesc();
}
