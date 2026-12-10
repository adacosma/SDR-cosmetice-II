package com.form.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String label;
    private String brand;

    @Column(nullable = false)
    private String name;

    private Double price;

    @Column(columnDefinition = "TEXT")
    private String ingredients;

    private Boolean combination;
    private Boolean dry;
    private Boolean normal;
    private Boolean oily;
    private Boolean sensitive;

    public Long getId() { return id; }
    public String getLabel() { return label; }
    public String getBrand() { return brand; }
    public String getName() { return name; }
    public Double getPrice() { return price; }
    public String getIngredients() { return ingredients; }
    public Boolean getCombination() { return combination; }
    public Boolean getDry() { return dry; }
    public Boolean getNormal() { return normal; }
    public Boolean getOily() { return oily; }
    public Boolean getSensitive() { return sensitive; }
}
