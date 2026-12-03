package kz.qazaqtech.search;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Comparator;
import java.util.List;
import org.junit.jupiter.api.Test;

class TermMatcherTest {

    private record T(String english, String kazakh, String tags, String explanation) {
    }

    private static final List<T> TERMS = List.of(
            new T("Implementation", "Іске асыру", "implement, realization, имплементация",
                    "Жобаланған идеяны нақты жұмыс істейтін кодқа айналдыру."),
            new T("Inheritance", "Мұрагерлік", "extends, subclass, OOP", "Бір кластың басқа кластың мүмкіндіктерін иеленуі."),
            new T("Class", "Сынып", "OOP, type", "Объектілерді жасауға арналған үлгі."),
            new T("Classification", "Жіктеу", "classifier, label", "Нысанды сыныпқа жатқызу міндеті."),
            new T("Frontend", "Клиенттік бөлік", "front-end, UI", "Пайдаланушы көретін бөлік."),
            new T("IP address", "IP мекенжайы", "IPv4, address", "Желідегі құрылғыны анықтайтын сан."),
            new T("Two-factor authentication", "Екі факторлы аутентификация", "2FA, MFA", "Екінші растау."),
            new T("Primary key", "Бастапқы кілт", "PK, id", "Жолды бірегей анықтайтын баған."));

    private static List<String> search(String text) {
        TermMatcher.Query query = TermMatcher.query(text);
        return TERMS.stream()
                .filter(t -> query.score(t.english(), t.kazakh(), t.tags(), t.explanation()) > 0)
                .sorted(Comparator.comparingInt(
                        (T t) -> -query.score(t.english(), t.kazakh(), t.tags(), t.explanation())))
                .map(T::english)
                .toList();
    }

    private static String top(String text) {
        List<String> found = search(text);
        return found.isEmpty() ? null : found.get(0);
    }

    @Test
    void findsImplementationRegardlessOfCaseAndSpaces() {
        assertEquals("Implementation", top("implementation"));
        assertEquals("Implementation", top("IMPLEMENTATION"));
        assertEquals("Implementation", top("  Implementation  "));
    }

    @Test
    void findsByPartialText() {
        assertTrue(search("implement").contains("Implementation"));
        assertTrue(search("impl").contains("Implementation"));
    }

    @Test
    void findsByKazakhTranslationWithOrWithoutKazakhLetters() {
        assertEquals("Implementation", top("Іске асыру"));
        assertEquals("Implementation", top("иске асыру"));
        assertEquals("Inheritance", top("мурагерлик"));
    }

    @Test
    void findsByTagsAndAbbreviations() {
        assertEquals("Inheritance", top("extends"));
        assertEquals("Two-factor authentication", top("2fa"));
        assertEquals("Implementation", top("имплементация"));
    }

    @Test
    void ignoresHyphensAndSpacesBetweenWords() {
        assertEquals("Frontend", top("front end"));
        assertEquals("Frontend", top("front-end"));
        assertEquals("Frontend", top("FRONTEND"));
    }

    @Test
    void findsByExplanationText() {
        assertTrue(search("растау").contains("Two-factor authentication"));
    }

    @Test
    void wordOrderDoesNotMatterForSeveralWords() {
        assertTrue(search("key primary").contains("Primary key"));
    }

    @Test
    void exactMatchBeatsPrefixMatch() {
        List<String> found = search("class");
        assertEquals("Class", found.get(0));
        assertEquals("Classification", found.get(1));
        // "Inheritance" is still found through its "subclass" tag, but ranks last
        assertEquals("Inheritance", found.get(found.size() - 1));
    }

    @Test
    void doesNotMatchAcrossWordBorders() {
        assertTrue(search("pad").isEmpty());
    }

    @Test
    void nothingMatchesGibberishOrPunctuationOnly() {
        assertTrue(search("qqqq").isEmpty());
        assertTrue(TermMatcher.query("+++").isEmpty());
        assertTrue(TermMatcher.query("   ").isEmpty());
    }

    @Test
    void normalizerFoldsCaseKazakhLettersAndPunctuation() {
        assertEquals("мурагерлик", TextNormalizer.normalize("Мұрагерлік"));
        assertEquals("front end", TextNormalizer.normalize("  Front-End "));
        assertEquals("node js", TextNormalizer.normalize("Node.JS"));
        assertEquals("", TextNormalizer.normalize(null));
    }
}
