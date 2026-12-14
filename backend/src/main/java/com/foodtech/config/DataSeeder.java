package com.foodtech.config;

import com.foodtech.model.Food;
import com.foodtech.repository.FoodRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedFoods(FoodRepository repo){
        return args -> {
            if(repo.count()>0) return;
            repo.saveAll(List.of(
                food("Truffle Mushroom Burger","Juicy grilled patty, sautéed mushrooms, truffle mayo and crisp lettuce.","Burgers",249,"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",4.9,18,true,true,"mushroom,truffle,comfort"),
                food("Smoky Paneer Tikka Bowl","Chargrilled paneer, fragrant rice, crunchy salad and mint chutney.","Bowls",219,"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",4.8,16,true,true,"paneer,spicy,protein"),
                food("Classic Margherita Pizza","Stone-baked crust with basil, mozzarella and slow-cooked tomato sauce.","Pizza",299,"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900",4.7,22,true,false,"pizza,cheese,italian"),
                food("Crispy Chicken Bao","Soft steamed buns with crispy chicken, slaw and sesame chilli glaze.","Asian",269,"https://images.unsplash.com/photo-1563245372-f21724e3856d?w=900",4.8,20,false,true,"chicken,asian,spicy"),
                food("Avocado Garden Toast","Sourdough toast, smashed avocado, cherry tomatoes and lemon herbs.","Healthy",189,"https://images.unsplash.com/photo-1525351484163-7529414344d8?w=900",4.6,12,true,false,"healthy,avocado,light"),
                food("Loaded Masala Fries","Golden fries tossed in house masala with creamy coriander dip.","Sides",129,"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900",4.7,10,true,true,"fries,spicy,snack"),
                food("Chocolate Lava Cake","Warm chocolate cake with a rich molten centre.","Desserts",149,"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900",4.9,12,true,false,"chocolate,dessert,sweet"),
                food("Mango Mint Cooler","Fresh mango, mint, lime and sparkling water.","Drinks",99,"https://images.unsplash.com/photo-1546173159-315724a31696?w=900",4.5,5,true,false,"mango,drink,refreshing")
            ));
        };
    }
    private Food food(String n,String d,String c,int p,String img,double r,int mins,boolean veg,boolean popular,String tags){
        return new Food(n,d,c,BigDecimal.valueOf(p),img,r,mins,veg,popular,true,tags);
    }
}
