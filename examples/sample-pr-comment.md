# Sample PR Review Comments

This document shows examples of the comments that the PR Code Scanner will post on your pull requests.

## Example 1: JavaScript Security Issue

**File:** `src/api/auth.js`  
**Line:** 15

---

🔴 **SECURITY** - CRITICAL

**Potential Hardcoded Credentials**

Possible hardcoded API key detected in code

```javascript
const apiKey = "sk_live_1234567890abcdef";
```

**Suggestion:** Move sensitive data to environment variables or secure vault (e.g., AWS Secrets Manager, HashiCorp Vault)

---
*Detected by: Security Scanner*

---

## Example 2: Python Code Quality Issue

**File:** `app/utils.py`  
**Line:** 42

---

🟡 **CODE-QUALITY** - MEDIUM

**Use Logging Instead of Print**

Consider using logging module instead of print statements

```python
print(f"Processing user: {user_id}")
```

**Suggestion:** Replace print() with logging.info() or logging.debug()

---
*Detected by: Custom Python Scanner*

---

## Example 3: Java Best Practice Issue

**File:** `com/example/service/UserService.java`  
**Line:** 88

---

🟠 **SECURITY** - HIGH

**Potential SQL Injection**

String concatenation in SQL query may lead to SQL injection

```java
String query = "SELECT * FROM users WHERE id = " + userId;
stmt.executeQuery(query);
```

**Suggestion:** Use PreparedStatement with parameterized queries

---
*Detected by: Custom Java Scanner*

---

## Example 4: JavaScript Style Issue

**File:** `src/components/Header.jsx`  
**Line:** 23

---

🔵 **STYLE** - LOW

**Line Too Long**

Line exceeds 120 characters (145 characters)

```javascript
const headerTitle = "This is a very long title that exceeds the recommended line length and should be broken into multiple lines for better readability";
```

**Suggestion:** Break long lines into multiple lines for better readability

---
*Detected by: Custom JavaScript Scanner*

---

## Example 5: Summary Comment

When the scan completes, a summary comment is posted:

---

## 🔍 Code Scan Results

**Total Issues Found:** 12

### Severity Breakdown
- 🔴 Critical: 2
- 🟠 High: 3
- 🟡 Medium: 4
- 🔵 Low: 3
- ℹ️ Info: 0

### Files Scanned
- **Total Files:** 8
- **JavaScript:** 4
- **Python:** 2
- **Java:** 2

### Categories
- security: 5
- code-quality: 3
- best-practices: 2
- style: 2

---
*Automated code review by PR Code Scanner*

---

## Example 6: Success Comment (No Issues)

When no issues are found:

---

## ✅ Code Scan Complete

No issues found! Your code looks good. 🎉

**Scanned:**
- Code quality and formatting
- Security vulnerabilities
- Best practices

Great job! 👍

---

## Example 7: Multiple Issues in One File

**File:** `src/database/connection.js`  
**Lines:** Multiple

---

### Issue 1 (Line 12)

🔴 **SECURITY** - CRITICAL

**Hardcoded Password Detected**

Potential hardcoded password found in source code

**Suggestion:** Move credentials to environment variables or secure vault

---

### Issue 2 (Line 28)

🟠 **SECURITY** - HIGH

**Potential SQL Injection**

SQL query construction using string concatenation may lead to SQL injection

**Suggestion:** Use parameterized queries or prepared statements with bound parameters

---

### Issue 3 (Line 45)

🟡 **BEST-PRACTICES** - MEDIUM

**Empty Catch Block**

Empty catch block swallows exceptions

**Suggestion:** Add proper exception handling or at least log the exception

---

## How to Respond to Scanner Comments

### If the issue is valid:
1. Fix the issue in your code
2. Push the changes
3. The scanner will re-scan automatically

### If the issue is a false positive:
1. Add a comment explaining why it's safe
2. Consider adding an ignore comment in the code
3. Update scanner configuration if needed

### Example ignore comments:

**JavaScript:**
```javascript
// eslint-disable-next-line no-console
console.log('This is intentional for debugging');
```

**Python:**
```python
# pylint: disable=broad-except
try:
    risky_operation()
except Exception:  # This is intentional
    handle_any_error()
```

**Java:**
```java
@SuppressWarnings("SQL_INJECTION_JDBC")
// This query is safe because input is validated
String query = buildSafeQuery(validatedInput);
```

---

## Severity Levels Explained

- 🔴 **Critical**: Security vulnerabilities that must be fixed immediately
- 🟠 **High**: Serious issues that should be addressed before merging
- 🟡 **Medium**: Important issues that should be fixed soon
- 🔵 **Low**: Minor issues or suggestions for improvement
- ℹ️ **Info**: Informational messages or recommendations

---

## Tips for Clean PRs

1. **Run local linting** before pushing
2. **Review security patterns** in your code
3. **Use environment variables** for secrets
4. **Follow language conventions** (PEP 8, ESLint, etc.)
5. **Add meaningful comments** for complex logic
6. **Keep functions small** and focused
7. **Handle errors properly** - no empty catch blocks
8. **Use logging frameworks** instead of print/console.log

---

**Remember:** The scanner is here to help improve code quality and security. Use its feedback to learn and write better code! 🚀