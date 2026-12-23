package app.subsplit.android

import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

class ApiException(val statusCode: Int, message: String) : IOException(message)

object AndroidApi {
    fun normalizeBaseUrl(value: String): String {
        val url = URL(value.trim().trimEnd('/'))
        require(url.protocol == "https") { "Use the HTTPS URL of your SubSplit server." }
        require(url.host.isNotBlank()) { "Enter a valid SubSplit server URL." }
        return url.toString().trimEnd('/')
    }

    fun post(baseUrl: String, path: String, body: JSONObject, token: String? = null): JSONObject {
        val connection = URL("${normalizeBaseUrl(baseUrl)}$path").openConnection() as HttpURLConnection
        connection.requestMethod = "POST"
        connection.connectTimeout = 15000
        connection.readTimeout = 20000
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        if (token != null) connection.setRequestProperty("Authorization", "Bearer $token")
        connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
        val status = connection.responseCode
        val responseStream = if (status in 200..299) connection.inputStream else connection.errorStream
        val responseText = responseStream?.bufferedReader()?.use { it.readText() }.orEmpty()
        connection.disconnect()
        if (status !in 200..299) {
            throw ApiException(status, "SubSplit returned HTTP $status.")
        }
        return JSONObject(responseText)
    }
}
