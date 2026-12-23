package app.subsplit.android

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

object PendingTransactionStore {
    private const val KEY_QUEUE = "pending_transactions"

    @Synchronized
    fun enqueue(context: Context, transaction: JSONObject): Boolean {
        val queue = read(context)
        val reference = transaction.optString("refId")
        if (queue.any { it.optString("refId") == reference }) return false
        queue.put(transaction)
        SecureTokenStore(context).saveSecret(KEY_QUEUE, queue.toString())
        return true
    }

    @Synchronized
    fun pending(context: Context): JSONArray = read(context)

    @Synchronized
    fun removeUploaded(context: Context, references: Set<String>) {
        val remaining = JSONArray()
        read(context).let { current ->
            for (index in 0 until current.length()) {
                val item = current.getJSONObject(index)
                if (item.optString("refId") !in references) remaining.put(item)
            }
        }
        SecureTokenStore(context).saveSecret(KEY_QUEUE, remaining.toString())
    }

    private fun read(context: Context): JSONArray {
        val saved = SecureTokenStore(context).loadSecret(KEY_QUEUE) ?: return JSONArray()
        return JSONArray(saved)
    }
}
