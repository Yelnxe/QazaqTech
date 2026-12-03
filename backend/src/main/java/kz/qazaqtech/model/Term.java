package kz.qazaqtech.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "terms")
public class Term {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "english_term", nullable = false, unique = true)
    private String englishTerm;

    @Column(name = "kazakh_translation", nullable = false)
    private String kazakhTranslation;

    @Column(name = "kazakh_explanation", nullable = false, columnDefinition = "TEXT")
    private String kazakhExplanation;

    @Column(nullable = false)
    private String category;

    @Column(columnDefinition = "TEXT")
    private String example;

    /** Comma-separated synonyms, abbreviations and alternative names used only to make search smarter. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String tags = "";

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public Long getId() {
        return id;
    }

    public String getEnglishTerm() {
        return englishTerm;
    }

    public String getKazakhTranslation() {
        return kazakhTranslation;
    }

    public String getKazakhExplanation() {
        return kazakhExplanation;
    }

    public String getCategory() {
        return category;
    }

    public String getExample() {
        return example;
    }

    /** Tags as a list for the JSON response, e.g. ["extends", "OOP"]. */
    public List<String> getTags() {
        if (tags == null || tags.isBlank()) {
            return List.of();
        }
        return Arrays.stream(tags.split(",")).map(String::trim).filter(t -> !t.isEmpty()).toList();
    }

    /** The raw comma-separated tags, for the search code. */
    public String tagsText() {
        return tags == null ? "" : tags;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}
