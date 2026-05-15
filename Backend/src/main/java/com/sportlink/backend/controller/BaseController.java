package com.sportlink.backend.controller;

import com.sportlink.backend.model.User;
import org.springframework.security.core.Authentication;

/** Package-private base class — provides the authenticated user's id to all controllers. */
abstract class BaseController {

    protected Long getCurrentUserId(Authentication auth) {
        return ((User) auth.getPrincipal()).getId();
    }
}
