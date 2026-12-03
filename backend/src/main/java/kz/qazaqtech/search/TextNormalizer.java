package kz.qazaqtech.search;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Turns any text into a simple comparable form so that search does not depend on
 * letter case, accents, punctuation or on whether the user has a Kazakh keyboard.
 *
 * <pre>
 * "Мұрагерлік"   -> "мурагерлик"
 * "Front-end"    -> "front end"
 * "  Node.JS  "  -> "node js"
 * </pre>
 *
 * Plain Java on purpose: it does not depend on the database locale, so Kazakh
 * letters behave the same on every machine.
 */
public final class TextNormalizer {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern NOT_LETTER_OR_DIGIT = Pattern.compile("[^\\p{L}\\p{N}]+");

    /** Kazakh-specific letters mapped to their closest Russian/Cyrillic base letter. */
    private static final Map<Character, Character> KAZAKH_FOLD = Map.ofEntries(
            Map.entry('ә', 'а'),
            Map.entry('ғ', 'г'),
            Map.entry('қ', 'к'),
            Map.entry('ң', 'н'),
            Map.entry('ө', 'о'),
            Map.entry('ұ', 'у'),
            Map.entry('ү', 'у'),
            Map.entry('һ', 'х'),
            Map.entry('і', 'и'),
            Map.entry('ё', 'е'));

    private TextNormalizer() {
    }

    /** Lower-case, accent-free, Kazakh-folded text where every run of other characters is one space. */
    public static String normalize(String text) {
        if (text == null) {
            return "";
        }
        // NFD splits "й" into "и" + a mark and "é" into "e" + a mark; the marks are then dropped.
        String s = Normalizer.normalize(text, Normalizer.Form.NFD);
        s = COMBINING_MARKS.matcher(s).replaceAll("");
        s = s.toLowerCase(Locale.ROOT);

        StringBuilder folded = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            folded.append(KAZAKH_FOLD.getOrDefault(c, c));
        }
        return NOT_LETTER_OR_DIGIT.matcher(folded).replaceAll(" ").trim();
    }

    /** The normalized text without spaces, so "front end", "front-end" and "frontend" compare equal. */
    public static String compact(String normalized) {
        return normalized.replace(" ", "");
    }
}
