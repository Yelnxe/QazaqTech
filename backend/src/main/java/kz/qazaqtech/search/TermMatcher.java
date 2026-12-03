package kz.qazaqtech.search;

import java.util.Arrays;

/**
 * Decides whether a term matches what the user typed, and how well.
 *
 * <p>A term is searched by its English name, Kazakh translation, tags (synonyms,
 * abbreviations, Russian names) and Kazakh explanation. A higher score means a better
 * match; 0 means no match. Results are meant to be sorted by score, highest first.
 *
 * <p>Score ladder (highest that applies wins):
 * <pre>
 * 100 English name equals the query        60 tag starts with the query
 *  95 Kazakh translation equals the query   50 tag contains the query
 *  90 English name starts with the query    25 explanation contains the query
 *  85 a tag equals the query                20 several words: every word found somewhere
 *  80 Kazakh translation starts with query
 *  75 a word of the English name starts with the query
 *  70 English name contains the query
 *  65 Kazakh translation contains the query
 * </pre>
 */
public final class TermMatcher {

    /** Shorter queries ("ai", "ip") only match whole words or word starts, never the middle of a word. */
    private static final int MIN_CONTAINS_LENGTH = 3;

    private TermMatcher() {
    }

    /** A user query prepared once and then used to score many terms. */
    public static final class Query {
        private final String text;     // normalized: "front end"
        private final String compact;  // "frontend"
        private final String[] words;  // ["front", "end"]

        private Query(String raw) {
            this.text = TextNormalizer.normalize(raw);
            this.compact = TextNormalizer.compact(text);
            this.words = text.isEmpty() ? new String[0] : text.split(" ");
        }

        /** True when the input had no letters or digits at all (for example "+++"). */
        public boolean isEmpty() {
            return text.isEmpty();
        }

        public int score(String english, String kazakh, String tags, String explanation) {
            if (isEmpty()) {
                return 0;
            }
            String en = TextNormalizer.normalize(english);
            String kk = TextNormalizer.normalize(kazakh);
            String ex = TextNormalizer.normalize(explanation);
            String[] tagList = splitTags(tags);

            int best = 0;
            best = Math.max(best, scoreName(en, 100, 90, 75, 70));
            best = Math.max(best, scoreName(kk, 95, 80, 0, 65));
            for (String tag : tagList) {
                best = Math.max(best, scoreName(tag, 85, 60, 0, 50));
            }
            if (best == 0 && text.length() >= MIN_CONTAINS_LENGTH && ex.contains(text)) {
                best = 25;
            }
            if (best == 0 && words.length > 1 && allWordsPresent(en + " " + kk + " " + String.join(" ", tagList) + " " + ex)) {
                best = 20;
            }
            return best;
        }

        /**
         * Scores one field. A zero tier is skipped.
         * Spaces and hyphens are ignored for "equals" and "starts with", so "front end" finds "Frontend".
         * "Contains" ignores them only when the user typed several words; otherwise a short query
         * such as "pad" would wrongly match the letters across "IP address".
         */
        private int scoreName(String field, int equals, int startsWith, int wordStart, int contains) {
            if (field.isEmpty()) {
                return 0;
            }
            String fieldCompact = TextNormalizer.compact(field);
            if (field.equals(text) || fieldCompact.equals(compact)) {
                return equals;
            }
            if (field.startsWith(text) || fieldCompact.startsWith(compact)) {
                return startsWith;
            }
            if (wordStart > 0 && (" " + field).contains(" " + text)) {
                return wordStart;
            }
            if (text.length() >= MIN_CONTAINS_LENGTH
                    && (field.contains(text) || (words.length > 1 && fieldCompact.contains(compact)))) {
                return contains;
            }
            return 0;
        }

        private boolean allWordsPresent(String haystack) {
            return Arrays.stream(words).allMatch(haystack::contains);
        }
    }

    public static Query query(String raw) {
        return new Query(raw);
    }

    private static String[] splitTags(String tags) {
        if (tags == null || tags.isBlank()) {
            return new String[0];
        }
        return Arrays.stream(tags.split(","))
                .map(TextNormalizer::normalize)
                .filter(t -> !t.isEmpty())
                .toArray(String[]::new);
    }
}
