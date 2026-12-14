package com.form.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Table(name = "products")
@Getter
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
}
