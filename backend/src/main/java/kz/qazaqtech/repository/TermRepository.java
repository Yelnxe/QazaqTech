package kz.qazaqtech.repository;

import java.util.List;
import kz.qazaqtech.model.Term;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TermRepository extends JpaRepository<Term, Long> {

    List<Term> findAllByOrderByEnglishTermAsc();

    List<Term> findByCategoryOrderByEnglishTermAsc(String category);
}
