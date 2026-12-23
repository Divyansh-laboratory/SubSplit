package app.subsplit.android

import android.content.Context
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.io.IOException
import java.security.GeneralSecurityException
import org.json.JSONObject

class SmsUploadWorker(context: Context, parameters: WorkerParameters) : Worker(context, parameters) {
    override fun doWork(): Result {
        val preferences = applicationContext.getSharedPreferences("subsplit_device", Context.MODE_PRIVATE)
        val queue = PendingTransactionStore.pending(applicationContext)
        if (queue.length() == 0) return Result.success()
        val baseUrl = preferences.getString("api_base_url", null)
        if (baseUrl.isNullOrBlank()) {
            preferences.edit().putString("last_sync_error", "Set the SubSplit HTTPS server URL in the app.").apply()
            return Result.failure()
        }
        val token = try {
            SecureTokenStore(applicationContext).load()
        } catch (error: GeneralSecurityException) {
            preferences.edit().putString("last_sync_error", "The saved device key cannot be opened. Pair this phone again.").apply()
            return Result.failure()
        }
        if (token.isNullOrBlank()) {
            preferences.edit().putString("last_sync_error", "Pair this phone with your SubSplit account.").apply()
            return Result.failure()
        }

        return try {
            var offset = 0
            while (offset < queue.length()) {
                val batch = org.json.JSONArray()
                val uploadedReferences = mutableSetOf<String>()
                val end = minOf(offset + 100, queue.length())
                for (index in offset until end) {
                    val transaction = queue.getJSONObject(index)
                    batch.put(transaction)
                    uploadedReferences.add(transaction.getString("refId"))
                }
                AndroidApi.post(
                    baseUrl,
                    "/api/integrations/android/transactions",
                    JSONObject().put("transactions", batch),
                    token
                )
                PendingTransactionStore.removeUploaded(applicationContext, uploadedReferences)
                offset = end
            }
            preferences.edit()
                .remove("last_sync_error")
                .putString("last_sync_at", System.currentTimeMillis().toString())
                .apply()
            Result.success()
        } catch (error: ApiException) {
            preferences.edit().putString("last_sync_error", error.message).apply()
            if (error.statusCode in 400..499) Result.failure() else Result.retry()
        } catch (error: IOException) {
            preferences.edit().putString("last_sync_error", "Network unavailable; pending SMS imports will retry.").apply()
            Result.retry()
        } catch (error: GeneralSecurityException) {
            preferences.edit().putString("last_sync_error", "The saved device key cannot be opened. Pair this phone again.").apply()
            Result.failure()
        }
    }

    companion object {
        private const val UNIQUE_WORK_NAME = "subsplit-sms-upload"

        fun enqueue(context: Context) {
            val request = OneTimeWorkRequestBuilder<SmsUploadWorker>()
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                UNIQUE_WORK_NAME,
                ExistingWorkPolicy.KEEP,
                request
            )
        }
    }
}
