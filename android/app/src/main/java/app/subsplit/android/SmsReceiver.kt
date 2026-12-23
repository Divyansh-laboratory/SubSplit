package app.subsplit.android

import android.Manifest
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Telephony

class SmsReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return
        val preferences = context.getSharedPreferences("subsplit_device", Context.MODE_PRIVATE)
        if (!preferences.getBoolean("sms_scanning_enabled", false) ||
            context.checkSelfPermission(Manifest.permission.RECEIVE_SMS) != PackageManager.PERMISSION_GRANTED) {
            return
        }

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        val body = messages.joinToString(separator = "") { it.messageBody.orEmpty() }
        val sender = messages.firstOrNull()?.originatingAddress.orEmpty()
        val receivedAt = messages.firstOrNull()?.timestampMillis ?: System.currentTimeMillis()
        val parsed = SmsTransactionParser.parse(body, sender, receivedAt) ?: return
        if (PendingTransactionStore.enqueue(context, parsed)) {
            SmsUploadWorker.enqueue(context)
        }
    }
}
