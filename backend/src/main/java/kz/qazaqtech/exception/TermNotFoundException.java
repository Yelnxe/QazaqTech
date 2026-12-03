package kz.qazaqtech.exception;

public class TermNotFoundException extends RuntimeException {

    public TermNotFoundException(Long id) {
        super("Term with id " + id + " was not found");
    }
}
