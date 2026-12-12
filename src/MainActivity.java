// SPDX-License-Identifier: GPL-3.0-only
package it.masidivigo.hotwire97;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.io.*;
public final class MainActivity extends Activity {
    private WebView game;
    private static final String HOME="https://appassets.androidplatform.net/index.html";
    private void fullscreen(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        game=new WebView(this);
        game.setBackgroundColor(0xff10131c);
        setContentView(game);
        WebSettings settings=game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                if(HOME.equals(r.getUrl().toString())){
                    try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}
                    catch(IOException e){throw new IllegalStateException(e);}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        fullscreen();
        game.loadUrl(HOME);
    }
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus) fullscreen();}
    @Override public void onBackPressed(){
        game.evaluateJavascript("window.hotBack ? hotBack() : false", new ValueCallback<String>(){ public void onReceiveValue(String result){if(!"true".equals(result)) moveTaskToBack(true);} });
    }
    @Override protected void onPause(){
        game.evaluateJavascript("window.hotPause && hotPause()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume(){super.onResume();game.onResume();fullscreen();}
    @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
