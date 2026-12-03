package kz.qazaqtech.service;

import java.util.Comparator;
import java.util.List;
import kz.qazaqtech.exception.TermNotFoundException;
import kz.qazaqtech.model.Term;
import kz.qazaqtech.repository.TermRepository;
import kz.qazaqtech.search.TermMatcher;
import org.springframework.stereotype.Service;

@Service
public class TermService {

    private final TermRepository repository;

    public TermService(TermRepository repository) {
        this.repository = repository;
    }

    public List<Term> getAll(String category) {
        if (category == null || category.isBlank()) {
            return repository.findAllByOrderByEnglishTermAsc();
        }
        return repository.findByCategoryOrderByEnglishTermAsc(category.trim());
    }

    /**
     * Searches English name, Kazakh translation, tags and explanation, ignoring case,
     * punctuation and Kazakh-specific letters. Best matches first. Optionally limited to one category.
     *
     * <p>The dictionary is small (hundreds of terms), so matching is done in Java instead of SQL.
     * That keeps Kazakh letters working the same way regardless of the database locale.
     */
    public List<Term> search(String word, String category) {
        TermMatcher.Query query = TermMatcher.query(word);
        if (query.isEmpty()) {
            return List.of();
        }
        return getAll(category).stream()
                .map(t -> new Scored(t, query.score(t.getEnglishTerm(), t.getKazakhTranslation(), t.tagsText(), t.getKazakhExplanation())))
                .filter(s -> s.score() > 0)
                .sorted(Comparator.comparingInt(Scored::score).reversed()
                        .thenComparing(s -> s.term().getEnglishTerm(), String.CASE_INSENSITIVE_ORDER))
                .map(Scored::term)
                .toList();
    }

    public Term getById(Long id) {
        return repository.findById(id).orElseThrow(() -> new TermNotFoundException(id));
    }

    private record Scored(Term term, int score) {
    }
}
