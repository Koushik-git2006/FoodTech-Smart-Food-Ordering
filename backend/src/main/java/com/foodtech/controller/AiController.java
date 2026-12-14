package com.foodtech.controller;

import com.foodtech.model.Food;
import com.foodtech.repository.FoodRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final FoodRepository foods;
    @Value("${groq.api.key:}") private String apiKey;
    @Value("${groq.api.url}") private String apiUrl;
    @Value("${groq.model}") private String model;

    public AiController(FoodRepository foods){this.foods=foods;}

    public record RecommendRequest(String prompt, Boolean vegetarian, Double maxPrice) {}
    public record RecommendResponse(String message, List<Food> recommendations, String mode) {}

    @PostMapping("/recommend")
    public RecommendResponse recommend(@RequestBody RecommendRequest request){
        List<Food> menu=foods.findByAvailableTrueOrderByPopularDescRatingDesc();
        String rawPrompt=Optional.ofNullable(request.prompt()).orElse("").trim();
        if(!rawPrompt.isBlank() && apiKey!=null && !apiKey.isBlank()) {
            try {
                String menuText=menu.stream().limit(30).map(f->f.getName()+" | ₹"+f.getPrice()+" | "+f.getCategory()+" | vegetarian="+f.getVegetarian()+" | "+f.getDescription()).collect(Collectors.joining("\n"));
                Map<String,Object> body=Map.of("model",model,"temperature",0.4,"max_tokens",220,"messages",List.of(
                    Map.of("role","system","content","You are Foodie Chef, a concise food ordering assistant. Recommend only dishes from the supplied menu. Mention exact names and prices. If preferences do not match, say so. Do not invent menu items."),
                    Map.of("role","user","content","Menu:\n"+menuText+"\nCustomer request: "+rawPrompt)));
                HttpHeaders headers=new HttpHeaders(); headers.setBearerAuth(apiKey); headers.setContentType(MediaType.APPLICATION_JSON);
                RestTemplate client=new RestTemplate();
                Map response=client.postForObject(apiUrl,new HttpEntity<>(body,headers),Map.class);
                List choices=(List)response.get("choices"); Map first=(Map)choices.get(0); Map message=(Map)first.get("message");
                String answer=String.valueOf(message.get("content"));
                return new RecommendResponse(answer, rulePicks(request,menu), "GROQ");
            } catch(Exception ignored) { /* Safe fallback to deterministic local matching. */ }
        }
        String prompt=rawPrompt.toLowerCase();
        boolean veg=Boolean.TRUE.equals(request.vegetarian()) || prompt.contains("vegetarian") || prompt.contains("veg");
        Double budget=request.maxPrice();
        if(budget==null){
            var matcher=java.util.regex.Pattern.compile("(?:under|below|within|₹|rs\\.?\\s*)(\\d{2,5})").matcher(prompt);
            if(matcher.find()) try { budget=Double.parseDouble(matcher.group(1)); } catch(Exception ignored) {}
        }
        final Double max=budget;
        List<Food> picks=menu.stream()
            .filter(f->!veg || Boolean.TRUE.equals(f.getVegetarian()))
            .filter(f->max==null || f.getPrice().doubleValue()<=max)
            .sorted(Comparator.comparing(Food::getPopular,Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(Food::getRating,Comparator.nullsLast(Comparator.reverseOrder())))
            .limit(4).collect(Collectors.toList());
        String message=picks.isEmpty()
            ? "I couldn't find an exact match. Try increasing your budget or changing your preferences."
            : "Here are a few tasty matches based on your preferences. I considered your dietary choice, budget and our menu ratings.";
        return new RecommendResponse(message,picks,"BUILT_IN");
    }
    private List<Food> rulePicks(RecommendRequest request,List<Food> menu){
        String prompt=Optional.ofNullable(request.prompt()).orElse("").toLowerCase();
        boolean veg=Boolean.TRUE.equals(request.vegetarian()) || prompt.contains("vegetarian") || prompt.contains("veg");
        Double budget=request.maxPrice();
        if(budget==null){var matcher=java.util.regex.Pattern.compile("(?:under|below|within|₹|rs\\.?\\s*)(\\d{2,5})").matcher(prompt);if(matcher.find())try{budget=Double.parseDouble(matcher.group(1));}catch(Exception ignored){}}
        final Double max=budget;
        return menu.stream().filter(f->!veg||Boolean.TRUE.equals(f.getVegetarian())).filter(f->max==null||f.getPrice().doubleValue()<=max).limit(4).toList();
    }
}
