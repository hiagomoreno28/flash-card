package io.github.hiagomoreno28.flashcards;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Mostra o app, que vai inteiro em assets/, e dá a ele o que a página não alcança sozinha: arquivos, compartilhar e copiar. */
public class Principal extends Activity {
  static final String ORIGEM = "https://appassets.androidplatform.net/";
  static final int ESCOLHER = 1, SALVAR = 2, LIMITE = 20 << 20;
  WebView web;
  ValueCallback<Uri[]> escolha;
  String paraSalvar, recebido;
  boolean pronta;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.fundo));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.addJavascriptInterface(new Ponte(), "Nativo");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return arquivo(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(ORIGEM); }
      @Override public void onPageFinished(WebView v, String u) { pronta = true; entrega(); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (escolha != null) escolha.onReceiveValue(null);
        escolha = cb;
        if (abre(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ESCOLHER)) return true;
        escolha = null;
        return false;
      }
    });
    setContentView(web);
    if (b == null) recebe(getIntent());
    web.loadUrl(ORIGEM);
  }

  WebResourceResponse arquivo(Uri u) {
    String n = u.toString().startsWith(ORIGEM) ? u.getPath().substring(1) : "?";
    if (n.isEmpty()) n = "index.html";
    String t = n.endsWith(".html") ? "text/html" : n.endsWith(".woff2") ? "font/woff2" : n.endsWith(".png") ? "image/png" : "application/json";
    try {
      return new WebResourceResponse(t, t.equals("text/html") ? "utf-8" : null, getAssets().open(n));
    } catch (IOException e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
    }
  }

  boolean abre(Intent i, int codigo) {
    try { startActivityForResult(i, codigo); return true; }
    catch (ActivityNotFoundException e) { avisa("Nenhum app de arquivos encontrado."); return false; }
  }

  void avisa(String m) { Toast.makeText(this, m, Toast.LENGTH_LONG).show(); }

  @Override protected void onActivityResult(int codigo, int ok, Intent i) {
    Uri u = ok == RESULT_OK && i != null ? i.getData() : null;
    if (codigo == ESCOLHER && escolha != null) {
      escolha.onReceiveValue(u == null ? null : new Uri[] {u});
      escolha = null;
    } else if (codigo == SALVAR && u != null && paraSalvar != null) {
      try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
        o.write(paraSalvar.getBytes(StandardCharsets.UTF_8));
        web.evaluateJavascript("nativo.salvou()", null);
        avisa("Arquivo salvo.");
      } catch (Exception e) { avisa("Não consegui salvar o arquivo."); }
      paraSalvar = null;
    }
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); recebe(i); entrega(); }

  /** Texto ou arquivo vindo de outro app. */
  void recebe(Intent i) {
    if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
    boolean envia = Intent.ACTION_SEND.equals(i.getAction());
    if (!envia && !Intent.ACTION_VIEW.equals(i.getAction())) return;
    Uri u = envia ? (Uri) i.getParcelableExtra(Intent.EXTRA_STREAM) : i.getData();
    if (u == null) { recebido = i.getStringExtra(Intent.EXTRA_TEXT); return; }
    if (!"content".equals(u.getScheme())) return;
    try (InputStream e = getContentResolver().openInputStream(u)) {
      ByteArrayOutputStream o = new ByteArrayOutputStream();
      byte[] p = new byte[65536];
      for (int n; (n = e.read(p)) > 0; ) {
        o.write(p, 0, n);
        if (o.size() > LIMITE) { avisa("Arquivo grande demais."); return; }
      }
      recebido = o.toString("UTF-8");
    } catch (Exception e) { avisa("Não consegui ler o arquivo."); }
  }

  void entrega() {
    if (!pronta || recebido == null) return;
    web.evaluateJavascript("nativo.receber(" + JSONObject.quote(recebido) + ")", null);
    recebido = null;
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("nativo.voltar()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }

  /** Chamado pela página como Nativo.*, fora da thread da tela. */
  class Ponte {
    @JavascriptInterface public void compartilhar(String nome, String texto) {
      runOnUiThread(() -> {
        try {
          Uri u = Arquivos.guarda(Principal.this, nome, texto);
          Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
          i.setClipData(ClipData.newRawUri(nome, u));
          startActivity(Intent.createChooser(i, null).putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, new ComponentName[] {getComponentName()}));
        } catch (Exception e) { avisa("Não consegui compartilhar. Use Salvar arquivo."); }
      });
    }
    @JavascriptInterface public void salvar(String nome, String texto) {
      runOnUiThread(() -> {
        paraSalvar = texto;
        abre(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, nome), SALVAR);
      });
    }
    @JavascriptInterface public void toque() { runOnUiThread(() -> web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)); }
    @JavascriptInterface public void copiar(String texto) {
      runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Flashcards", texto)));
    }
  }
}
