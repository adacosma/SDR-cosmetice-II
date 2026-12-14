package com.form.backend.controller;

import com.form.backend.dto.UpdateSkinTypeRequest;
import com.form.backend.dto.UserProfileResponse;
import com.form.backend.service.UserProfileService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class UserController {

    private final UserProfileService userProfileService;

    public UserController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @GetMapping("/{userId}/profile")
    public UserProfileResponse getUserProfile(@PathVariable Long userId) {
        return userProfileService.getUserProfile(userId);
    }

    @PatchMapping("/{userId}/skin-type")
    public UserProfileResponse updateSkinType(
            @PathVariable Long userId,
            @RequestBody UpdateSkinTypeRequest request
    ) {
        return userProfileService.updateSkinType(userId, request.skinType());
    }
}