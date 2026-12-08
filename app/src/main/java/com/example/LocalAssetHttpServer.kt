package com.example

import android.content.res.AssetManager
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Lightweight local HTTP server serving bundled `assets/web/` files on `http://127.0.0.1:<port>/`
 * so ES modules (`firebase-config.js`, `app.js`), query strings (`?table=T4`), and shared
 * `localStorage` / `BroadcastChannel` work identically to Firebase Hosting inside WebView.
 */
class LocalAssetHttpServer(private val assets: AssetManager) {
  private var serverSocket: ServerSocket? = null
  private val running = AtomicBoolean(false)
  private val executor = Executors.newCachedThreadPool()

  var port: Int = 0
    private set

  fun start(): Int {
    if (running.get() && port > 0) return port
    val socket = ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"))
    serverSocket = socket
    port = socket.localPort
    running.set(true)

    executor.execute {
      while (running.get()) {
        try {
          val client = socket.accept()
          executor.execute { handleClient(client) }
        } catch (_: Exception) {
          break
        }
      }
    }
    return port
  }

  fun stop() {
    running.set(false)
    try {
      serverSocket?.close()
    } catch (_: Exception) {}
    executor.shutdownNow()
  }

  private fun handleClient(client: Socket) {
    client.use { sock ->
      val reader = BufferedReader(InputStreamReader(sock.getInputStream()))
      val requestLine = reader.readLine() ?: return
      val parts = requestLine.split(" ")
      if (parts.size < 2) return
      val rawPath = parts[1].substringBefore("?").trimStart('/')
      val cleanPath = if (rawPath.isEmpty()) "index.html" else rawPath
      if (cleanPath.contains("..")) return

      val trimmed = cleanPath.trimEnd('/')
      val resolvedPath =
        when {
          trimmed == "r" || trimmed.startsWith("r/") -> {
            if (trimmed.endsWith("/book")) "book.html" else "index.html"
          }
          !cleanPath.contains(".") -> {
            val routeMap = mapOf(
              "super-admin/handbook" to "handbook.html",
              "handbook" to "handbook.html",
              "super-admin" to "super-admin.html",
              "admin" to "super-admin.html",
              "manager" to "manager.html",
              "kitchen" to "kitchen.html",
              "counter" to "counter.html",
              "register" to "register.html",
              "login" to "login.html",
              "plans" to "plans.html",
              "blocked" to "blocked.html",
              "payment-waiting" to "payment-waiting.html",
              "landing" to "index.html",
              "book" to "book.html",
              "demo" to "demo.html"
            )
            routeMap[trimmed] ?: "$trimmed.html"
          }
          else -> cleanPath
        }

      val out = sock.getOutputStream()
      val effectivePath =
        try {
          assets.open("web/$resolvedPath").close()
          resolvedPath
        } catch (_: Exception) {
          if (!cleanPath.contains(".")) "index.html" else ""
        }

      if (effectivePath.isNotEmpty()) {
        val bytes = assets.open("web/$effectivePath").use { it.readBytes() }
        val mime = guessMime(effectivePath)
        val headers =
          "HTTP/1.1 200 OK\r\n" +
            "Content-Type: $mime\r\n" +
            "Content-Length: ${bytes.size}\r\n" +
            "Cache-Control: no-cache\r\n" +
            "Connection: close\r\n\r\n"
        out.write(headers.toByteArray())
        out.write(bytes)
        out.flush()
      } else {
        val body = "Not Found".toByteArray()
        val headers =
          "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: ${body.size}\r\nConnection: close\r\n\r\n"
        out.write(headers.toByteArray())
        out.write(body)
        out.flush()
      }
    }
  }

  private fun guessMime(path: String): String =
    when {
      path.endsWith(".html") -> "text/html; charset=utf-8"
      path.endsWith(".js") -> "application/javascript; charset=utf-8"
      path.endsWith(".css") -> "text/css; charset=utf-8"
      path.endsWith(".json") -> "application/json; charset=utf-8"
      path.endsWith(".png") -> "image/png"
      path.endsWith(".jpg") || path.endsWith(".jpeg") -> "image/jpeg"
      path.endsWith(".svg") -> "image/svg+xml"
      else -> "application/octet-stream"
    }
}
