package com.form.backend.controller;

import com.form.backend.dto.ProductResponse;
import com.form.backend.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/filtered")
    public List<ProductResponse> getFilteredProducts(
            @RequestParam Long userId,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String category
    ) {
        return productService.getFilteredProducts(userId, maxPrice, category);
    }
}