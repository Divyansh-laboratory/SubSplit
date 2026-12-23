package app.subsplit.android

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.pm.PackageManager
import android.database.Cursor
import android.net.Uri
import android.os.Bundle
import android.provider.Telephony
import android.text.InputType
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.work.WorkManager
import java.io.IOException
import java.security.GeneralSecurityException
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.concurrent.Executors
import org.json.JSONException
import org.json.JSONObject

class MainActivity : Activity() {
    private val executor = Executors.newSingleThreadExecutor()
    private lateinit var serverUrl: EditText
    private lateinit var pairingCode: EditText
    private lateinit var status: TextView
    private val preferences by lazy { getSharedPreferences("subsplit_device", MODE_PRIVATE) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(24))
        }
        content.addView(label("SubSplit SMS companion", 24f, true))
        content.addView(label(
            "Pair with your SubSplit account, then choose whether to let this phone read bank SMS alerts. Message text is parsed locally and is never uploaded.",
            15f
        ))

        content.addView(label("SubSplit server HTTPS URL", 16f, true))
        serverUrl = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setSingleLine(true)
            setText(preferences.getString("api_base_url", "https://your-domain.example"))
            hint = "https://your-domain.example"
        }
        content.addView(serverUrl, matchWidth())

        content.addView(label("One-time pairing code", 16f, true))
        pairingCode = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT
            setSingleLine(true)
            hint = "Generate this code in the SubSplit Spend Tracker"
        }
        content.addView(pairingCode, matchWidth())
        content.addView(button("Pair this phone") { pairPhone() })
        content.addView(button("Enable automatic SMS scanning") { requestSmsPermissions() })
        content.addView(button("Scan recent inbox messages") { scanRecentInbox() })
        content.addView(button("Retry pending uploads") {
            SmsUploadWorker.enqueue(this)
            renderStatus("Retry queued.")
        })
        content.addView(button("Forget pairing on this phone") { forgetPairing() })

        status = label("", 14f)
        content.addView(status)
        content.addView(label(
            "SMS access is optional and controlled by Android's permission prompt. Imported alerts are limited to detected transactions. Review Android and Google Play SMS permission rules before distributing this app publicly.",
            13f
        ))

        val scroll = ScrollView(this).apply { addView(content) }
        setContentView(scroll)
        renderStatus()
    }

    override fun onResume() {
        super.onResume()
        if (::status.isInitialized) renderStatus()
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQUEST_SMS_PERMISSIONS) return
        val receivedGranted = checkSelfPermission(Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED
        val readGranted = checkSelfPermission(Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED
        if (receivedGranted && readGranted) {
            preferences.edit().putBoolean("sms_scanning_enabled", true).apply()
            renderStatus("Automatic SMS scanning is enabled.")
        } else {
            preferences.edit().putBoolean("sms_scanning_enabled", false).apply()
            renderStatus("SMS permission was not granted. You can enable it later in Android settings.")
        }
    }

    private fun pairPhone() {
        val code = pairingCode.text.toString().trim()
        if (code.length < 20) {
            renderStatus("Enter the current one-time code from the SubSplit web app.")
            return
        }
        val enteredUrl = serverUrl.text.toString().trim()
        pairingCode.isEnabled = false
        executor.execute {
            try {
                val normalizedUrl = AndroidApi.normalizeBaseUrl(enteredUrl)
                val result = AndroidApi.post(
                    normalizedUrl,
                    "/api/integrations/android/pair",
                    JSONObject()
                        .put("code", code)
                        .put("name", android.os.Build.MODEL.ifBlank { "Android device" })
                )
                SecureTokenStore(this).save(result.getString("token"))
                preferences.edit()
                    .putString("api_base_url", normalizedUrl)
                    .putString("device_id", result.getJSONObject("device").getString("id"))
                    .putBoolean("sms_scanning_enabled", false)
                    .apply()
                runOnUiThread {
                    pairingCode.text.clear()
                    pairingCode.isEnabled = true
                    renderStatus("This phone is paired. Grant SMS permission to start automatic imports.")
                }
            } catch (error: IOException) {
                runOnUiThread {
                    pairingCode.isEnabled = true
                    renderStatus(error.message ?: "Could not connect to SubSplit. Check the server URL and network.")
                }
            } catch (error: IllegalArgumentException) {
                runOnUiThread {
                    pairingCode.isEnabled = true
                    renderStatus(error.message ?: "Enter a valid HTTPS server URL.")
                }
            } catch (error: GeneralSecurityException) {
                runOnUiThread {
                    pairingCode.isEnabled = true
                    renderStatus("The secure device token could not be saved on this phone.")
                }
            } catch (error: JSONException) {
                runOnUiThread {
                    pairingCode.isEnabled = true
                    renderStatus("SubSplit returned an invalid pairing response.")
                }
            }
        }
    }

    private fun requestSmsPermissions() {
        if (!isPaired()) {
            renderStatus("Pair this phone before enabling SMS scanning.")
            return
        }
        val permissions = arrayOf(Manifest.permission.RECEIVE_SMS, Manifest.permission.READ_SMS)
        val missing = permissions.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isNotEmpty()) {
            requestPermissions(missing.toTypedArray(), REQUEST_SMS_PERMISSIONS)
            return
        }
        preferences.edit().putBoolean("sms_scanning_enabled", true).apply()
        renderStatus("Automatic SMS scanning is enabled.")
    }

    private fun scanRecentInbox() {
        if (checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) {
            renderStatus("Grant SMS permission before scanning the recent inbox.")
            requestSmsPermissions()
            return
        }
        if (!isPaired()) {
            renderStatus("Pair this phone before scanning SMS.")
            return
        }
        val cutoff = System.currentTimeMillis() - 90L * 24 * 60 * 60 * 1000
        val projection = arrayOf(Telephony.Sms.ADDRESS, Telephony.Sms.BODY, Telephony.Sms.DATE)
        var added = 0
        val cursor: Cursor? = contentResolver.query(
            Uri.parse("content://sms/inbox"),
            projection,
            "${Telephony.Sms.DATE} >= ?",
            arrayOf(cutoff.toString()),
            "${Telephony.Sms.DATE} DESC"
        )
        cursor?.use {
            val addressColumn = it.getColumnIndexOrThrow(Telephony.Sms.ADDRESS)
            val bodyColumn = it.getColumnIndexOrThrow(Telephony.Sms.BODY)
            val dateColumn = it.getColumnIndexOrThrow(Telephony.Sms.DATE)
            var scanned = 0
            while (it.moveToNext() && scanned < 500) {
                scanned += 1
                val parsed = SmsTransactionParser.parse(
                    it.getString(bodyColumn).orEmpty(),
                    it.getString(addressColumn).orEmpty(),
                    it.getLong(dateColumn)
                ) ?: continue
                if (PendingTransactionStore.enqueue(this, parsed)) added += 1
            }
        }
        if (added > 0) SmsUploadWorker.enqueue(this)
        renderStatus("Found $added new transaction alerts. Raw SMS text remains on this phone.")
    }

    private fun forgetPairing() {
        AlertDialog.Builder(this)
            .setTitle("Forget this device?")
            .setMessage("This removes the saved token on this phone. For immediate server-side revocation, also unpair it in the SubSplit web app.")
            .setNegativeButton("Cancel", null)
            .setPositiveButton("Forget") { _, _ ->
                SecureTokenStore(this).clear()
                preferences.edit()
                    .remove("device_id")
                    .putBoolean("sms_scanning_enabled", false)
                    .apply()
                WorkManager.getInstance(this).cancelUniqueWork("subsplit-sms-upload")
                renderStatus("Pairing removed from this phone. Revoke the device in the web app to invalidate its server token.")
            }
            .show()
    }

    private fun renderStatus(message: String? = null) {
        if (!::status.isInitialized) return
        if (message != null) Toast.makeText(this, message, Toast.LENGTH_LONG).show()
        val paired = isPaired()
        val scanning = preferences.getBoolean("sms_scanning_enabled", false)
        val pending = PendingTransactionStore.pending(this).length()
        val lastError = preferences.getString("last_sync_error", null)
        val lastSyncMillis = preferences.getString("last_sync_at", null)?.toLongOrNull()
        val lastSync = lastSyncMillis?.let {
            Instant.ofEpochMilli(it).atZone(ZoneId.systemDefault())
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"))
        }
        status.text = buildString {
            appendLine("Device: ${if (paired) "paired" else "not paired"}")
            appendLine("Automatic SMS scanning: ${if (scanning) "enabled" else "disabled"}")
            appendLine("Pending normalized imports: $pending")
            if (lastSync != null) appendLine("Last successful sync: $lastSync")
            if (!lastError.isNullOrBlank()) appendLine("Last sync issue: $lastError")
            if (message != null) append(message)
        }
    }

    private fun isPaired(): Boolean {
        return try {
            !SecureTokenStore(this).load().isNullOrBlank()
        } catch (error: GeneralSecurityException) {
            false
        } catch (error: IOException) {
            false
        }
    }

    private fun label(text: String, size: Float, bold: Boolean = false): TextView =
        TextView(this).apply {
            this.text = text
            textSize = size
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
            setPadding(0, dp(8), 0, dp(8))
        }

    private fun button(text: String, action: () -> Unit): Button =
        Button(this).apply {
            this.text = text
            setOnClickListener { action() }
            layoutParams = matchWidth()
        }

    private fun matchWidth() = LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
    )

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    companion object {
        private const val REQUEST_SMS_PERMISSIONS = 24
    }
}
