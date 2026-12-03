package kz.qazaqtech.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Allows the React website (a different origin: port 5173) to call the API from the browser.
 *
 * <p>Any port on localhost / 127.0.0.1 is allowed, because Vite moves to 5174, 5175, ...
 * when 5173 is busy, and the old fixed list then blocked every request.
 * The VS Code extension is not a browser, so CORS does not apply to it.
 */
@Configuration
public class CorsConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOriginPatterns("http://localhost:*", "http://127.0.0.1:*")
                        .allowedMethods("GET");
            }
        };
    }
}
