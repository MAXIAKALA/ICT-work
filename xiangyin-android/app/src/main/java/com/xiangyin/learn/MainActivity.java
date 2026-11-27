package com.xiangyin.learn;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashSet;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity {
    private static final int SPEECH_REQUEST = 2001;
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private static final Set<String> ASSETS = new HashSet<>();
    static {
        ASSETS.add("index.html");
        ASSETS.add("styles.css");
        ASSETS.add("app.js");
        ASSETS.add("icon.svg");
        ASSETS.add("icon-192.png");
        ASSETS.add("icon-512.png");
        ASSETS.add("manifest.webmanifest");
    }

    private WebView webView;
    private TextToSpeech tts;
    private boolean ttsReady = false;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        setContentView(webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !isLocal(request.getUrl());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!isLocal(uri)) return null;
                String path = uri.getPath();
                if (path == null || !path.startsWith("/assets/")) return null;
                String name = path.substring("/assets/".length());
                if (!ASSETS.contains(name)) return null;
                try {
                    InputStream stream = getAssets().open(name);
                    return new WebResourceResponse(mime(name), "UTF-8", stream);
                } catch (IOException ignored) {
                    return null;
                }
            }
        });
        webView.loadUrl(HOME);
        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost());
    }

    private static String mime(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        return "application/manifest+json";
    }

    private void tellPage(String message) {
        webView.evaluateJavascript("toast('" + message + "')", null);
    }

    private void speechCallback(String function, String value) {
        webView.evaluateJavascript("window." + function + "(" + JSONObject.quote(value) + ")", null);
    }

    private final class AndroidBridge {
        @JavascriptInterface public void printPoster() {
            runOnUiThread(() -> {
                PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (manager != null) {
                    PrintAttributes attributes = new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                            .setColorMode(PrintAttributes.COLOR_MODE_COLOR).build();
                    manager.print("乡音计划宣传单", webView.createPrintDocumentAdapter("乡音计划宣传单"), attributes);
                }
            });
        }

        @JavascriptInterface public void speakCantonese(String phrase) {
            runOnUiThread(() -> {
                if (!ttsReady || tts == null) {
                    tellPage("设备语音尚未准备好，请稍后再试。");
                    return;
                }
                Voice cantonese = null;
                Set<Voice> voices = tts.getVoices();
                if (voices != null) {
                    for (Voice voice : voices) {
                        Locale locale = voice.getLocale();
                        if (!voice.isNetworkConnectionRequired() && locale != null && ("yue".equalsIgnoreCase(locale.getLanguage()) ||
                                ("zh".equalsIgnoreCase(locale.getLanguage()) && "HK".equalsIgnoreCase(locale.getCountry())))) {
                            cantonese = voice;
                            break;
                        }
                    }
                }
                if (cantonese == null || tts.setVoice(cantonese) == TextToSpeech.ERROR) {
                    tellPage("设备没有粤语语音，请看词卡文字练习。");
                    return;
                }
                tts.speak(phrase, TextToSpeech.QUEUE_FLUSH, null, "xiangyin-preview");
            });
        }

        @JavascriptInterface public void startSpeechPractice(String phrase) {
            runOnUiThread(() -> {
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "zh-HK");
                intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "请说：" + phrase);
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                try {
                    startActivityForResult(intent, SPEECH_REQUEST);
                } catch (ActivityNotFoundException e) {
                    speechCallback("onSpeechRecognitionUnavailable", "手机没有可用的语音识别服务。课程和智能复习仍可使用。");
                }
            });
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != SPEECH_REQUEST) return;
        if (resultCode == RESULT_OK && data != null) {
            ArrayList<String> results = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (results != null && !results.isEmpty() && results.get(0) != null) {
                speechCallback("onSpeechRecognitionResult", results.get(0));
                return;
            }
        }
        speechCallback("onSpeechRecognitionResult", "");
    }

    @Override public void onBackPressed() {
        webView.evaluateJavascript("window.handleAndroidBack ? window.handleAndroidBack() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }

    @Override protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (webView != null) { webView.destroy(); }
        super.onDestroy();
    }
}
