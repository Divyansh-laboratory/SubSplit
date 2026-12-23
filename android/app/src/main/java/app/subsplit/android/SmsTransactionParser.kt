package app.subsplit.android

import org.json.JSONObject
import java.security.MessageDigest
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

object SmsTransactionParser {
    private val amountPatterns = listOf(
        Regex("""(?:INR|Rs\.?|₹)\s*([\d,]+(?:\.\d{1,2})?)""", RegexOption.IGNORE_CASE),
        Regex("""(?:debited|credited|spent|charged|withdrawn|paid|transferred)\s+(?:by|for|of)?\s*(?:INR|Rs\.?|₹)?\s*([\d,]+(?:\.\d{1,2})?)""", RegexOption.IGNORE_CASE)
    )
    private val merchantPattern = Regex(
        """(?:at|to|by|across|towards|vpa)\s+([A-Za-z0-9\s._&-]{2,32}?)(?=\s+on|\s+ref|\s+avl|\s+bal|\s+via|[.]|$)""",
        RegexOption.IGNORE_CASE
    )
    private val referencePattern = Regex(
        """(?:ref|rrn|upi\s*ref|txn|utr|id)[:\s]+([A-Za-z0-9]{6,24})""",
        RegexOption.IGNORE_CASE
    )
    private val knownMerchants = listOf(
        "Swiggy", "Zomato", "Uber", "Ola", "Amazon", "Blinkit", "Zepto",
        "Netflix", "Spotify", "Bescom", "Airtel", "Jio", "Cult.fit", "Infosys"
    )
    private val dateFormatter = DateTimeFormatter.ISO_LOCAL_DATE

    fun parse(body: String, sender: String, receivedAtMillis: Long): JSONObject? {
        val clean = body.trim()
        if (clean.isEmpty() || !Regex(
                """\b(debited|credited|spent|charged|withdrawn|paid|transferred|purchase|payment)\b""",
                RegexOption.IGNORE_CASE
            ).containsMatchIn(clean)
        ) return null

        val amount = amountPatterns.asSequence()
            .mapNotNull { pattern -> pattern.find(clean)?.groupValues?.getOrNull(1) }
            .map { it.replace(",", "").toDoubleOrNull() }
            .firstOrNull { it != null && it > 0.0 && it <= 1000000000.0 }
            ?: return null
        val isCredit = Regex("""\b(credited|received|deposit|refund|added|deposited)\b""", RegexOption.IGNORE_CASE)
            .containsMatchIn(clean) &&
            !Regex("""\b(debited|spent|charged)\b""", RegexOption.IGNORE_CASE).containsMatchIn(clean)
        val merchantMatch = merchantPattern.find(clean)?.groupValues?.getOrNull(1)
        val merchant = merchantMatch
            ?.replace(Regex("""\b(BANGALORE|MUMBAI|DELHI|INDIA|TECH|LTD|PVT)\b""", RegexOption.IGNORE_CASE), "")
            ?.trim()
            ?.takeIf { it.isNotEmpty() }
            ?: knownMerchants.firstOrNull { clean.contains(it, ignoreCase = true) }
            ?: return null
        val category = when {
            Regex("""swiggy|zomato|mcdonald|starbucks|blinkit|zepto|dunzo|eatfit|dominos|kfc|burger|cafe|restaurant|grocery""", RegexOption.IGNORE_CASE)
                .containsMatchIn("$merchant $clean") -> "Food & Dining"
            Regex("""uber|ola|rapido|metro|irctc|makemytrip|indigo|flight|fastag|shell|petrol|fuel""", RegexOption.IGNORE_CASE)
                .containsMatchIn("$merchant $clean") -> "Travel & Commute"
            Regex("""amazon|flipkart|myntra|zara|nykaa|ajio|croma|reliance|shopping""", RegexOption.IGNORE_CASE)
                .containsMatchIn("$merchant $clean") -> "Shopping"
            Regex("""netflix|spotify|prime video|hotstar|subscription""", RegexOption.IGNORE_CASE)
                .containsMatchIn("$merchant $clean") -> "Subscriptions"
            Regex("""salary|credited|income|refund""", RegexOption.IGNORE_CASE)
                .containsMatchIn("$merchant $clean") -> "Income"
            else -> "General"
        }
        val date = Instant.ofEpochMilli(receivedAtMillis)
            .atZone(ZoneId.systemDefault())
            .toLocalDate()
            .format(dateFormatter)
        val externalReference = referencePattern.find(clean)?.groupValues?.getOrNull(1)
        val referenceInput = if (externalReference != null) {
            "${sender.lowercase(Locale.ROOT)}:$externalReference"
        } else {
            "${sender.lowercase(Locale.ROOT)}:${receivedAtMillis}:${clean.lowercase(Locale.ROOT).replace(Regex("""\s+"""), " ")}"
        }
        val digest = MessageDigest.getInstance("SHA-256")
            .digest(referenceInput.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }

        return JSONObject()
            .put("date", date)
            .put("merchant", merchant.take(200))
            .put("amount", amount)
            .put("type", if (isCredit) "credit" else "debit")
            .put("category", category)
            .put("refId", "SMS-$digest")
    }
}
