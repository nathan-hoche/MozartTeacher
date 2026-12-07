package com.nathanhoche.mozartteacher;

import android.graphics.Color;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Capacitor's SystemBars plugin passes the Android system-bar insets to
        // the CSS --safe-area-inset-* variables; the stylesheet applies them.
        getWindow().setStatusBarColor(Color.parseColor("#0A0B0D"));
        getWindow().setNavigationBarColor(Color.parseColor("#0A0B0D"));
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView())
            .setAppearanceLightStatusBars(false);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView())
            .setAppearanceLightNavigationBars(false);
    }
}
