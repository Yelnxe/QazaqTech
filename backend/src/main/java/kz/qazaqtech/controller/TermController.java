package kz.qazaqtech.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import kz.qazaqtech.model.Term;
import kz.qazaqtech.service.TermService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/terms")
@Validated
public class TermController {

    private final TermService service;

    public TermController(TermService service) {
        this.service = service;
    }

    @GetMapping
    public List<Term> getAll(@RequestParam(required = false) String category) {
        return service.getAll(category);
    }

    @GetMapping("/search")
    public List<Term> search(@RequestParam @NotBlank @Size(max = 100) String word,
                             @RequestParam(required = false) String category) {
        return service.search(word, category);
    }

    @GetMapping("/{id}")
    public Term getById(@PathVariable Long id) {
        return service.getById(id);
    }
}
