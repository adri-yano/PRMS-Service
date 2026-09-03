package com.erp.prms.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.util.StringUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * Browser-accessible Keycloak URL.
     * Tokens issued to the frontend carry iss = {publicUrl}/realms/{realm}.
     */
    @Value("${keycloak.public-url:http://localhost:8180}")
    private String keycloakPublicUrl;

    @Value("${keycloak.realm:prms}")
    private String keycloakRealm;

    /**
     * Optional JWK-set URI.
     * In Docker Compose this is set to http://keycloak:8080/... so the backend
     * fetches signing keys over the Docker network without going through the host.
     * When blank, the JWK-set is derived from the public URL.
     */
    @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri:}")
    private String jwkSetUri;

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        String extraOrigins = System.getenv("CORS_ALLOWED_ORIGINS");
        List<String> origins = new ArrayList<>(List.of("http://localhost:3000", "http://localhost:3001"));
        if (extraOrigins != null && !extraOrigins.isBlank()) {
            for (String o : extraOrigins.split(",")) {
                String trimmed = o.trim();
                if (!trimmed.isEmpty()) origins.add(trimmed);
            }
        }
        config.setAllowedOrigins(origins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    /**
     * JwtDecoder that:
     * 1. Fetches signing keys from the Docker-internal JWK-set URI (keycloak:8080).
     * 2. Validates the 'iss' claim against the browser-accessible public URL.
     *
     * This lets the backend (inside Docker) accept tokens issued to the browser
     * at http://localhost:8180 without needing to reach outside the Docker network
     * for key material.
     */
    @Bean
    JwtDecoder jwtDecoder() {
        String expectedIssuer = keycloakPublicUrl.replaceAll("/$", "")
                + "/realms/" + keycloakRealm;

        // Determine JWK-set URI: explicit config takes priority, then derived from public URL
        String effectiveJwkSetUri = StringUtils.hasText(jwkSetUri)
                ? jwkSetUri
                : expectedIssuer + "/protocol/openid-connect/certs";

        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(effectiveJwkSetUri).build();

        List<OAuth2TokenValidator<Jwt>> validators = new ArrayList<>();
        validators.add(new JwtTimestampValidator());
        validators.add(new JwtClaimValidator<>(JwtClaimNames.ISS, expectedIssuer::equals));
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(validators));

        return decoder;
    }

    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            List<org.springframework.security.core.GrantedAuthority> authorities = new ArrayList<>();
            var realmAccess = jwt.getClaimAsMap("realm_access");
            if (realmAccess != null) {
                Object rolesObj = realmAccess.get("roles");
                if (rolesObj instanceof List<?> roles) {
                    roles.stream()
                            .filter(String.class::isInstance)
                            .map(String.class::cast)
                            .map(r -> new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + r))
                            .forEach(authorities::add);
                }
            }
            return authorities;
        });
        converter.setPrincipalClaimName("preferred_username");
        return converter;
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/actuator/health").permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/v1/vendors/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .requestMatchers(HttpMethod.POST, "/api/v1/vendors").hasRole("PROCUREMENT_ADMIN")
                        .requestMatchers("/api/v1/approvals/**").hasRole("PROCUREMENT_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/v1/requisitions").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER")
                        .requestMatchers("/api/v1/requisitions/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER")
                        .requestMatchers("/api/v1/rfqs/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER")
                        .requestMatchers("/api/v1/purchase-orders/**").hasAnyRole("PROCUREMENT_ADMIN", "SUPPLIER")
                        .requestMatchers("/api/v1/goods-receipts/**").hasAnyRole("PROCUREMENT_ADMIN", "SUPPLIER")
                        .requestMatchers("/api/v1/invoices/**").hasAnyRole("PROCUREMENT_ADMIN", "SUPPLIER")
                        .requestMatchers("/api/v1/contracts/**").hasAnyRole("PROCUREMENT_ADMIN", "SUPPLIER")
                        .requestMatchers("/api/v1/quotations/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .requestMatchers("/api/v1/dashboard/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .requestMatchers("/api/v1/audit-logs/**").hasRole("PROCUREMENT_ADMIN")
                        .requestMatchers("/api/v1/integration/hrm/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .requestMatchers("/api/v1/integration/mms/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .requestMatchers("/api/v1/integration/**").hasAnyRole("PROCUREMENT_ADMIN", "REQUESTER", "SUPPLIER")
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt
                        .decoder(jwtDecoder())
                        .jwtAuthenticationConverter(jwtAuthenticationConverter())))
                .build();
    }
}
