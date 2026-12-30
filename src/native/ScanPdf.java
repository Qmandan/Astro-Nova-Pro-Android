package com.astronovapro.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

@CapacitorPlugin(name="ScanPdf")
public class ScanPdf extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String content = call.getString("content");
        if (content == null || !content.startsWith("JVBERi0")) {
            call.reject("PDF verisi geçersiz");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/pdf")
            .putExtra(Intent.EXTRA_TITLE, call.getString("filename", "Toplu-Tarama.pdf"));
        startActivityForResult(call, intent, "writeReport");
    }

    @ActivityCallback
    private void writeReport(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.reject("Kaydetme iptal edildi");
            return;
        }
        getBridge().execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new java.io.IOException();
                out.write(Base64.decode(call.getString("content"), Base64.DEFAULT));
            } catch (Exception e) {
                call.reject("Dosya yazılamadı", e);
                return;
            }
            call.resolve();
        });
    }
}
