class DomainValidationError(Exception):
    """A rejected business operation, independent of the HTTP transport."""

    def __init__(self, details):
        super().__init__(details)
        self.details = details
