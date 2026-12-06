package com.example

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.JsResult
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.EventSeat
import androidx.compose.material.icons.filled.Kitchen
import androidx.compose.material.icons.filled.ManageAccounts
import androidx.compose.material.icons.filled.PointOfSale
import androidx.compose.material.icons.filled.Print
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.ui.theme.MyApplicationTheme

private enum class AppSection(val label: String, val path: String, val icon: ImageVector) {
  MENU("Menu", "index.html", Icons.Filled.RestaurantMenu),
  BOOK("Book", "book.html", Icons.Filled.EventSeat),
  KITCHEN("KDS", "kitchen.html", Icons.Filled.Kitchen),
  COUNTER("Counter", "counter.html", Icons.Filled.PointOfSale),
  MANAGER("Manager", "manager.html", Icons.Filled.ManageAccounts),
  ADMIN("Admin", "admin.html", Icons.Filled.AdminPanelSettings),
}

class MainActivity : ComponentActivity() {
  private lateinit var localServer: LocalAssetHttpServer

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    localServer = LocalAssetHttpServer(assets)
    val port = localServer.start()

    setContent {
      MyApplicationTheme {
        AnnapurnaSuiteScreen(baseUrl = "http://127.0.0.1:$port")
      }
    }
  }

  override fun onDestroy() {
    localServer.stop()
    super.onDestroy()
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AnnapurnaSuiteScreen(baseUrl: String) {
  val context = LocalContext.current
  var activeSection by remember { mutableStateOf(AppSection.MENU) }
  var selectedTable by remember { mutableStateOf("T4") }
  var showTablePicker by remember { mutableStateOf(false) }
  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var jsDialogMessage by remember { mutableStateOf<Pair<String, JsResult>?>(null) }
  var fileUploadCallback by remember { mutableStateOf<ValueCallback<Array<Uri>>?>(null) }

  val photoPickerLauncher =
    rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
      fileUploadCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
      fileUploadCallback = null
    }

  val targetUrl = remember(baseUrl, activeSection, selectedTable) {
    if (activeSection == AppSection.MENU) {
      "$baseUrl/${activeSection.path}?table=$selectedTable"
    } else {
      "$baseUrl/${activeSection.path}"
    }
  }

  BackHandler(enabled = webViewRef?.canGoBack() == true) {
    webViewRef?.goBack()
  }

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    contentWindowInsets = WindowInsets.safeDrawing,
    topBar = {
      TopAppBar(
        colors =
          TopAppBarDefaults.topAppBarColors(
            containerColor = MaterialTheme.colorScheme.primary,
            titleContentColor = MaterialTheme.colorScheme.onPrimary,
            actionIconContentColor = MaterialTheme.colorScheme.onPrimary,
          ),
        title = {
          Column {
            Text(
              text = "Shree Annapurna",
              fontWeight = FontWeight.Bold,
              fontSize = 18.sp,
              maxLines = 1,
              overflow = TextOverflow.Ellipsis,
            )
            Text(
              text =
                if (activeSection == AppSection.MENU) "QR Menu • Table $selectedTable"
                else "${activeSection.label} Console",
              fontSize = 11.sp,
              maxLines = 1,
            )
          }
        },
        actions = {
          if (activeSection == AppSection.MENU) {
            Box {
              TextButton(
                onClick = { showTablePicker = true },
                modifier = Modifier.testTag("table_picker_button"),
              ) {
                Text(
                  text = selectedTable,
                  color = MaterialTheme.colorScheme.onPrimary,
                  fontWeight = FontWeight.ExtraBold,
                )
              }
              DropdownMenu(
                expanded = showTablePicker,
                onDismissRequest = { showTablePicker = false },
              ) {
                (1..10).forEach { num ->
                  val tCode = "T$num"
                  DropdownMenuItem(
                    text = { Text("Table $tCode") },
                    onClick = {
                      selectedTable = tCode
                      showTablePicker = false
                    },
                  )
                }
              }
            }
          }
          IconButton(
            onClick = {
              webViewRef?.let { wv ->
                val pm = context.getSystemService(Context.PRINT_SERVICE) as? PrintManager
                val adapter = wv.createPrintDocumentAdapter("Annapurna_Document")
                pm?.print("Shree Annapurna Print", adapter, PrintAttributes.Builder().build())
              }
            },
            modifier = Modifier.testTag("print_button"),
          ) {
            Icon(Icons.Filled.Print, contentDescription = "Print Bill, KOT, or QRs")
          }
          IconButton(
            onClick = { webViewRef?.reload() },
            modifier = Modifier.testTag("refresh_button"),
          ) {
            Icon(Icons.Filled.Refresh, contentDescription = "Reload Page")
          }
        },
      )
    },
    bottomBar = {
      NavigationBar(
        containerColor = MaterialTheme.colorScheme.surface,
        tonalElevation = 4.dp,
      ) {
        AppSection.entries.forEach { section ->
          NavigationBarItem(
            selected = activeSection == section,
            onClick = { activeSection = section },
            modifier = Modifier.testTag("nav_${section.name.lowercase()}"),
            icon = { Icon(section.icon, contentDescription = section.label) },
            label = {
              Text(
                text = section.label,
                fontSize = 10.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            },
          )
        }
      }
    },
  ) { innerPadding ->
    Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
      RestaurantWebView(
        url = targetUrl,
        onWebViewCreated = { webViewRef = it },
        onJsAlert = { msg, res -> jsDialogMessage = msg to res },
        onShowFileChooser = { cb ->
          fileUploadCallback?.onReceiveValue(null)
          fileUploadCallback = cb
          photoPickerLauncher.launch(
            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
          )
        },
      )
    }
  }

  jsDialogMessage?.let { (message, result) ->
    AlertDialog(
      onDismissRequest = {
        result.cancel()
        jsDialogMessage = null
      },
      title = { Text("Shree Annapurna") },
      text = { Text(message) },
      confirmButton = {
        TextButton(
          onClick = {
            result.confirm()
            jsDialogMessage = null
          }
        ) { Text("OK") }
      },
    )
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun RestaurantWebView(
  url: String,
  onWebViewCreated: (WebView) -> Unit,
  onJsAlert: (String, JsResult) -> Unit,
  onShowFileChooser: (ValueCallback<Array<Uri>>) -> Unit,
) {
  val context = LocalContext.current
  var lastLoadedUrl by remember { mutableStateOf("") }

  AndroidView(
    modifier = Modifier.fillMaxSize().testTag("restaurant_webview"),
    factory = { ctx ->
      WebView(ctx).apply {
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true

        webViewClient =
          object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
              view: WebView?,
              request: WebResourceRequest?,
            ): Boolean {
              val reqUri = request?.url ?: return false
              val scheme = reqUri.scheme ?: ""
              if (scheme == "upi" || reqUri.host == "wa.me" || scheme == "tel") {
                try {
                  context.startActivity(Intent(Intent.ACTION_VIEW, reqUri))
                } catch (_: ActivityNotFoundException) {
                  Toast.makeText(
                      context,
                      "No compatible app found for $scheme link",
                      Toast.LENGTH_SHORT,
                    )
                    .show()
                }
                return true
              }
              return false
            }
          }

        webChromeClient =
          object : WebChromeClient() {
            override fun onJsAlert(
              view: WebView?,
              url: String?,
              message: String?,
              result: JsResult?,
            ): Boolean {
              if (result != null) {
                onJsAlert(message ?: "", result)
                return true
              }
              return false
            }

            override fun onShowFileChooser(
              webView: WebView?,
              filePathCallback: ValueCallback<Array<Uri>>?,
              fileChooserParams: FileChooserParams?,
            ): Boolean {
              if (filePathCallback != null) {
                onShowFileChooser(filePathCallback)
                return true
              }
              return false
            }
          }

        onWebViewCreated(this)
        lastLoadedUrl = url
        loadUrl(url)
      }
    },
    update = { webView ->
      if (lastLoadedUrl != url) {
        lastLoadedUrl = url
        webView.loadUrl(url)
      }
    },
  )

  DisposableEffect(Unit) { onDispose { webViewRefCleanup() } }
}

private fun webViewRefCleanup() {}
