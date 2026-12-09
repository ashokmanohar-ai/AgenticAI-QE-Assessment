---
name: db-validation
description: Optional future database validation with explicit read-only access.
---
# Database validation
Discovery does not connect to the application database. If later authorised, use a read-only account and parameterised SELECT statements, define expected results from approved requirements, redact sensitive values and record provenance. Never reset or modify a customer database. No adapter or database credentials are included.
